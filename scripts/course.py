#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Portable course workflow. Python 3.9+ standard library; paths are repo-relative."""
import argparse
import datetime as dt
import hashlib
import html
import json
import re
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BUILTINS = {'lion','snake','bear','elephant','tiger','monkey','crocodile','hippo'}
STATIC = ('app.js','styles.css','catalog.js','catalog.css')


def require(condition, message):
    if not condition:
        raise ValueError(message)


def text(data, key):
    value = data.get(key)
    require(isinstance(value, str) and value.strip(), f'缺少文本字段 {key}')
    return value


def asset_path(root, course, value):
    require(isinstance(value, str) and value and '\\' not in value and '?' not in value and '#' not in value,
            f"{course['slug']}: 无效素材路径 {value!r}")
    path = Path(value)
    require(not path.is_absolute() and '..' not in path.parts, f'素材不得越出本课目录: {value}')
    base = (root/'assets'/course['slug']).resolve()
    target = (base/path).resolve()
    require(base in target.parents, f'素材不得越出本课目录: {value}')
    require(target.is_file() and target.stat().st_size > 0, f'缺少素材或文件为空: {target.relative_to(root.resolve())}')
    return target


def video_keys(course):
    return ('video', 'songVideo') if course.get('song') is not None else ('video',)


def media_files(course):
    for word in course['words']:
        for key in ('audio','gameAudio','wordAudio','image'):
            if word.get(key):
                yield word[key]
    for key in video_keys(course) + ('poster','feedbackAudio'):
        yield course['media'][key]
    if course.get('type') == 'sentences':
        yield course['conversation']['audio']
    song = course.get('song') or {}
    yield from song.get('lineAudio', ())
    for line in song.get('segments', ()):
        for segment in line:
            yield segment['audio']
    if course.get('cover'):
        yield course['cover']


