const catalogCourses = [...window.COURSES].sort((a,b)=>b.date.localeCompare(a.date)||b.code.localeCompare(a.code));
const courseList = document.querySelector('#course-list');
const searchInput = document.querySelector('#course-search');
const escapeHTML = value => String(value).replace(/[&<>"']/g, char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const normalize = value => String(value).toLowerCase().replace(/[.\/\-年]/g,' ').replace(/[月日]/g,' ').replace(/\s+/g,' ').trim();
const searchText = course => normalize([course.date,course.code,course.title,course.theme,course.question||'',course.song,...course.words,...course.activities].join(' '));
function courseProgress(course) {
  try {
    const saved=JSON.parse(localStorage.getItem(course.id));
    if(saved?.complete)return '<span class="progress completed">✿ 已收获小红花</span>';
    const words=new Set(course.wordKeys||course.words.map(word=>word.split(' ')[0]));
    const heard=Array.isArray(saved?.heard)?new Set(saved.heard.filter(word=>words.has(word))).size:0;
    if(heard)return `<span class="progress">已听 ${heard} / ${course.words.length} ${course.practiceUnit||'个单词'}</span>`;
  } catch {}
  return '<span class="progress">等待一次小探险</span>';
}
function coverArt() {
  return `<svg viewBox="0 0 400 300" role="img" aria-label="狮子和大象一起坐船的插画"><rect width="400" height="300" rx="22" fill="#e7edd8"/><circle cx="320" cy="53" r="26" fill="#efd984"/><path d="M0 173Q80 108 181 151T400 140V300H0" fill="#c5d3ad"/><path d="M0 223Q100 175 201 217T400 213V300H0" fill="#a0c7b8"/><path d="M20 252q33-10 61 0m207 21q33-10 61 0" fill="none" stroke="#e1efe2" stroke-width="4" stroke-linecap="round"/><g transform="translate(44 62)"><circle cx="86" cy="77" r="60" fill="#b98248"/><circle cx="86" cy="77" r="43" fill="#f0c66b"/><circle cx="51" cy="44" r="11" fill="#f0c66b"/><circle cx="120" cy="44" r="11" fill="#f0c66b"/><ellipse cx="86" cy="96" rx="23" ry="16" fill="#fae9b8"/><g fill="#344c36"><ellipse cx="70" cy="73" rx="4" ry="5"/><ellipse cx="103" cy="73" rx="4" ry="5"/><path d="m79 88 14 0-7 8z"/></g><path d="M77 101q9 9 18 0" fill="none" stroke="#344c36" stroke-width="3" stroke-linecap="round"/></g><g transform="translate(192 68)"><ellipse cx="35" cy="73" rx="28" ry="39" fill="#9baac0"/><ellipse cx="119" cy="73" rx="28" ry="39" fill="#9baac0"/><circle cx="77" cy="68" r="46" fill="#b8c5d5"/><g fill="#344c36"><ellipse cx="61" cy="66" rx="4" ry="5"/><ellipse cx="94" cy="66" rx="4" ry="5"/></g><path d="M78 87v32q0 18 18 11" fill="none" stroke="#b8c5d5" stroke-width="20" stroke-linecap="round"/><path d="M74 109h8m-8 9h8" stroke="#95a8be" stroke-width="2"/></g><path d="M65 195h278l-42 50H108z" fill="#ba8957"/><path d="M81 208h244" stroke="#e5bb85" stroke-width="5"/><path d="m259 177 65 74" stroke="#886b40" stroke-width="7" stroke-linecap="round"/><ellipse cx="327" cy="256" rx="9" ry="19" transform="rotate(-42 327 256)" fill="#d5aa6d"/><path d="M30 90q-9-32 11-50m-6 29q-23-7-25-23 20-2 25 23" fill="#8da777"/></svg>`;
}
function renderCatalog() {
  const latest=catalogCourses[0];
  const entry=document.querySelector('#latest-course-entry');
  entry.hidden=!latest;
  entry.innerHTML=latest?`<span class="latest-course-label">最新课程 · ${escapeHTML(latest.date.replaceAll('-','.'))} · ${escapeHTML(latest.code)}</span><a class="button" href="${escapeHTML(latest.href)}">进入最新课程 <span aria-hidden="true">✦</span></a><p>${escapeHTML(latest.title)}</p>`:'';
  const query=normalize(searchInput.value);
  const terms=query.split(' ').filter(Boolean);
  const matches=catalogCourses.filter(course=>terms.every(term=>searchText(course).includes(term)));
  document.querySelector('#clear-search').hidden=!searchInput.value;
  document.querySelector('#course-count').textContent=catalogCourses.length;
  document.querySelector('#search-summary').textContent=query?`找到 ${matches.length} 节相关课程`:`共 ${catalogCourses.length} 节课程 · 认一认、说一说、玩一玩、唱一唱`;
  document.querySelector('#empty-state').hidden=matches.length>0;
  let month='';
  courseList.innerHTML=matches.map(course=>{
    const [year,monthNumber,day]=course.date.split('-');
    const monthKey=course.date.slice(0,7);
    const monthHeading=month!==monthKey?`<h3 class="month-heading"><span>${year} 年 ${Number(monthNumber)} 月</span><i></i></h3>`:'';
    month=monthKey;
    return `${monthHeading}<article class="course-card"><div class="course-cover">${course.cover?`<img src="${escapeHTML(course.cover)}" alt="${escapeHTML(course.title)}课程插画">`:course.art==='animals'?coverArt():'<div class="generic-course-cover" aria-hidden="true">✿</div>'}<span class="cover-label">${escapeHTML(course.theme)} · ENGLISH</span></div><div class="course-content"><div class="course-meta"><time datetime="${course.date}">${year}.${monthNumber}.${day}</time><span class="course-code">${escapeHTML(course.code)}</span>${course===catalogCourses[0]?'<span class="latest">最新课程</span>':''}</div><h4><a href="${escapeHTML(course.href)}">${escapeHTML(course.title)}</a></h4><p class="course-description">${escapeHTML(course.description)}</p><ul class="word-tags" aria-label="本课单词">${course.words.map(word=>`<li>${escapeHTML(word)}</li>`).join('')}</ul>${course.song?`<div class="course-song"><span aria-hidden="true">♫</span><div><strong>${escapeHTML(course.song)}</strong><small>${escapeHTML(course.songNote)}</small></div></div>`:''}<div class="activities">${course.activities.map(escapeHTML).join('<span aria-hidden="true"> · </span>')}</div><div class="course-bottom">${courseProgress(course)}<a class="button" href="${escapeHTML(course.href)}" aria-label="打开 ${escapeHTML(course.code)} ${escapeHTML(course.title)}">进入课程 <span aria-hidden="true">✦</span></a></div></div></article>`;
  }).join('');
}
function clearSearch(){searchInput.value='';renderCatalog();searchInput.focus();}
document.querySelector('#course-search-form').addEventListener('submit',event=>event.preventDefault());
searchInput.addEventListener('input',renderCatalog);
document.querySelector('#clear-search').addEventListener('click',clearSearch);
document.querySelector('#show-all').addEventListener('click',clearSearch);
window.addEventListener('pageshow',renderCatalog);
window.addEventListener('storage',renderCatalog);
renderCatalog();
