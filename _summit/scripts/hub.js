'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=s=>s?new Date(s+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'}):'';
const safe=s=>{try{return new URL(s).protocol==='https:';}catch{return false;}};
function link(url,title,cls=''){return safe(url)?`<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a>`:`<span class="unavailable">${esc(title)} · available when your teacher releases it</span>`;}
// Gemini: once links.controlsCsv is set, Mr. Hayward's course-controls Sheet decides whether the starter prompt appears; until then links.geminiPrompt is shown.
function geminiBlock(){return `<div class="gemini" id="gemini"><h3>Working with Gemini</h3><ol class="steps"><li><b>Open Gemini with your school Google account.</b> ${link(COURSE.links.gemini,'Open Gemini','button secondary')}<br><span class="small">If Gemini says it is not available for your account, tell your teacher. They will give you a sample Gemini response to check instead.</span></li><li><b>Download the data file.</b> ${link(COURSE.links.dataCsv,'Download mr_hayward_weight.csv','button secondary')} <span class="small">It saves in one click.</span></li><li><b>Attach it in Gemini.</b> Click <b>+</b> next to the message box, choose <b>Upload files</b>, and pick <b>mr_hayward_weight.csv</b>. Pasting the data does not work: Gemini only reads part of it.</li><li><b>Copy the starter prompt, paste it next to the file, and send.</b><div id="gemini-prompt" class="gemini-prompt"></div><b>Each answer can take 30 to 60 seconds. Please wait.</b> It should report 2,001 rows, five columns, and dates from 2017-10-10 to 2024-09-29. If not, attach the file again and ask it to reload.</li><li><b>If Gemini forgets the data</b> on a later question, start your question with: <i>Using the attached mr_hayward_weight.csv, load it again with Python and</i> … then your question.</li><li><b>Ask Gemini to redo</b> one spreadsheet question and one Python or chart task. Then check two of its numbers yourself.</li></ol><p class="small">In Colab you can also use the Gemini button beside your notebook. It can see the data your notebook already loaded.</p></div>`;}
function parseCsv(text){const rows=[];let row=[],cell='',quoted=false;for(let i=0;i<text.length;i++){const c=text[i];if(quoted){if(c==='"'&&text[i+1]==='"'){cell+='"';i++;}else if(c==='"')quoted=false;else cell+=c;}else if(c==='"')quoted=true;else if(c===','){row.push(cell);cell='';}else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell='';}else cell+=c;}if(cell||row.length){row.push(cell);rows.push(row);}return rows;}
async function loadGemini(){const box=document.getElementById('gemini-prompt');if(!box)return;const waiting='<p class="small">Mr. Hayward will release the starter prompt when we begin this lesson.</p>';try{let text=(COURSE.links.geminiPrompt||'').trim();if(safe(COURSE.links.controlsCsv)){const r=await fetch(COURSE.links.controlsCsv,{cache:'no-store'});if(!r.ok)throw new Error(r.status);const row=parseCsv(await r.text()).find(x=>x[0]==='gemini_prompt');text=(row?.[1]||'').trim();}if(!text){box.innerHTML=waiting;return;}box.innerHTML=`<textarea id="gemini-text" readonly rows="7" aria-label="Starter Gemini prompt">${esc(text)}</textarea><div class="action-row"><button type="button" class="button secondary" id="copy-prompt">Copy the prompt</button><span class="small" id="copy-status" role="status"></span></div>`;document.getElementById('copy-prompt').addEventListener('click',async()=>{const area=document.getElementById('gemini-text'),status=document.getElementById('copy-status');try{await navigator.clipboard.writeText(area.value);status.textContent='Copied. Paste it into Gemini next to the file.';}catch{area.select();status.textContent='Press Ctrl+C (or Cmd+C) to copy.';}});}catch{box.innerHTML='<p class="small">The starter prompt did not load. Refresh the page, or ask your teacher for it.</p>';}}