def load_courses(root=ROOT):
    courses, drafts, ids, dates_codes = [], [], set(), set()
    for path in sorted((root/'courses').glob('*.json')):
        c = json.loads(path.read_text(encoding='utf-8'))
        slug = text(c,'slug')
        require(c.get('schemaVersion') == 1, f'{path.name}: schemaVersion 必须为 1')
        require(re.fullmatch(r'\d{4}-\d{2}-\d{2}-[a-z0-9-]+',slug), f'{path.name}: slug 格式错误')
        require(path.stem == slug, f'{path.name}: 文件名须与 slug 一致')
        date = text(c,'date')
        require(dt.date.fromisoformat(date).isoformat() == date, f'{slug}: 日期须为 YYYY-MM-DD')
        code = text(c,'code')
        require(re.fullmatch(r'[A-Za-z0-9-]+',code), f'{slug}: 课程编号只能包含英文字母、数字、连字符')
        require(slug == date+'-'+code.lower(), f'{slug}: slug 应为日期加小写编号')
        identity = text(c,'id')
        require(identity not in ids, f'重复练习记录 id: {identity}')
        require((date,code.lower()) not in dates_codes, f'重复日期和课程编号: {date} {code}')
        ids.add(identity); dates_codes.add((date,code.lower()))
        require(c.get('status') in ('draft','published'), f'{slug}: status 必须为 draft 或 published')
        if c['status'] == 'draft':
            drafts.append(slug)
            continue
        for key in ('title','theme','description'):
            text(c,key)
        require(c.get('art') in ('animals','generic'), f'{slug}: art 必须为 animals 或 generic')
        hero = c.get('hero',{})
        for key in ('title','description'):
            require(isinstance(hero.get(key),list) and 1 <= len(hero[key]) <= 3 and all(isinstance(s,str) and s.strip() for s in hero[key]), f'{slug}: hero.{key} 须为 1–3 行文字')
        require(c.get('type','words') in ('words','sentences'), f'{slug}: type 必须为 words 或 sentences')
        sentences = c.get('type') == 'sentences'
        if sentences:
            for key in ('question','cn','audio'): text(c.get('conversation',{}),key)
        words = c.get('words',[])
        require(isinstance(words,list) and len(words)>=2, f'{slug}: 听音选择游戏至少需要 2 个单词')
        seen = set()
        for w in words:
            word = text(w,'word')
            require(re.fullmatch(r'[a-z][a-z0-9 -]*',word), f'{slug}: word 使用小写英文、数字、空格或连字符')
            require(word not in seen, f'{slug}: 重复单词 {word}')
            seen.add(word)
            for key in ('cn','action','audio','gameAudio'):
                text(w,key)
            if sentences:
                for key in ('sentence','sentenceCn'): text(w,key)
            require(re.fullmatch(r'#[0-9a-fA-F]{6}',w.get('color','')), f'{slug}/{word}: color 须为六位十六进制颜色')
            require(w.get('illustration') in BUILTINS or w.get('image'), f'{slug}/{word}: 非内置动物必须提供 image 图片')
            if 'wordAudio' in w:
                text(w,'wordAudio')
            if w.get('image'):
                require(Path(w['image']).suffix.lower() in ('.png','.jpg','.jpeg','.webp'), f'{slug}/{word}: 图片使用 PNG/JPEG/WebP')
        song = c.get('song')
        if song is not None:
            for key in ('title','subtitle','heading','intro','action','note'):
                text(song,key)
            require(isinstance(song.get('start'),(int,float)) and song['start']>=0, f'{slug}: song.start 必须为原视频中童谣开始秒数，且不小于 0')
            require(isinstance(song.get('lines'),list) and song['lines'] and all(isinstance(line,list) and len(line)==2 and all(isinstance(s,str) and s.strip() for s in line) for line in song['lines']),f'{slug}: 歌词须为英文、中文对照数组')
            if 'lineAudio' in song:
                clips = song['lineAudio']
                require(isinstance(clips,list) and len(clips)==len(song['lines']),
                        f'{slug}: 每句童谣须对应一个点读文件')
            if 'segments' in song:
                segments = song['segments']
                require(isinstance(segments, list) and len(segments)==len(song['lines']),
                        f'{slug}: 每句童谣须对应一组跟读片段')
                for line, (english, _) in zip(segments, song['lines']):
                    require(isinstance(line, list) and len(line)>=2 and all(isinstance(part, dict) for part in line),
                            f'{slug}: 每组至少需要两个跟读片段')
                    require(' '.join(text(part, 'text') for part in line)==english,
                            f'{slug}: 跟读片段必须能拼回原句')
                    for part in line:
                        text(part, 'audio')
            for key in ('songVideo','songCaption'):
                text(c.get('media',{}),key)
        for key in ('video','poster','feedbackAudio','fullCaption'):
            text(c.get('media',{}),key)
        if 'teacherNote' in c:
            text(c,'teacherNote')
        for name in media_files(c):
            asset_path(root,c,name)
        courses.append(c)
    review_targets = {c['slug'] for c in courses if c.get('type') == 'sentences'}
    for c in courses:
        if 'reviewLesson' in c:
            target = text(c, 'reviewLesson')
            require(target != c['slug'] and target in review_targets,
                    f"{c['slug']}: reviewLesson 须引用另一节已发布的句型课")
    require(courses, '至少需要一节 published 课程；草稿不会发布')
    courses.sort(key=lambda c:(c['date'],c['code']),reverse=True)
    return courses,drafts


def render(template, values):
    def replace(match):
        key=match.group(1)
        require(key in values, f'模板字段缺失: {key}')
        return str(values[key])
    return re.sub(r'\{\{([a-z_]+)\}\}',replace,template)


