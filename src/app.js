const lesson=window.LESSON;
const isSentenceLesson=lesson.type==='sentences';
const practiceText=w=>isSentenceLesson?w.sentence:w.word;
const practiceTranslation=w=>isSentenceLesson?w.sentenceCn:w.cn;
document.body.classList.toggle('sentence-lesson',isSentenceLesson);
const $=s=>document.querySelector(s);
const ink='#3b4934';
const escapeText=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function wordArt(w){return w.image?`<svg viewBox="0 0 200 185" aria-hidden="true"><image href="${escapeText(w.image)}" width="200" height="185" preserveAspectRatio="xMidYMid meet"/></svg>`:animal(w.illustration||w.word);}
function animal(type){
  const eye=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="3.6" ry="4.7" fill="${ink}"/><circle cx="${x+1}" cy="${y-1.7}" r="1" fill="white"/>`;
  const face=(y=93)=>`${eye(85,y)}${eye(115,y)}<path d="M94 ${y+13}q6 8 12 0" fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>`;
  const blush=(y=108)=>`<ellipse cx="72" cy="${y}" rx="8" ry="4" fill="#e9987d" opacity=".55"/><ellipse cx="128" cy="${y}" rx="8" ry="4" fill="#e9987d" opacity=".55"/>`;
  let s='';
  if(type==='lion')s=`<path d="M130 143q48 9 34-27" fill="none" stroke="#daa14b" stroke-width="8" stroke-linecap="round"/><ellipse cx="164" cy="115" rx="9" ry="12" fill="#aa6a35" transform="rotate(-25 164 115)"/><ellipse cx="100" cy="140" rx="38" ry="30" fill="#e8b254"/><ellipse cx="79" cy="162" rx="13" ry="9" fill="#f0c16a"/><ellipse cx="121" cy="162" rx="13" ry="9" fill="#f0c16a"/><path d="M100 33l15 8 17 0 10 14 14 9-1 18 6 17-11 14-6 17-18 4-15 11-17-6-17 1-11-13-16-8 1-18-7-17 10-15 5-17 18-4z" fill="#ac733b"/><circle cx="69" cy="66" r="14" fill="#edbd64"/><circle cx="131" cy="66" r="14" fill="#edbd64"/><circle cx="100" cy="89" r="40" fill="#f5cb75"/>${eye(85,86)}${eye(115,86)}<ellipse cx="100" cy="105" rx="21" ry="15" fill="#f9e5b3"/><path d="M94 98q6-4 12 0l-6 7z" fill="${ink}"/><path d="M100 105v6m0 0q-8 5-11-2m11 2q8 5 11-2" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>${blush(98)}`;
  if(type==='snake')s=`<ellipse cx="102" cy="154" rx="49" ry="16" fill="#81a25d"/><path d="M65 148q58 14 55-15c-2-14-39-10-39-30 0-18 42-20 38-42" fill="none" stroke="#92b868" stroke-width="27" stroke-linecap="round"/><path d="M76 147q44 7 44-13c0-15-28-11-31-26" fill="none" stroke="#d9e7a6" stroke-width="9" stroke-linecap="round"/><ellipse cx="112" cy="61" rx="32" ry="25" fill="#97bb6f"/>${eye(100,56)}${eye(122,56)}<path d="M104 71q8 7 16-1" stroke="${ink}" fill="none" stroke-width="2.5" stroke-linecap="round"/><path d="M114 77v12m0-2-5 5m5-5 5 5" stroke="#c06f68" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="88" cy="65" rx="6" ry="3" fill="#d6df8b"/><path d="m80 121 8 2m12 30 7 0m-5-56 7-3" stroke="#678e4c" stroke-width="5" stroke-linecap="round"/>`;
  if(type==='bear')s=`<ellipse cx="100" cy="139" rx="39" ry="34" fill="#a57956"/><ellipse cx="100" cy="140" rx="22" ry="25" fill="#d7b895"/><ellipse cx="69" cy="162" rx="16" ry="10" fill="#936b4d"/><ellipse cx="131" cy="162" rx="16" ry="10" fill="#936b4d"/><circle cx="64" cy="59" r="19" fill="#a57956"/><circle cx="136" cy="59" r="19" fill="#a57956"/><circle cx="64" cy="59" r="11" fill="#d6b28b"/><circle cx="136" cy="59" r="11" fill="#d6b28b"/><ellipse cx="100" cy="90" rx="48" ry="43" fill="#b48760"/>${eye(83,86)}${eye(117,86)}<ellipse cx="100" cy="107" rx="22" ry="17" fill="#e3c7a2"/><ellipse cx="100" cy="100" rx="8" ry="6" fill="${ink}"/><path d="M100 105v8m-8-2q8 9 16 0" fill="none" stroke="${ink}" stroke-width="2.3" stroke-linecap="round"/>${blush(101)}`;
  if(type==='elephant')s=`<path d="M138 135q28 6 22-15" fill="none" stroke="#97a6bd" stroke-width="6" stroke-linecap="round"/><ellipse cx="101" cy="136" rx="44" ry="31" fill="#a6b4c9"/><rect x="67" y="143" width="23" height="26" rx="9" fill="#a6b4c9"/><rect x="113" y="143" width="23" height="26" rx="9" fill="#a6b4c9"/><ellipse cx="60" cy="89" rx="28" ry="38" fill="#9eacc1"/><ellipse cx="140" cy="89" rx="28" ry="38" fill="#9eacc1"/><ellipse cx="59" cy="91" rx="18" ry="26" fill="#c4c7d7"/><ellipse cx="141" cy="91" rx="18" ry="26" fill="#c4c7d7"/><ellipse cx="100" cy="85" rx="40" ry="43" fill="#b6c2d4"/>${eye(84,84)}${eye(116,84)}<path d="M100 105v25q0 17 14 14q10-2 8-13" fill="none" stroke="#b6c2d4" stroke-width="19" stroke-linecap="round"/><path d="M96 119h8m-8 9h8" stroke="#96a6bc" stroke-width="2" stroke-linecap="round"/>${blush(99)}<path d="M91 44q3-12 12-10m-6 11q10-7 12-3" fill="none" stroke="#94a6bf" stroke-width="3"/>`;
  if(type==='tiger')s=`<path d="M131 142q46 11 34-29" fill="none" stroke="#dd934e" stroke-width="9" stroke-linecap="round"/><path d="m163 124 8-2m-19 21 3 7" stroke="#5f5541" stroke-width="5"/><ellipse cx="100" cy="139" rx="38" ry="30" fill="#eaaa62"/><ellipse cx="100" cy="142" rx="22" ry="23" fill="#f9e6bf"/><ellipse cx="75" cy="162" rx="14" ry="9" fill="#eaaa62"/><ellipse cx="125" cy="162" rx="14" ry="9" fill="#eaaa62"/><circle cx="66" cy="58" r="17" fill="#df9a53"/><circle cx="134" cy="58" r="17" fill="#df9a53"/><circle cx="66" cy="58" r="10" fill="#f7deb4"/><circle cx="134" cy="58" r="10" fill="#f7deb4"/><ellipse cx="100" cy="88" rx="46" ry="43" fill="#efb36c"/><path d="m88 49 5 17m18-17-5 17M56 79l16 6M56 97l16-2m72-16-16 6m16 12-16-2" stroke="#665440" stroke-width="5" stroke-linecap="round"/>${eye(85,84)}${eye(115,84)}<ellipse cx="100" cy="105" rx="24" ry="17" fill="#fff0d3"/><path d="M94 99q6-4 12 0l-6 7z" fill="${ink}"/><path d="M100 104v7m-9-1q9 9 18 0" fill="none" stroke="${ink}" stroke-width="2.5" stroke-linecap="round"/>`;
  if(type==='monkey')s=`<path d="M129 142q45 28 47-10c2-22-21-18-16-5" fill="none" stroke="#9f7352" stroke-width="8" stroke-linecap="round"/><ellipse cx="100" cy="139" rx="31" ry="32" fill="#a87b55"/><ellipse cx="100" cy="141" rx="19" ry="24" fill="#ead0a4"/><ellipse cx="77" cy="164" rx="14" ry="8" fill="#a87b55"/><ellipse cx="123" cy="164" rx="14" ry="8" fill="#a87b55"/><circle cx="54" cy="87" r="21" fill="#a87b55"/><circle cx="146" cy="87" r="21" fill="#a87b55"/><circle cx="54" cy="87" r="13" fill="#e4be91"/><circle cx="146" cy="87" r="13" fill="#e4be91"/><circle cx="100" cy="86" r="44" fill="#a87b55"/><path d="M100 68c-29-28-53 16-30 44q30 27 60 0c23-28-1-72-30-44" fill="#f0d5a9"/>${eye(84,86)}${eye(116,86)}<path d="M94 101q6-4 12 0m-17 7q11 14 22 0" fill="none" stroke="${ink}" stroke-width="2.8" stroke-linecap="round"/>${blush(104)}<path d="M95 44q-2-14 11-14-1 11-9 13" fill="#a87b55"/>`;
  if(type==='crocodile')s=`<path d="M81 123Q43 150 26 117q-8 41 49 31" fill="#79a767"/><ellipse cx="106" cy="133" rx="49" ry="27" fill="#85ae6e"/><path d="m69 113 8-16 12 12 12-15 12 14 12-15 10 20" fill="#5e8a51"/><ellipse cx="83" cy="155" rx="16" ry="10" fill="#7ca463"/><ellipse cx="134" cy="155" rx="16" ry="10" fill="#7ca463"/><path d="M75 90q-4-35 30-35 31 0 37 32h25q14 1 13 15 0 22-61 23-48-1-44-35" fill="#91b676"/><circle cx="96" cy="62" r="15" fill="#91b676"/><circle cx="125" cy="64" r="15" fill="#91b676"/>${eye(97,62)}${eye(126,64)}<path d="M110 106q34 5 62-7" fill="none" stroke="#45673d" stroke-width="2.5" stroke-linecap="round"/><path d="m126 109 4 8 5-8m14-2 5 7 4-10" fill="#fcf4d6"/><circle cx="164" cy="90" r="2" fill="#47653e"/><ellipse cx="96" cy="94" rx="8" ry="4" fill="#c8c98a"/>`;
  if(type==='hippo')s=`<ellipse cx="100" cy="141" rx="42" ry="30" fill="#a49ab9"/><ellipse cx="72" cy="163" rx="15" ry="10" fill="#978eac"/><ellipse cx="128" cy="163" rx="15" ry="10" fill="#978eac"/><circle cx="68" cy="57" r="14" fill="#a49ab9"/><circle cx="132" cy="57" r="14" fill="#a49ab9"/><circle cx="68" cy="57" r="8" fill="#d0b4c3"/><circle cx="132" cy="57" r="8" fill="#d0b4c3"/><ellipse cx="100" cy="89" rx="44" ry="40" fill="#b0a6c2"/>${eye(83,80)}${eye(117,80)}<ellipse cx="100" cy="111" rx="48" ry="28" fill="#c0b5cf"/><ellipse cx="77" cy="103" rx="5" ry="6" fill="#968aa9"/><ellipse cx="123" cy="103" rx="5" ry="6" fill="#968aa9"/><path d="M80 121q20 10 40 0" fill="none" stroke="#766b87" stroke-width="2.8" stroke-linecap="round"/><path d="M86 125v8h7v-6m14 0v6h7v-8" fill="#fff4db"/>`;
  return `<svg viewBox="0 0 200 185" width="200" height="185" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="102" cy="170" rx="59" ry="7" fill="#5b6947" opacity=".09"/>${s}</svg>`;
}
function buildScene(){
 const tree=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 70V-80" stroke="#6d8260" stroke-width="7"/><path d="M0 35C-92 0-66-91-8-123 52-85 86-22 0 35" fill="${c}"/><path d="M0 45V-95m0 62-29-30m29 49 30-34m-30 60-35-24" stroke="#ffffff22" stroke-width="3" fill="none"/></g>`;
 $('#hero-art').innerHTML=`<svg viewBox="0 0 600 450" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="land"><path d="M48 165C29 54 174 13 294 25 429-11 557 65 564 177c60 101-8 213-139 224C223 461 30 365 48 165Z"/></clipPath></defs><g clip-path="url(#land)"><path d="M0 0h600v450H0z" fill="#edf0d8"/><circle cx="413" cy="86" r="37" fill="#efd879"/><path d="M-20 212Q125 91 289 185T640 163v280H0Z" fill="#c4d3a6"/><path d="M-20 282q158-115 311-39t335-23v260H0Z" fill="#a4bd8b"/><path d="M348 194c-113 27-111 62-24 89 61 19 84 72-21 84-56 6-65 34-21 88h194c-143-49-121-61-54-80 126-40 17-87-65-105-95-21-58-46 36-76" fill="#9ac8bd"/><path d="M343 201c-88 31-72 52-5 71m25 23q99 29 35 55m-54 38q-43 10-25 33" stroke="#dcebe0" stroke-width="3" fill="none" stroke-linecap="round"/>${tree(74,171,.86,'#78936b')}${tree(137,107,.6,'#9daf7c')}${tree(493,172,.87,'#668c6a')}${tree(540,203,.68,'#789a72')}${tree(462,139,.5,'#93ac7f')}<path d="M50 340Q66 310 71 273m-4 46q-37-15-32-37 27-4 32 37m1-12q34-12 30-35-27-1-30 35" fill="#628867" stroke="#628867" stroke-width="4"/><g transform="translate(96 190) scale(1.05)">${wordArt(lesson.words[0])}</g><g transform="translate(352 209) scale(.88)">${wordArt(lesson.words[1]||lesson.words[0])}</g><g transform="translate(232 67) scale(.76)">${wordArt(lesson.words[2]||lesson.words[0])}</g><path d="M234 193q75-31 148-7" fill="none" stroke="#9ba576" stroke-width="7" stroke-linecap="round"/><path d="M320 327h100l-19 27h-59z" fill="#c39259"/><path d="M326 336h87" stroke="#a47443" stroke-width="2"/><path d="m366 316 47 47" stroke="#ad7c47" stroke-width="6" stroke-linecap="round"/><ellipse cx="417" cy="367" rx="7" ry="17" transform="rotate(-45 417 367)" fill="#c79861"/><path d="M472 366q-5-49 20-74m-16 40q-28-32-20-48 25 5 20 48m4-14q33-16 37-36-31-8-37 36" fill="#6c916b" stroke="#6c916b" stroke-width="4"/><path d="M85 371q8-35 16-41m-12 27-15-20m19 9 15-11" stroke="#7b9565" stroke-width="4" fill="none"/><g fill="#f6e9ad"><circle cx="97" cy="330" r="5"/><circle cx="74" cy="336" r="5"/><circle cx="109" cy="335" r="5"/></g></g><g fill="#d9b655"><path d="m47 99 3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/><path d="m542 67 3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/></g><g transform="translate(440 24) rotate(10)"><rect width="119" height="36" rx="8" fill="#fffdf3" stroke="#e0e5cd"/><text x="59" y="24" text-anchor="middle" fill="#738268" font-family="Trebuchet MS,sans-serif" font-size="15">Hello, friends!</text></g><path d="m36 214-10 4m12-17-9-4m501 165 12 4" stroke="#9eaf87" stroke-width="3" stroke-linecap="round"/></svg>`;
}
let state={heard:[],complete:false};
try{const saved=JSON.parse(localStorage.getItem(lesson.id));if(saved&&Array.isArray(saved.heard))state={heard:saved.heard.filter(x=>lesson.words.some(w=>w.word===x)),complete:!!saved.complete};}catch{}
function save(){try{localStorage.setItem(lesson.id,JSON.stringify(state));}catch{}}
function updateProgress(){ $('#word-progress').textContent=`已听 ${state.heard.length} / ${lesson.words.length}`;if(state.complete){$('#finish').classList.add('completed');$('#finish').innerHTML='今天的小红花 <span>✿</span>';$('#finish-title').textContent='今天的你，又勇敢尝试了一点点';$('#finish-copy').textContent='小红花已经收好啦。想再听一遍，随时欢迎回来。';}}
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('visible');clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').classList.remove('visible'),3500);}
// Reuse the player unlocked by the initial click when questions advance automatically.
const wordPlayer=new Audio();
const correctPlayer=new Audio(lesson.media.feedbackAudio);
correctPlayer.volume=0.55;
let playing=null,soundRun=0;
function stopSound(){soundRun++;wordPlayer.onended=null;wordPlayer.pause();correctPlayer.pause();playing=null;document.querySelectorAll('.speaking').forEach(e=>e.classList.remove('speaking'));}
function speak(word,mark=true,repetitions=1,wordOnly=false){
  stopSound();$('#lesson-video')?.pause();
  const run=soundRun,audio=wordPlayer;
  const entry=lesson.words.find(item=>item.word===word);
  audio.src=wordOnly?entry.wordAudio:repetitions===3?entry.gameAudio:entry.audio;
  playing=audio;
  const card=document.querySelector(wordOnly?`[data-word-audio="${word}"]`:`[data-word="${word}"]`);
  if(card)card.classList.add('speaking');
  audio.onended=()=>{
    if(run!==soundRun)return;
    playing=null;
    if(card)card.classList.remove('speaking');
    if(mark&&!state.heard.includes(word)){state.heard.push(word);save();updateProgress();}
  };
  audio.play().catch(error=>{
    if(run!==soundRun||error.name==='AbortError')return;
    playing=null;
    if(card)card.classList.remove('speaking');
    toast(repetitions===3?'声音没有自动播放，请点重听按钮。':'声音暂时没有播放，请点卡片再试一次。');
  });
}
$('#animal-grid').innerHTML=lesson.words.map(w=>{
  const card=`<button class="animal-card" data-word="${w.word}" aria-label="播放 ${escapeText(practiceText(w))}，${escapeText(practiceTranslation(w))}"><div class="animal-picture" style="background:${w.color}">${wordArt(w)}</div><div class="animal-info"><span class="animal-name">${escapeText(practiceText(w))}<span class="animal-cn">${escapeText(practiceTranslation(w))}</span></span><span class="sound-circle" aria-hidden="true">◖))</span></div></button>`;
  if(!w.wordAudio)return card;
  return `<div class="animal-practice">${card}<button class="small-button word-audio" data-word-audio="${w.word}" aria-label="听单词 ${escapeText(w.word)}">${escapeText(w.word)} <span aria-hidden="true">◖))</span></button></div>`;
}).join('');
document.querySelectorAll('[data-word-audio]').forEach(el=>el.addEventListener('click',()=>speak(el.dataset.wordAudio,false,1,true)));
document.querySelectorAll('.animal-card').forEach(el=>el.addEventListener('click',()=>speak(el.dataset.word)));
$('#toggle-cn').addEventListener('click',()=>{const hidden=$('#animal-grid').classList.toggle('hide-chinese');$('#toggle-cn').textContent=hidden?'显示中文':'藏起中文';$('#toggle-cn').setAttribute('aria-pressed',hidden);});
function playClip(source, message, onEnded, onError){
  stopSound();
  $('#lesson-video')?.pause();
  const run=soundRun;
  wordPlayer.src=source;
  playing=wordPlayer;
  wordPlayer.onended=()=>{
    if(run!==soundRun)return;
    playing=null;
    onEnded?.();
  };
  wordPlayer.play().catch(error=>{
    if(run!==soundRun||error.name==='AbortError')return;
    playing=null;
    if(onError)onError();
    else toast(message);
  });
}
if(isSentenceLesson){
  $('#listen-prompt').onclick=()=>playClip(lesson.conversation.audio,'请再点一次“听问句”。');
}
if(lesson.speaking){
  const practice=lesson.speaking;
  const status=$('#speaking-status');
  const help=$('#speaking-help');
  const hint=$('#speaking-hint');
  const animal=$('#speaking-animal');
  const model=$('#speaking-model');
  practice.answers.forEach((answer,index)=>{
    animal.add(new Option(answer.label,index));
  });
  function closeHint(){
    help.hidden=true;
    help.setAttribute('aria-expanded','false');
    hint.hidden=true;
    model.textContent='';
  }
  function inviteAnswer(){
    help.hidden=false;
    status.textContent='慢慢想，准备好了就自己答一句。';
  }
  $('#speaking-question').onclick=()=>{
    closeHint();
    status.textContent='先听完问题。';
    playClip(practice.audio,'',inviteAnswer,()=>{
      inviteAnswer();
      toast('音频暂时无法播放，也可以请家长读屏幕上的问题。');
    });
  };
  $('#speaking-parent').onclick=()=>{
    stopSound();
    $('#lesson-video').pause();
    closeHint();
    inviteAnswer();
  };
  help.onclick=()=>{
    hint.hidden=!hint.hidden;
    help.setAttribute('aria-expanded',String(!hint.hidden));
  };
  animal.onchange=()=>{
    stopSound();
    model.textContent='';
  };
  $('#speaking-answer').onclick=()=>{
    const answer=practice.answers[animal.selectedIndex];
    model.textContent=answer.text;
    playClip(answer.audio,'请再点一次“听老师怎么答”。');
  };
}
if(lesson.art==='generic'&&lesson.cover){
  const cover=new Image();
  cover.src=lesson.cover;
  cover.alt='';
  $('#hero-art').append(cover);
}else{
  buildScene();
}
updateProgress();
const dialog=$('#activity-dialog');let cardIndex=0;let mode='';
function openActivity(type){stopSound();$('#lesson-video')?.pause();mode=type;if(!dialog.open)dialog.showModal();}
function showCard(index){cardIndex=index;const w=lesson.words[index];$('#dialog-label').textContent=(isSentenceLesson?'说一说':'认一认')+' · 大卡片跟读';$('#activity-content').innerHTML=`<div class="flash-body">${isSentenceLesson?`<p class="question-tip" lang="en">${escapeText(lesson.conversation.question)}</p><button class="small-button" id="listen-card-prompt">听老师问，再回答</button>`:''}<div class="flash-art" style="background:${w.color}">${wordArt(w)}</div><h2 id="dialog-title">${escapeText(practiceText(w))}</h2><p class="translation">${escapeText(practiceTranslation(w))}</p><button class="button primary" id="listen-card">听一听，再跟读 <span>◖))</span></button><p class="flash-action">${escapeText(w.action)}</p><div class="flash-navigation"><button class="small-button" id="prev-card" ${index===0?'disabled':''}>上一个</button><span class="flash-count">${index+1} / ${lesson.words.length}</span><button class="small-button" id="next-card">${index===lesson.words.length-1?'完成跟读':'下一个'}</button></div></div>`;$('#listen-card').onclick=()=>speak(w.word);$('#prev-card').onclick=()=>{stopSound();showCard(index-1);};$('#next-card').onclick=()=>{stopSound();if(index===lesson.words.length-1){dialog.close();toast('跟读完成啦，去玩听音游戏吧！');}else showCard(index+1);};if(isSentenceLesson){
    const listen=$('#listen-card-prompt');
    listen.onclick=()=>playClip(lesson.conversation.audio,'请再点一次“听老师问，再回答”。');
    listen.onclick();
  }
}
function startCards(){openActivity('cards');showCard(0);}
$('#start').onclick=startCards;$('#flashcards').onclick=startCards;$('#close-dialog').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{stopSound();mode='';});dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});dialog.addEventListener('keydown',e=>{if(mode!=='cards'||e.target.tagName==='BUTTON')return;if(e.key==='ArrowRight'&&cardIndex<lesson.words.length-1){stopSound();showCard(cardIndex+1);}if(e.key==='ArrowLeft'&&cardIndex>0){stopSound();showCard(cardIndex-1);}});
function shuffled(arr){let a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
let gameQueue=[],gameIndex=0,advanceTimer=null,questionRun=0;
function cancelAdvance(){clearTimeout(advanceTimer);advanceTimer=null;}
dialog.addEventListener('close',()=>{cancelAdvance();questionRun++;});
function startGame(){openActivity('game');gameQueue=shuffled(lesson.words);gameIndex=0;showQuestion();}
function showQuestion(){
  cancelAdvance();stopSound();
  const thisQuestion=++questionRun;
  const answer=gameQueue[gameIndex],options=shuffled([answer,...shuffled(lesson.words.filter(w=>w!==answer)).slice(0,3)]);
  let solved=false;
  $('#dialog-label').textContent=`玩一玩 · 第 ${gameIndex+1} / ${gameQueue.length} 题`;
  dialog.dataset.question=String(gameIndex+1);
  $('#activity-content').innerHTML=`<div class="game-body"><h2 id="dialog-title" tabindex="-1">${isSentenceLesson?'听一听，喜欢谁？':lesson.art==='generic'?'听单词，找图片':'小耳朵，听一听是谁？'}</h2><button class="button primary" id="listen-question">${isSentenceLesson?'再听问答':'再听三遍'} <span>◖))</span></button><div class="game-options">${options.map(w=>`<button class="game-option" style="--card:${w.color}" data-choice="${w.word}" aria-label="${escapeText(w.cn)}">${wordArt(w)}</button>`).join('')}</div><p class="game-feedback" aria-live="polite">${isSentenceLesson?'先听老师怎么问，回答读三遍。':'单词读三遍。'}听到就可以选。</p></div>`;
  dialog.scrollTop=0;
  $('#dialog-title').focus({preventScroll:true});
  const playRound=()=>{
    const playAnswer=()=>speak(answer.word,false,3);
    if(isSentenceLesson)playClip(lesson.conversation.audio,'',playAnswer,playAnswer);
    else playAnswer();
  };
  $('#listen-question').onclick=()=>{if(!solved)playRound();};
  document.querySelectorAll('[data-choice]').forEach(btn=>btn.onclick=()=>{
    if(solved||thisQuestion!==questionRun||!dialog.open||mode!=='game')return;
    // Answer immediately, including while the three-repeat clip is playing.
    stopSound();
    btn.blur();
    if(btn.dataset.choice!==answer.word){
      $('.game-feedback').textContent='再试一次，慢慢找。也可以重听。';
      return;
    }
    solved=true;
    btn.classList.add('correct');
    $('#dialog-title').textContent='✓ 找对啦！';
    $('#dialog-title').classList.add('success-heading');
    $('.game-feedback').classList.add('success');
    $('.game-feedback').textContent=isSentenceLesson?`真棒！${practiceText(answer)}（${practiceTranslation(answer)}）`:`真棒！这就是 ${answer.word}（${escapeText(answer.cn)}）！${lesson.art==='generic'?' 再跟着说一遍。':''}`;
    correctPlayer.currentTime=0;
    correctPlayer.play().catch(()=>{});
    $('#listen-question').disabled=true;
    document.querySelectorAll('[data-choice]').forEach(option=>{option.disabled=true;});
    advanceTimer=setTimeout(()=>{
      advanceTimer=null;
      if(!dialog.open||mode!=='game'||thisQuestion!==questionRun)return;
      gameIndex++;
      if(gameIndex<gameQueue.length)showQuestion();else finishGame();
    },1500);
  });
  playRound();
}
function finishGame(){const nextSection=lesson.song?'#song':'#classroom';stopSound();$('#dialog-label').textContent='玩一玩 · 本轮完成';$('#activity-content').innerHTML=`<div class="game-body game-complete"><div class="big-flower">✿</div><h2 id="dialog-title">${lesson.words.length} ${lesson.art==='generic'?'个单词':'位朋友'}，都找到啦！</h2><p>谢谢你认真听每一声招呼。<br>${lesson.song?'现在，一起去听这节课的童谣吧。':'还可以和家长一起回看课堂视频。'}</p><button class="button primary" id="game-to-song">${lesson.song?'去听童谣 <span>♫</span>':'看课堂视频'}</button><p><button class="text-link" id="game-again">还想再玩一次</button></p></div>`;$('#game-to-song').onclick=()=>{dialog.close();$(nextSection).scrollIntoView({behavior:'smooth'});};$('#game-again').onclick=startGame;}
$('#start-game').onclick=startGame;
const video=$('#lesson-video');video.src=lesson.media.video;
// A convenience deterrent only; public static media is not access-controlled.
video.addEventListener('contextmenu',event=>event.preventDefault());
video.addEventListener('dragstart',event=>event.preventDefault());
const speedSelect=$('#video-speed');
const videoStatus=$('#video-status');
const retryVideo=$('#retry-video');
let loadingTimer=null;
function applyVideoSpeed(){
  const speed=Number(speedSelect.value);
  video.defaultPlaybackRate=speed;
  video.playbackRate=speed;
  if('preservesPitch' in video)video.preservesPitch=true;
  if('webkitPreservesPitch' in video)video.webkitPreservesPitch=true;
}
function videoReady(){
  clearTimeout(loadingTimer);loadingTimer=null;
  videoStatus.textContent='';retryVideo.hidden=true;videoStatus.parentElement.hidden=true;
}
function videoLoading(){
  clearTimeout(loadingTimer);
  videoStatus.parentElement.hidden=false;videoStatus.textContent='正在加载视频，请稍等…';retryVideo.hidden=true;
  loadingTimer=setTimeout(()=>{if(video.readyState<3){videoStatus.textContent='加载较慢，可以点“重新加载视频”再试。';retryVideo.hidden=false;}},7000);
}
function startVideo(){
  videoLoading();
  try{video.play().catch(error=>{if(error.name==='AbortError')return;videoStatus.textContent='暂时无法自动播放，请点视频中的播放按钮，或重新加载。';retryVideo.hidden=false;});}
  catch{videoStatus.textContent='暂时无法播放，请重新加载视频。';retryVideo.hidden=false;}
}
speedSelect.addEventListener('change',applyVideoSpeed);
video.addEventListener('loadedmetadata',applyVideoSpeed);
video.addEventListener('playing',videoReady);
video.addEventListener('waiting',videoLoading);
video.addEventListener('error',()=>{clearTimeout(loadingTimer);videoStatus.parentElement.hidden=false;videoStatus.textContent='视频加载失败，请重新加载视频。';retryVideo.hidden=false;});
retryVideo.onclick=()=>{video.load();applyVideoSpeed();startVideo();};
applyVideoSpeed();
if(lesson.song){
  const song=lesson.song;
  $('#lyrics-lines').innerHTML=song.lines.map(([en,cn],index)=>{
    const segments=song.segments?.[index];
    const partButtons=segments?.map((part,partIndex)=>`
      <button class="small-button" data-rhyme-line="${index}" data-rhyme-part="${partIndex}">
        <span aria-hidden="true">◖))</span> <span lang="en">${escapeText(part.text)}</span>
      </button>`).join('');
    return `<div class="lyric-line"><strong lang="en">${escapeText(en)}</strong><small>${escapeText(cn)}</small>
      ${partButtons?`<div class="rhyme-parts" role="group" aria-label="第 ${index+1} 句分段跟读">${partButtons}</div>`:''}
      ${song.lineAudio?`<button class="small-button lyric-audio" data-rhyme-line="${index}"
        aria-label="听第 ${index+1} 句完整示范">${segments?'听完整示范，再连起来说':'听老师示范'} <span aria-hidden="true">◖))</span></button>`:''}
      </div>`;
  }).join('');
  document.querySelectorAll('[data-rhyme-line]').forEach(button=>{
    const {rhymeLine,rhymePart}=button.dataset;
    const audio=rhymePart===undefined?song.lineAudio[rhymeLine]:song.segments[rhymeLine][rhymePart].audio;
    button.onclick=()=>playClip(audio,'音频暂时没有播放，请再点一次。');
  });
  $('#teacher-note').textContent=lesson.song.note;
  function playFrom(songOnly){
    stopSound();
    const src=songOnly?lesson.media.songVideo:lesson.media.video;
    if(video.getAttribute('src')!==src){video.src=src;video.load();}
    else if(video.error)video.load();
    else if(video.readyState>0){try{video.currentTime=0;}catch{video.load();}}
    video.setAttribute('aria-label',songOnly?'童谣片段':`${lesson.code} 课堂原视频`);
    $('.video-caption').textContent=songOnly?lesson.media.songCaption:lesson.media.fullCaption;
    $('#play-song').classList.toggle('active',songOnly);
    $('#play-full').classList.toggle('active',!songOnly);
    applyVideoSpeed();startVideo();
  }
  $('#play-song').onclick=()=>playFrom(true);$('#play-full').onclick=()=>{$('#repeat-song').checked=false;playFrom(false);};video.addEventListener('ended',()=>{if($('#repeat-song').checked)playFrom(true);});
}
video.addEventListener('play',stopSound);
$('#fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else toast('当前浏览器暂不支持全屏，可放大窗口观看。');}catch{toast('当前浏览器暂不支持全屏，可放大窗口观看。');}};
$('#finish').onclick=()=>{if(!state.complete){state.complete=true;save();updateProgress();if(!matchMedia('(prefers-reduced-motion: reduce)').matches){for(let i=0;i<30;i++){const confetti=document.createElement('i');confetti.className='confetti';confetti.style.cssText=`left:${Math.random()*100}%;background:${['#e8b85b','#789b6d','#c98c76','#b0a0c1'][i%4]};animation-delay:${Math.random()*.5}s`;document.body.append(confetti);setTimeout(()=>confetti.remove(),3500);}}}toast('小红花已记在这台设备上，今天的尝试值得鼓励！');};
$('#reset-progress').onclick=()=>{state={heard:[],complete:false};save();updateProgress();$('#finish').classList.remove('completed');$('#finish').innerHTML='我今天练习啦 <span>✿</span>';$('#finish-title').textContent='给今天的自己，一朵小红花';$('#finish-copy').textContent='不用一次全记住。和爸爸妈妈说说，你最喜欢哪位动物朋友？';toast('练习记录已重置，可以重新出发啦。');};
