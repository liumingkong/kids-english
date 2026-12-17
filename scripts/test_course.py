import copy
import json
import shutil
import tempfile
import unittest
import zipfile
from pathlib import Path
import course

class CourseWorkflowTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root=Path(self.temp.name)/'project';self.root.mkdir()
        shutil.copytree(course.ROOT/'src',self.root/'src')
        (self.root/'courses').mkdir()
        shutil.copy2(course.ROOT/'courses/2026-12-13-k108.json',self.root/'courses/2026-12-13-k108.json')
        self.sample=json.loads((self.root/'courses/2026-12-13-k108.json').read_text())
        self.fake_assets(self.sample)

    def fake_assets(self,data):
        for name in course.media_files(data):
            p=self.root/'assets'/data['slug']/name
            p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(b'test placeholder')

    def save(self,data):
        (self.root/'courses'/(data['slug']+'.json')).write_text(json.dumps(data,ensure_ascii=False),encoding='utf-8')

    def test_existing_link_record_and_repeatable_build(self):
        first=course.build(self.root)
        second=course.build(self.root)
        self.assertEqual(first,second)
        page=first['lesson-2026-12-13-k108.html']
        self.assertIn('"id":"k108-1213"',page)
        self.assertIn('assets/2026-12-13-k108/game/lion.mp3',page)
        self.assertNotIn('{{',page)

    def test_second_course_and_variable_word_count(self):
        another=copy.deepcopy(self.sample)
        another.update(slug='2027-01-02-k109',id='2027-01-02-k109',date='2027-01-02',code='K109',title='测试课程')
        another['words']=another['words'][:3]
        self.save(another);self.fake_assets(another)
        output=course.build(self.root)
        self.assertIn('lesson-2026-12-13-k108.html',output)
        self.assertIn('3 个新单词',output['lesson-2027-01-02-k109.html'])
        catalog=json.loads(output['courses.js'].split('window.COURSES=')[1].rstrip(';\n'))
        self.assertEqual([c['code'] for c in catalog],['K109','K108'])

    def test_draft_skipped_and_new_never_overwrites(self):
        course.new_course(self.root,'2026-12-14','K109')
        with self.assertRaisesRegex(ValueError,'已存在'):
            course.new_course(self.root,'2026-12-14','K109')
        output=course.build(self.root)
        self.assertNotIn('lesson-2026-12-14-k109.html',output)
        self.assertNotIn('K109',output['courses.js'])

    def test_missing_asset_keeps_previous_output(self):
        course.build(self.root);before=(self.root/'index.html').read_bytes()
        (self.root/'assets'/self.sample['slug']/'lion.mp3').unlink()
        with self.assertRaisesRegex(ValueError,'缺少素材'):
            course.build(self.root)
        self.assertEqual((self.root/'index.html').read_bytes(),before)

    def test_reject_path_escape_and_unknown_illustration(self):
        self.sample['words'][0]['audio']='../private.mp3';self.save(self.sample)
        with self.assertRaisesRegex(ValueError,'越出'):
            course.load_courses(self.root)
        self.sample['words'][0].update(audio='lion.mp3',illustration='apple');self.save(self.sample)
        with self.assertRaisesRegex(ValueError,'必须提供 image'):
            course.load_courses(self.root)

    def test_escape_user_text_and_cache_invalidation(self):
        initial=course.build(self.root)
        self.sample['title']='小朋友 <script>alert(1)</script>'
        self.sample['song']['note']='</script><script>bad()</script>'
        self.save(self.sample)
        changed=course.build(self.root)
        page=changed['lesson-2026-12-13-k108.html']
        self.assertNotIn('<script>bad()',page)
        self.assertIn('\\u003c/script\\u003e',page)
        self.assertNotEqual(initial['index.html'],changed['index.html'])

    def test_portable_package_excludes_private_materials(self):
        (self.root/'materials').mkdir();(self.root/'materials/README.md').write_text('guide')
        (self.root/'materials/private.mp4').write_bytes(b'private')
        (self.root/'.env').write_text('secret')
        out=Path(self.temp.name)/'portable.zip'
        course.package(self.root,out)
        with zipfile.ZipFile(out) as z:
            self.assertNotIn('kids-english/.env',z.namelist())
            self.assertNotIn('kids-english/materials/private.mp4',z.namelist())
            restored=Path(self.temp.name)/'restored';z.extractall(restored)
        self.assertEqual(len(course.load_courses(restored/'kids-english')[0]),1)
        self.assertIn('index.html',course.build(restored/'kids-english'))

    def test_sentence_course_preserves_old_course_and_own_progress(self):
        c=json.loads((course.ROOT/'courses/2026-12-14-k108.json').read_text())
        self.save(c);self.fake_assets(c)
        output=course.build(self.root)
        page=output['lesson-2026-12-14-k108.html']
        self.assertIn('What animal do you like?',page)
        self.assertIn('I like crocodile.',page)
        self.assertIn('8 句动物回答',page)
        self.assertIn('assets/2026-12-14-k108/question.mp3',page)
        self.assertIn('8 个新单词',output['lesson-2026-12-13-k108.html'])
        self.assertNotIn('id="listen-prompt"',output['lesson-2026-12-13-k108.html'])
        catalog=json.loads(output['courses.js'].split('window.COURSES=')[1].rstrip(';\n'))
        self.assertEqual(catalog[0]['id'],'2026-12-14-k108')
        self.assertEqual(catalog[1]['id'],'k108-1213')
        self.assertEqual(catalog[0]['wordKeys'][0],'lion')
        (self.root/'assets'/c['slug']/'question.mp3').unlink()
        with self.assertRaisesRegex(ValueError,'缺少素材'):course.build(self.root)

    def test_classroom_video_without_song_and_separate_word_audio(self):
        c=json.loads((course.ROOT/'courses/2026-12-14-k108.json').read_text())
        c.pop('song')
        c['media'].pop('songVideo')
        c['media'].pop('songCaption')
        c['words'][0]['wordAudio']='word-lion.mp3'
        c['teacherNote']='请注意 hippo 发音。'
        self.save(c)
        self.fake_assets(c)
        output=course.build(self.root)
        page=output['lesson-2026-12-14-k108.html']
        self.assertIn('id="classroom"',page)
        self.assertNotIn('href="#song"',page)
        self.assertIn('请注意 hippo 发音。',page)
        self.assertIn('assets/2026-12-14-k108/word-lion.mp3?v=',page)
        self.assertIn('href="#song"',output['lesson-2026-12-13-k108.html'])
        catalog=json.loads(output['courses.js'].split('window.COURSES=')[1].rstrip(';\n'))
        self.assertNotIn('song',catalog[0])
        self.assertIn('单词点读',catalog[0]['activities'])
        (self.root/'assets'/c['slug']/'word-lion.mp3').unlink()
        with self.assertRaisesRegex(ValueError,'缺少素材'):
            course.build(self.root)

    def test_rhyme_with_recordings_and_link_to_published_sentence_lesson(self):
        target=json.loads((course.ROOT/'courses/2026-12-15-k108.json').read_text())
        self.save(target)
        self.fake_assets(target)
        self.sample['reviewLesson']=target['slug']
        self.sample['song']['lineAudio']=['line-'+str(i)+'.mp3' for i in range(4)]
        self.save(self.sample)
        self.fake_assets(self.sample)
        page=course.build(self.root)['lesson-2026-12-13-k108.html']
        self.assertIn('lesson-2026-12-15-k108.html#animals',page)
        self.assertIn('What animal do you like?',page)
        self.assertIn('assets/2026-12-13-k108/line-0.mp3?v=',page)
        self.sample['song']['lineAudio'].pop()
        self.save(self.sample)
        with self.assertRaisesRegex(ValueError,'每句童谣'):
            course.build(self.root)

    def test_segment_audio_and_review_prompt_use_versioned_course_assets(self):
        c=json.loads((course.ROOT/'courses/2026-12-17-k108.json').read_text())
        target=json.loads((course.ROOT/'courses/2026-12-15-k108.json').read_text())
        self.save(c)
        self.fake_assets(c)
        self.save(target)
        self.fake_assets(target)
        page=course.build(self.root)['lesson-2026-12-17-k108.html']
        self.assertIn('id="speaking-question"',page)
        self.assertIn('assets/2026-12-15-k108/question.mp3?v=',page)
        self.assertIn('assets/2026-12-17-k108/rhyme-1-part-1.mp3?v=',page)
        c['song']['segments'][0][0]['text']='A different line'
        self.save(c)
        with self.assertRaisesRegex(ValueError,'拼回原句'):
            course.build(self.root)

if __name__=='__main__':unittest.main()