def json_js(value):
    return json.dumps(value,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026')


def build(root=ROOT):
    courses,drafts = load_courses(root)
    fingerprint = hashlib.sha256()
    for path in sorted((root/'src').glob('*')):
        if path.is_file(): fingerprint.update(path.name.encode()); fingerprint.update(path.read_bytes())
    fingerprint.update(json_js(courses).encode())
    for c in courses:
        for name in sorted(set(media_files(c))):
            fingerprint.update(name.encode()); fingerprint.update(asset_path(root,c,name).read_bytes())
    version = fingerprint.hexdigest()[:12]
    output={}
    catalog=[]
    for c in courses:
        runtime=json.loads(json.dumps(c))
        prefix='assets/'+c['slug']+'/'
        def url(name): return prefix+name+'?v='+version
        for word in runtime['words']:
            for key in ('audio','gameAudio','wordAudio','image'):
                if word.get(key): word[key]=url(word[key])
        if c.get('type') == 'sentences': runtime['conversation']['audio']=url(c['conversation']['audio'])
        for key in video_keys(c) + ('poster','feedbackAudio'):
            runtime['media'][key]=url(runtime['media'][key])
        if c.get('cover'): runtime['cover']=url(c['cover'])
        if (c.get('song') or {}).get('lineAudio'):
            runtime['song']['lineAudio']=[url(name) for name in c['song']['lineAudio']]
        for line in (runtime.get('song') or {}).get('segments', ()):
            for part in line:
                part['audio'] = url(part['audio'])
        sentences = c.get('type')=='sentences'
        review_target = next((course for course in courses if course['slug']==c.get('reviewLesson')), None)
        speaking_course = review_target or (c if sentences else None)
        if speaking_course:
            audio_prefix = 'assets/'+speaking_course['slug']+'/'
            question = speaking_course['conversation']
            runtime['speaking'] = {
                'question': question['question'],
                'cn': question['cn'],
                'audio': audio_prefix+question['audio']+'?v='+version,
                'answers': [
                    {'text': word['sentence'], 'label': word['cn'], 'audio': audio_prefix+word['audio']+'?v='+version}
                    for word in speaking_course['words']
                ],
            }
        page='lesson-'+c['slug']+'.html'
        item={k:c[k] for k in ('id','date','code','title','theme','description','art')}
        song=c.get('song')
        item.update(href=page,words=[w['word']+' '+w['cn'] for w in c['words']],activities=['单词点读','听音小游戏'])
        if song:
            item.update(song=song['title'],songNote=song['subtitle'])
        item['practiceUnit']='句回答' if sentences else '个单词'
        if sentences:
            item['words']=[w['sentence']+' '+w['sentenceCn'] for w in c['words']]
            item['wordKeys']=[w['word'] for w in c['words']]
            item['question']=c['conversation']['question']+' '+c['conversation']['cn']
            item['activities']=['句子点读','听句子找动物']
        item['activities'].append('分段跟读' if song and song.get('segments') else '童谣跟唱' if song else '课堂视频')
        if speaking_course:
            item['activities'].append('开口问答')
        if any(w.get('wordAudio') for w in c['words']):
            item['activities'].insert(0, '单词点读')
        if c.get('cover'): item['cover']=url(c['cover'])
        catalog.append(item)
        values={key:html.escape(str(c[key]),quote=True) for key in ('code','date','theme','title','description')}
        values.update(version=version,date_full=c['date'].replace('-','.'),date_short=c['date'][5:].replace('-','.'),hero_title='<br>'.join(map(html.escape,c['hero']['title'])),hero_description='<br>'.join(map(html.escape,c['hero']['description'])),word_count=len(c['words']),poster=html.escape(runtime['media']['poster'],quote=True),full_caption=html.escape(c['media']['fullCaption']),lesson_json=json_js(runtime))
        prompt=''
        if sentences:
            q=c['conversation']
            prompt=f'<div class="question-card"><div><span class="eyebrow">ASK &amp; ANSWER</span><h3>{html.escape(q["question"])}</h3><p>{html.escape(q["cn"])}</p></div><button id="listen-prompt" class="button primary">听问句 <span aria-hidden="true">◖))</span></button><p class="question-tip">先听老师怎么问，再跟着回答。家长陪练时，可以先用英语问孩子这一句。</p></div>'
        values.update(
            practice_label='说一说' if sentences else '认一认',
            practice_meta=f'{len(c["words"])} 句动物回答 · 1 个问句' if sentences else f'{len(c["words"])} 个新单词',
            practice_route='说说喜欢的动物' if sentences else '和新单词打招呼',
            practice_heading='我喜欢的动物朋友' if sentences else html.escape(c['theme'])+'，你好！',
            practice_intro='点一点卡片，听完整的回答，再跟着说一句。' if sentences else '点一点卡片，听听它的英文名字。也可以跟着做个动作。',
            sentence_prompt=prompt,
            audio_credit=html.escape(c.get('source', {}).get('audioCredit') or
                (('句子' if sentences else '单词')+'为英语合成语音，课堂示范请看下方原视频。')),
            game_heading='听一听，喜欢谁？' if sentences else '谁在和你打招呼？',
            game_intro='听一句 I like …，找出句子里的动物朋友。' if sentences else '听一个英文名字，找一找是哪位动物朋友。',
            game_button='听句子找动物' if sentences else '听音找朋友',
            teacher_reminder=f'<p class="teacher-reminder"><strong>温馨提示</strong> {html.escape(c["teacherNote"])}</p>' if c.get('teacherNote') else '',
        )
        values['review_section'] = ''
        values['review_jump'] = ''
        if speaking_course:
            values['review_jump'] = '<a class="text-link" href="#speaking">开口问答</a>'
            review_link = ''
            if review_target:
                review_url = 'lesson-'+review_target['slug']+'.html#animals'
                review_link = f'<a class="text-link" href="{review_url}">回顾动物回答卡片</a>'
            values['review_section'] = render((root/'src/speaking.html').read_text(encoding='utf-8'), {
                'ask_question': html.escape(runtime['speaking']['question']),
                'ask_cn': html.escape(runtime['speaking']['cn']),
                'review_link': review_link,
            })
        if c['art'] == 'generic' and not sentences:
            values.update(practice_heading='听一听，跟着说', practice_route='听老师读单词',
                          practice_meta=f'{len(c["words"])} 个单词',
                          practice_intro='点一张卡片，先听老师读一遍，再跟着说。',
                          game_heading='听单词，找图片', game_intro='听清老师读的单词，点对应的图。找对后，再跟着读一遍。',
                          game_button='开始听音游戏')
        if any(w.get('wordAudio') for w in c['words']):
            values['practice_intro']='点动物卡片听完整回答，也可以单独听每个动物的英文名字。'
        parent_steps = ('先听老师的问句，再跟读回答。家长陪练时先问同一句，等孩子用英语回答；再玩听句子找动物；最后'
                        if sentences else '先看图听单词，让孩子选择愿意跟读的单词；再玩一轮听音找朋友；最后')
        values['parent_steps'] = parent_steps + ('复习童谣。' if song else '回看课堂视频。') + '孩子累了，随时可以停下来。'
        learning_note = ('练习 '+c['conversation']['question']+' 和 I like …' if sentences
                         else f"认识 {len(c['words'])} 个单词")
        if song:
            learning_note += '，再复习《'+song['title']+'》第一小段。' if sentences else '；接触《'+song['title']+'》。'+song['note']
            values.update(media_href='#song',media_label='唱一唱',media_link='<span>♫</span> 先听童谣',
                          media_meta='1 首童谣',media_icon='♫',media_route='一起轻轻划小船')
            if song.get('lineAudio'):
                values.update(media_label='跟读童谣',media_link='<span>♫</span> 听童谣句',
                              media_meta=f'{len(song["lines"])} 句童谣',media_route='听一句，做个动作')
            for field in ('heading','intro','subtitle','title','action'):
                values['song_'+field]=html.escape(song[field])
        else:
            learning_note += '。'
            values.update(media_href='#classroom',media_label='看视频',media_link='看课堂视频',
                          media_meta='课堂视频',media_icon='▶',media_route='回看老师示范')
        values['learning_note']=html.escape(learning_note)
        media_template='song.html' if song else 'classroom.html'
        values['media_section']=render((root/'src'/media_template).read_text(encoding='utf-8'),values)
        output[page]=render((root/'src/lesson.html').read_text(encoding='utf-8'),values)
    links='、'.join(f'<a href="{c["href"]}">{html.escape(c["date"]+" · "+c["code"]+" "+c["title"])}</a>' for c in catalog)
    output['index.html']=render((root/'src/home.html').read_text(encoding='utf-8'),dict(version=version,noscript_courses=links))
    output['courses.js']='// Generated by scripts/course.py; edit courses/*.json instead.\nwindow.COURSES='+json_js(catalog)+';\n'
    for name in STATIC: output[name]=(root/'src'/name).read_text(encoding='utf-8')
    # Render everything successfully before changing the published files. Never delete unknown files.
    for name,body in output.items():
        target=root/name
        if not target.exists() or target.read_text(encoding='utf-8')!=body:
            target.write_text(body,encoding='utf-8')
    (root/'.nojekyll').touch()
    print(f'生成 {len(courses)} 节课程；跳过 {len(drafts)} 节草稿；版本 {version}')
    return output


def new_course(root,date,code):
    require(dt.date.fromisoformat(date).isoformat()==date,'日期须为 YYYY-MM-DD')
    require(re.fullmatch(r'[A-Za-z0-9-]+',code),'课程编号只使用英文、数字或连字符')
    slug=date+'-'+code.lower()
    path=root/'courses'/(slug+'.json')
    require(not path.exists(),f'课程已存在，不覆盖: {path.name}')
    c={'schemaVersion':1,'status':'draft','slug':slug,'id':slug,'date':date,'code':code.upper(),'title':'','theme':'','description':'','art':'generic','hero':{'title':[],'description':[]},'words':[],'song':{'title':'','subtitle':'','heading':'','intro':'','action':'','start':None,'lines':[],'note':''},'media':{'video':'','songVideo':'','poster':'','feedbackAudio':'','fullCaption':'','songCaption':''},'source':{'notes':'','audio':''}}
    path.write_text(json.dumps(c,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    (root/'assets'/slug).mkdir(parents=True,exist_ok=True)
    (root/'materials'/slug).mkdir(parents=True,exist_ok=True)
    print(f'已创建草稿 courses/{slug}.json；原始素材放 materials/{slug}/；公开处理后素材放 assets/{slug}/')


def check_media(root=ROOT):
    require(shutil.which('ffmpeg') and shutil.which('ffprobe'),'媒体检查需要 ffmpeg 和 ffprobe；构建和预览不需要。请先安装官方工具。')
    courses,_=load_courses(root)
    for c in courses:
        audios={w[key] for w in c['words'] for key in ('audio','gameAudio')}
        audios.update(w['wordAudio'] for w in c['words'] if w.get('wordAudio'))
        song = c.get('song') or {}
        audios.update(song.get('lineAudio', ()))
        audios.update(part['audio'] for line in song.get('segments', ()) for part in line)
        audios.add(c['media']['feedbackAudio'])
        if c.get('type') == 'sentences': audios.add(c['conversation']['audio'])
        for name in sorted(audios):
            path=asset_path(root,c,name)
            result=subprocess.run(['ffmpeg','-hide_banner','-i',str(path),'-af','volumedetect','-f','null','-'],capture_output=True,text=True,check=True)
            match=re.search(r'max_volume: (-?[\d.]+|\-inf) dB',result.stderr)
            require(match and match[1]!='-inf' and float(match[1])>-55,f'音频可能静音: {name}')
        for key in video_keys(c):
            path=asset_path(root,c,c['media'][key])
            r=subprocess.run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(path)],capture_output=True,text=True,check=True)
            info=json.loads(r.stdout);streams=info['streams']
            require(any(s.get('codec_type')=='video' and s.get('codec_name')=='h264' for s in streams),f'{path.name}: iPad 发布视频须为 H.264')
            require(any(s.get('codec_type')=='audio' and s.get('codec_name')=='aac' for s in streams),f'{path.name}: 须有 AAC 音轨')
            require(float(info['format'].get('duration',0))>0,f'{path.name}: 无效时长')
        print(f"{c['slug']}: {len(audios)} 个音频非静音，{len(video_keys(c))} 个视频编码通过")


def package(root,dest):
    build(root)
    dest=dest.resolve()
    dest.parent.mkdir(parents=True,exist_ok=True)
    roots=['AGENTS.md','README.md','VIDEO_PROTECTION.md','.gitignore','.nojekyll','COURSE_BRIEF.txt','src','scripts','courses','assets']
    generated=list(build_file_names(root))
    paths=[]
    for name in roots+generated:
        p=root/name
        if p.is_dir(): paths.extend(f for f in p.rglob('*') if f.is_file() and '__pycache__' not in f.parts and not f.name.startswith('.'))
        elif p.is_file(): paths.append(p)
    paths.append(root/'materials/README.md')
    with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED) as z:
        for p in sorted(set(paths)):
            z.write(p,'kids-english/'+str(p.relative_to(root)))
    print(f'可迁移项目包: {dest}（不含 Git 凭据、原始素材和缓存）')