const storageKey='north-star-summit-2026-27-work';
let personal={sheet:'',notebook:''};
function validPersonal(kind,url){if(!url)return true;try{const u=new URL(url),template=kind==='sheet'?COURSE.links.sheetTemplate:COURSE.links.notebookTemplate,tid=template?.match(/\/(?:d|drive)\/([\w-]+)/)?.[1],match=kind==='sheet'?u.pathname.match(/^\/spreadsheets\/d\/([\w-]+)(?:\/(?:edit|view))?\/?$/):u.pathname.match(/^\/drive\/([\w-]+)\/?$/);return u.protocol==='https:'&&u.hostname===(kind==='sheet'?'docs.google.com':'colab.research.google.com')&&!!match&&match[1]!==tid;}catch{return false;}}
try{const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');for(const k of ['sheet','notebook'])if(typeof saved[k]==='string'&&validPersonal(k,saved[k]))personal[k]=saved[k];}catch{}
function renderPersonal(){document.getElementById('personal-actions').innerHTML=['sheet','notebook'].map(k=>personal[k]?link(personal[k],k==='sheet'?'Open my Sheet':'Open my Colab notebook','button'): `<a href="#work-setup" class="button secondary" data-setup>${k==='sheet'?'Add my Sheet link':'Add my notebook link'}</a>`).join('');document.querySelectorAll('[data-setup]').forEach(a=>a.addEventListener('click',()=>{document.getElementById('work-setup').open=true;}));for(const k of ['sheet','notebook'])document.getElementById(k+'-url').value=personal[k];}
function savePersonal(next){personal=next;let persisted=true;try{localStorage.setItem(storageKey,JSON.stringify(personal));}catch{persisted=false;}renderPersonal();document.getElementById('links-message').textContent=persisted?'Your shortcuts are saved on this browser.':'Your shortcuts work for this visit; this browser could not save them.';}
document.getElementById('personal-links').addEventListener('submit',e=>{e.preventDefault();const next={sheet:document.getElementById('sheet-url').value.trim(),notebook:document.getElementById('notebook-url').value.trim()};if(!validPersonal('sheet',next.sheet)||!validPersonal('notebook',next.notebook)){document.getElementById('links-message').textContent='Use links to your personal Google Sheet and Colab notebook, not the class templates or copy links.';return;}savePersonal(next);});
document.getElementById('clear-links').addEventListener('click',()=>{personal={sheet:'',notebook:''};try{localStorage.removeItem(storageKey);localStorage.removeItem('north-star-summit-2026-27-checkmarks');}catch{}renderPersonal();renderLessons();document.getElementById('links-message').textContent='Saved shortcuts cleared. Your Google files and submitted Forms have not changed.';});
// Personal file links are saved only in this browser, never in the public course data.
function renderLessons(){let index=0;document.getElementById('lesson-list').innerHTML=COURSE.phases.map(p=>`<h3 class="phase-label">Phase ${p.id}: ${esc(p.title)}</h3>`+COURSE.modules.filter(m=>m.phase===p.id).map(m=>{index++;const resources=m.resources.map(id=>COURSE.resources.find(r=>r.id===id)).filter(Boolean);const primary=resources.map(r=>link(r.url,r.title,'button secondary')).join('');const work=m.workKind?`<a href="#my-work" class="button">Open my ${m.workKind==='sheet'?'Sheet':'Colab notebook'}</a>`:'';return `<details class="lesson" id="lesson-${esc(m.id)}" ${m.id===COURSE.currentModule?'open':''}><summary><span class="number">${index}</span><span class="lesson-title">${esc(m.title)}<span class="lesson-meta">${esc(m.month)} · ${m.id==='welcome'?'Get to know each other':m.id==='AI'?'AI and your judgment':m.id==='A06'?'Final presentation':m.workKind==='sheet'?'Google Sheets':'Google Colab'} · Due ${fmt(m.due)}</span></span></summary><div class="lesson-body"><p class="focus">${esc(m.focus)}</p><div class="action-row">${primary}${work}</div><h3>Dates for this assignment</h3><p class="small">Questions by ${fmt(m.questionsDue)} · Submit by ${fmt(m.due)} · Feedback by ${fmt(m.feedbackDue)}. All dates tentative.</p>${m.checkpoints?`<ul class="small">${m.checkpoints.map(x=>`<li>${fmt(x.date)}: ${esc(x.label)}</li>`).join('')}</ul>`:''}<h3>Try this</h3><p>${esc(m.practice)}</p><h3>${m.id==='welcome'?'Tell us about yourself':'Questions to answer'}</h3><ol class="questions">${m.questions.map(q=>`<li>${esc(q)}</li>`).join('')}</ol>${(m.bonuses||[]).map(b=>`<details class="bonus"><summary>${esc(b.title)}</summary><p>${esc(b.text)}</p></details>`).join('')}${m.id==='AI'?geminiBlock():''}<p class="small"><b>Before you submit:</b> ${esc(m.check)}</p><div class="submit-block"><h3>${m.id==='welcome'?'Send us your goals':'Turn in this assignment'}</h3><p>${esc(m.deliverable)}</p>${link(m.submissionUrl,m.id==='welcome'?'Open the goals Form':`Open the ${m.id} answer Form`,'button')}<p class="small">Submit inside Google Forms. Its confirmation page is your receipt. This website does not track your identity or submission status.</p></div></div></details>`;}).join('')).join('');loadGemini();}
renderPersonal();renderLessons();
document.getElementById('phase-syllabus').innerHTML=COURSE.phases.map(p=>`<div class="phase-description"><h3>Phase ${p.id}: ${esc(p.title)}</h3><p>${esc(p.description)}</p></div>`).join('');
document.getElementById('schedule-rows').innerHTML=COURSE.workshops.map(w=>`<tr><td>${fmt(w.date)}, ${w.date.slice(0,4)}</td><td>${esc(w.title)} <span class="small">(${w.minutes} min)</span></td></tr>`).join('');
document.getElementById('resource-list').innerHTML=COURSE.resources.map(r=>`<div class="resource">${link(r.url,r.title)}<p>${esc(r.note)}</p></div>`).join('');
document.getElementById('data-table').innerHTML=`<thead><tr>${DATA.columns.map(x=>`<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${DATA.preview.map(r=>`<tr>${DATA.columns.map(k=>`<td>${esc(r[k])}</td>`).join('')}</tr>`).join('')}</tbody>`;
// Keep section navigation inside the Apps Script iframe rather than navigating its parent.
document.addEventListener('click',event=>{const a=event.target.closest('a[href^="#"]');if(!a)return;const target=document.getElementById(a.getAttribute('href').slice(1));if(!target)return;event.preventDefault();try{history.replaceState(null,'',a.getAttribute('href'));}catch{}if(target.tagName==='DETAILS')target.open=true;target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});});

document.getElementById('syllabus-files').innerHTML=link(COURSE.links.syllabusDoc,'Open the editable Google syllabus','button secondary')+link(COURSE.links.syllabusPdf,'View the syllabus PDF','button secondary');
document.getElementById('questions-form').innerHTML=link(COURSE.links.questionsForm,'Ask a question or check in','button secondary');

// Floating due-date calendar. Dates come from course.json "dueDates": [{"date":"YYYY-MM-DD","label":"Homework 1 due","lesson":"A01"}].
// It shows the month of the next due date. A date drops off the day after it passes; with nothing upcoming there is no calendar.
function renderCalendar(){
  let today;try{today=new Intl.DateTimeFormat('en-CA',{timeZone:COURSE.timezone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}catch{today=new Date().toISOString().slice(0,10);}
  const items=(COURSE.dueDates||[]).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d.date)&&d.date>=today).sort((a,b)=>a.date.localeCompare(b.date));
  if(!items.length)return;
  const day=s=>new Date(s+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
  const [year,month]=items[0].date.split('-').map(Number),prefix=items[0].date.slice(0,8);
  const offset=new Date(year,month-1,1).getDay(),count=new Date(year,month,0).getDate();
  let cells=['S','M','T','W','T','F','S'].map(x=>`<span class="dow">${x}</span>`).join('')+'<span></span>'.repeat(offset);
  for(let n=1;n<=count;n++){const iso=prefix+String(n).padStart(2,'0');cells+=`<span class="${items.some(d=>d.date===iso)?'due':''}${iso===today?' today':''}">${n}</span>`;}
  const list=items.slice(0,4).map(d=>{const text=`<b>${day(d.date)}</b> ${esc(d.label)}`;return `<li>${d.lesson&&document.getElementById('lesson-'+d.lesson)?`<a href="#lesson-${esc(d.lesson)}">${text}</a>`:text}</li>`;}).join('');
  const box=document.createElement('aside');box.id='due-calendar';box.className='due-calendar';box.setAttribute('aria-label','Upcoming due dates');
  box.innerHTML=`<button type="button" class="due-toggle" aria-controls="due-body"><span>Next due: ${day(items[0].date)}</span></button><div id="due-body" class="due-body"><p class="due-month">${new Date(year,month-1,1).toLocaleDateString('en-US',{month:'long',year:'numeric'})}</p><div class="due-grid" aria-hidden="true">${cells}</div><ul class="due-list">${list}</ul></div>`;
  const toggle=box.querySelector('.due-toggle'),set=open=>{box.classList.toggle('closed',!open);toggle.setAttribute('aria-expanded',String(open));};
  toggle.addEventListener('click',()=>set(box.classList.contains('closed')));
  // Narrower screens start with just the "Next due" pill so the calendar does not cover the lesson.
  set(!matchMedia('(max-width: 1199px)').matches);
  document.body.appendChild(box);
}
renderCalendar();

// Class lookup: course.json links.lookupSheet is the address of a restricted Google Sheet that lists each student's Sheet and notebook links.
// Only that address is public. Google decides who can open it, so no student names or file links are ever in this page.
function renderLookup(){
  const url=COURSE.links.lookupSheet;if(!safe(url))return;
  document.querySelector('header nav')?.insertAdjacentHTML('beforeend',link(url,'Sheet & notebook lookup'));
  document.getElementById('personal-actions')?.insertAdjacentHTML('beforebegin',`<div class="lookup" id="lookup"><h3>Sheet &amp; notebook lookup</h3><p>Can’t find your links? Open the class lookup, find your name, then click your Sheet or your notebook. Sign in with your school Google account. Only our class and our teachers can open it.</p>${link(url,'Open the Sheet & notebook lookup','button')}</div>`);
}
renderLookup();

// Announcements and Questions answered. Both come from course.json and are public, so they never name a student.
// Text is plain: it is escaped first, then `code` and **bold** are the only marks turned into tags.
const rich=s=>esc(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>');
const paras=list=>(list||[]).map(p=>`<p>${rich(p)}</p>`).join('');
const longDate=s=>new Date(s+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});
const byNewest=list=>(list||[]).filter(x=>x&&/^[a-z0-9-]+$/.test(x.id||'')&&/^\d{4}-\d\d-\d\d$/.test(x.date||'')).sort((a,b)=>b.date.localeCompare(a.date));
function todayISO(){try{return new Intl.DateTimeFormat('en-CA',{timeZone:COURSE.timezone,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}catch{return new Date().toISOString().slice(0,10);}}
// A post link is either an https address or a jump to a place on this page ("#qa-some-id").
const postLinks=links=>links?.length?`<div class="action-row">${links.map((item,i)=>/^#[\w-]+$/.test(item.url)?`<a class="button${i?' secondary':''}" href="${esc(item.url)}">${esc(item.label)}</a>`:link(item.url,item.label,'button'+(i?' secondary':''))).join('')}</div>`:'';

// The newest post also shows as a banner above the heading until the visitor closes it with the X.
// Closing is remembered in this browser for that post only, so the next post shows again. Optional "until": "YYYY-MM-DD" retires the banner after that day.
function renderAnnouncements(){
  const posts=byNewest(COURSE.announcements),section=document.getElementById('announcements');
  if(!posts.length||!section)return;
  const anchor=post=>'announcement-'+post.id;
  document.getElementById('announcement-posts').innerHTML=posts.map(post=>`<article class="announcement-post" id="${anchor(post)}" aria-labelledby="${anchor(post)}-title"><time class="post-date" datetime="${post.date}">${longDate(post.date)}</time><h3 id="${anchor(post)}-title"><a href="#${anchor(post)}">${esc(post.title)}</a></h3>${paras(post.paragraphs)}${post.steps?.length?`${post.stepsTitle?`<p class="steps-title">${esc(post.stepsTitle)}</p>`:''}<ol>${post.steps.map(step=>`<li>${rich(step)}</li>`).join('')}</ol>`:''}${postLinks(post.links)}</article>`).join('');
  section.hidden=false;
  document.querySelectorAll('[data-announcements-nav]').forEach(el=>el.hidden=false);
  const latest=posts[0],banner=document.getElementById('announcement-banner'),key='north-star-summit-2026-27-announcement-closed';
  let closed='';try{closed=localStorage.getItem(key)||'';}catch{}
  if(!banner||closed===latest.id||(latest.until&&todayISO()>latest.until))return;
  banner.innerHTML=`<p class="banner-kicker">Latest announcement · <time datetime="${latest.date}">${fmt(latest.date)}</time></p><p class="banner-title">${esc(latest.title)}</p><p class="banner-summary">${rich(latest.summary||'')} <a href="#${anchor(latest)}">Read more</a></p><button type="button" class="banner-close" aria-label="Close this announcement"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>`;
  banner.hidden=false;
  banner.querySelector('.banner-close').addEventListener('click',()=>{banner.hidden=true;try{localStorage.setItem(key,latest.id);}catch{}});
}
renderAnnouncements();

// Questions answered. Each entry: id, date, question, optional topic, intro[], steps[], outro[], links[].
// A step has a title and any of: text[], formula, list[], after[], image {src,width,height,alt,caption}.
// Pictures live in site/assets/ (program or school) and are published next to the page; scale keeps different screenshots the same visual size.
function renderQA(){
  const items=byNewest(COURSE.qa),section=document.getElementById('qa');
  if(!items.length||!section)return;
  const base=window.ASSET_BASE||'assets/',scale=.76;
  const picture=im=>im&&/^[\w-]+(\/[\w-]+)*\.(png|jpg|webp)$/.test(im.src||'')?`<figure class="sheet-shot" style="max-width:${Math.round(im.width*scale)}px"><a href="${esc(base+im.src)}" target="_blank" rel="noopener" title="Open this picture full size"><img src="${esc(base+im.src)}" width="${Number(im.width)}" height="${Number(im.height)}" alt="${esc(im.alt)}" loading="lazy"></a>${im.caption?`<figcaption>${rich(im.caption)}</figcaption>`:''}</figure>`:'';
  const step=(s,i)=>`<div class="qa-step"><h3><span class="step-n" aria-hidden="true">${i+1}</span><span><span class="sr-only">Step ${i+1}: </span>${esc(s.title)}</span></h3>${paras(s.text)}${s.formula?`<div class="formula"><span aria-hidden="true">fx</span><code>${esc(s.formula)}</code></div>`:''}${s.list?.length?`<ul class="parts">${s.list.map(x=>`<li>${rich(x)}</li>`).join('')}</ul>`:''}${paras(s.after)}${picture(s.image)}</div>`;
  document.getElementById('qa-list').innerHTML=items.map(q=>`<details class="qa-item" id="qa-${q.id}"><summary><span class="qa-mark" aria-hidden="true">Q</span><span class="qa-question">${esc(q.question)}<span class="lesson-meta">Answered ${longDate(q.date)}${q.topic?' · '+esc(q.topic):''}</span></span></summary><div class="qa-body">${paras(q.intro)}${(q.steps||[]).map(step).join('')}${q.outro?.length?`<div class="qa-outro">${paras(q.outro)}</div>`:''}${postLinks(q.links)}</div></details>`).join('');
  section.hidden=false;
  document.querySelectorAll('[data-qa-nav]').forEach(el=>el.hidden=false);
}
renderQA();

// Posts, answers and lessons are drawn by script, so honor an incoming bookmark once they exist (and unfold it).
(()=>{let target=null;try{target=location.hash.length>1&&document.getElementById(decodeURIComponent(location.hash.slice(1)));}catch{}if(!target)return;if(target.tagName==='DETAILS')target.open=true;const go=()=>target.scrollIntoView({behavior:'instant',block:'start'});go();addEventListener('load',go,{once:true});})();