def build_file_names(root):
    courses,_=load_courses(root)
    return ['index.html','courses.js',*STATIC]+['lesson-'+c['slug']+'.html' for c in courses]


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    commands=parser.add_subparsers(dest='command',required=True)
    commands.add_parser('build'); commands.add_parser('check'); commands.add_parser('media-check')
    new=commands.add_parser('new');new.add_argument('--date',required=True);new.add_argument('--code',required=True)
    preview=commands.add_parser('serve');preview.add_argument('--port',type=int,default=4187)
    archive=commands.add_parser('package');archive.add_argument('--output',default=str(ROOT.parent/'kids-english-project.zip'))
    args=parser.parse_args()
    if args.command=='build':build()
    elif args.command=='check':
        courses,drafts=load_courses(); print(f'资料通过：{len(courses)} 节已发布，{len(drafts)} 节草稿')
    elif args.command=='new':new_course(ROOT,args.date,args.code)
    elif args.command=='media-check':check_media()
    elif args.command=='package':package(ROOT,Path(args.output))
    elif args.command=='serve':
        build()
        from functools import partial
        from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
        server=ThreadingHTTPServer(('127.0.0.1',args.port),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
        print(f'预览 http://127.0.0.1:{args.port}/ （Ctrl+C 停止）',flush=True)
        try:server.serve_forever()
        except KeyboardInterrupt:pass
        finally:server.server_close()

if __name__=='__main__':
    try:main()
    except (ValueError,KeyError,TypeError,OSError,subprocess.CalledProcessError) as e:
        print(f'错误：{e}',file=sys.stderr);sys.exit(1)
