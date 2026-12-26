const app = document.getElementById("app");
const days = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"];
const minutes = [90, 90, 0, 90, 60, 120, 30];
const oneDay = 86400000;
const shortDate = new Intl.DateTimeFormat("ru-RU", {day:"numeric",month:"short",timeZone:"UTC"});
const number = n => String(n).padStart(2,"0");
const text = value => value.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const plural = (n, one, few, many) => n%100>=11 && n%100<=14 ? many : n%10===1 ? one : [2,3,4].includes(n%10) ? few : many;
const nWeeks = n => `${n} ${plural(n,"неделя","недели","недель")}`;
const nDays = n => `${n} занятий`;
const href = (c, i) => c.id==="algebra" ? `#w${i+1}` : `#${c.id}/w${i+1}`;
const dayId = (w,d) => "d"+(w*7+d);
const done = (c, i) => minutes.filter((m,d)=>m && c.state[dayId(i,d)]===true).length;
const completed = c => c.weeks.reduce((sum,_,i)=>sum+done(c,i),0);
const resume = c => Math.max(0,c.weeks.findIndex((_,i)=>done(c,i)<6));

let storageOK = true;
function save(c){
  try {localStorage.setItem(c.key,JSON.stringify(c.state))}
  catch {storageOK=false;showStorage()}
}
function showStorage(){
  const el=document.getElementById("save");
  if(el) el.textContent=storageOK?"Дата и отметки хранятся в этом браузере.":"Браузер заблокировал сохранение. Отметки действуют до перезагрузки.";
}
for(const c of courses){
  // Keep the original course key and weekday indices for existing readers.
  c.key=c.id==="algebra"?"linear-algebra-11-weeks-v1":`ml-roadmap-${c.id}-v1`;
  try {c.state=JSON.parse(localStorage.getItem(c.key))} catch {storageOK=false}
  if(!c.state || typeof c.state!=="object" || Array.isArray(c.state)) c.state={};
  if(!/^\d{4}-\d{2}-\d{2}$/.test(c.state.start) || new Date(c.state.start).getUTCDay()!==1) delete c.state.start;
}
if(!courses[0].state.start){
  const today=new Date();
  const monday=Date.UTC(today.getFullYear(),today.getMonth(),today.getDate()+(8-today.getDay())%7);
  courses[0].state.start=new Date(monday).toISOString().slice(0,10);
  save(courses[0]);
}
function schedule(){
  let start;
  for(const c of courses){
    c.start=c.state.start ? Date.parse(c.state.start) : start;
    start=c.start+7*c.weeks.length*oneDay;
  }
}
function range(first,last){
  const a=new Date(first),b=new Date(last);
  return shortDate.format(a)+(a.getUTCFullYear()===b.getUTCFullYear()?"":" "+a.getUTCFullYear())+" – "+shortDate.format(b)+" "+b.getUTCFullYear();
}
const icons={
  algebra:"M8 43 29 4 59 10 38 49Z M18 24 49 30 M23 46 44 7 M29 4 38 49 M8 43 59 10",
  calculus:"M4 46H60 M11 51V4 M8 39C30 51 30 2 60 12 M18 49 49 1",
  probability:"M3 45H61 M3 42C25 42 21 7 32 7S39 42 61 42 M32 7V45 M20 33V45 M44 33V45",
  statistics:"M5 46H60 M11 40V27H18V40Z M27 40V21H34V40Z M43 40V12H50V40Z M8 22 30 13 49 5",
  information:"M7 26 24 12 43 5 M24 12 43 19 M7 26 24 40 43 33 M24 40 43 47 M43 19 57 13 M43 19 57 25",
  optimization:"M4 8C15 18 11 46 35 46S54 17 61 7 M6 5 55 16 17 26 48 35 29 43 37 46",
  numerics:"M6 44H16V39H26V30H36V19H46V9H58 M6 48C27 48 37 5 58 5",
  rl:"M17 14A6 6 0 1 1 5 14A6 6 0 0 1 17 14 M57 14A6 6 0 1 1 45 14A6 6 0 0 1 57 14 M37 43A6 6 0 1 1 25 43A6 6 0 0 1 37 43 M17 14H45 M39 10 45 14 39 18 M48 19 35 38 35 31 M27 38 14 19 21 22"
};
function surface(){
  const rows=[];
  for(let i=-13;i<=13;i++){
    const points=[];
    for(let j=-26;j<=26;j++){
      const u=i/13,v=j/26;
      const z=95*Math.exp(-3*(v*v+u*u))-24*Math.cos(3*(u+v));
      points.push(`${(300+132*(v-u)).toFixed(1)},${(142+50*(v+u)-z).toFixed(1)}`);
    }
    rows.push(`<polyline points="${points.join(" ")}"/>`);
  }
  return `<svg class="surface" aria-hidden="true" viewBox="0 0 600 300" fill="none" stroke-width="1.1"><g stroke="#76ccae">${rows.join("")}</g><g stroke="#a2cbc0" opacity=".46" transform="translate(600) scale(-1 1)">${rows.join("")}</g></svg>`;
}
function catalog(){
  document.title="Математика для ML · 8 курсов";
  const weeks=courses.reduce((n,c)=>n+c.weeks.length,0);
  const count=courses.reduce((n,c)=>n+completed(c),0);
  const current=courses.find(c=>completed(c)<c.weeks.length*6);
  app.innerHTML=`<header><div class="banner">${surface()}<div><div class="eyebrow">Программа самостоятельного обучения</div>
    <h1>Математика для ML</h1><div class="sub">${courses.length} курсов · ${nWeeks(weeks)} · 8 часов в неделю</div></div></div></header>
    <main class="catalog"><div class="intro"><h2>План обучения</h2>
    <div class="overall"><div><span>${count} из ${nDays(weeks*6)}</span><span>${Math.round(100*count/(weeks*6))}%</span></div>
    <progress aria-label="Общий прогресс" value="${count}" max="${weeks*6}"></progress></div>
    ${current?`<a id="resume" href="${href(current,resume(current))}">${count?"Продолжить":"Начать учиться"}</a>`:"<b>Все курсы пройдены</b>"}</div>
    <details class="study-order">
      <summary>Как сочетать курсы</summary>
      <p><strong>Линейная алгебра и матанализ.</strong> После 7-й недели линала пройди <a href="#calculus/w1">первые 4 недели матанализа</a>. Вернись к <a href="#w8">8-й неделе линала</a>, закончи курс и продолжи <a href="#calculus/w5">матанализ с 5-й недели</a>.</p>
      <p><strong>Параллельно.</strong> Вместе с линалом можно начать теорию вероятностей. После неё совмещай статистику с теорией информации, а позже — оптимизацию с численными методами. Обучение с подкреплением оставь напоследок.</p>
      <p>Если есть 8 часов в неделю, попробуй выделить 6 на основной курс и 2 на второй. Даты в календаре при этом останутся прежними.</p>
    </details>
    <div class="grid">${courses.map((c,i)=>{
      const n=c.weeks.length,t=completed(c);
      return `<a class="course" href="#${c.id}">
        <svg class="glyph" aria-hidden="true" viewBox="0 0 64 54" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[c.id]}"/></svg>
        <div class="eyebrow">Курс ${number(i+1)} · ${nWeeks(n)}</div><h3>${text(c.title)}</h3>
        <p>${text(c.summary)}</p><div class="course-count"><progress aria-label="${text(c.title)}" value="${t}" max="${n*6}"></progress>
        <span>${t} из ${nDays(n*6)}</span></div></a>`;
    }).join("")}</div><footer id="save"></footer></main>`;
}
function refs(c,keys){
  if(!keys) return "";
  return `<div class="refs">${keys.trim().split(/\s+/).map(k=>{
    const [label,url]=c.sources[k];
    return `<a target="_blank" rel="noopener noreferrer" href="${text(url)}">${text(label)} ↗</a>`;
  }).join("")}</div>`;
}
function week(c,i,active){
  const [title,goal,tasks]=c.weeks[i];
  const monday=c.start+7*i*oneDay;
  const matrix=c.id==="algebra"&&i===0?'<p class="matrix"><span>Матрица недели</span><i>A =</i><span role="math" aria-label="Матрица из трёх строк. Один ноль один. Ноль один один. Один один два.">1 0 1<br>0 1 1<br>1 1 2</span></p>':"";
  return `<section ${active?"":"hidden"}><div class="eyebrow">Неделя ${number(i+1)} · ${range(monday,monday+6*oneDay)}</div>
    <h2>${text(title)}</h2><p class="lead">${text(goal)}</p>${matrix}
    ${days.map((day,d)=>{
      const date=new Date(monday+d*oneDay);
      const stamp=`<div class="dat"><b>${day}</b><time datetime="${date.toISOString().slice(0,10)}">${shortDate.format(date)}</time></div>`;
      if(!minutes[d])return `<article class="rest">${stamp}<div>Выходной</div></article>`;
      const [heading,task,answer,links]=tasks[d>2?d-1:d], id=dayId(i,d);
      return `<article>${stamp}<div class="task"><h3>${text(heading)}</h3><p>${text(task)}</p>${refs(c,links)}
        <details><summary>Самопроверка</summary><p>${text(answer)}</p></details></div>
        <label title="Занятие пройдено"><input id="${id}" type="checkbox" aria-label="Готово · ${text(heading)}" ${c.state[id]===true?"checked":""}>
        <span>${minutes[d]} мин</span></label></article>`;
    }).join("")}</section>`;
}
function course(c,selected){
  const i=selected>=0 && selected<c.weeks.length?selected:resume(c);
  const n=c.weeks.length,idx=courses.indexOf(c),next=courses[idx+1];
  document.title=c.title+" · "+c.weeks[i][0];
  app.innerHTML=`<header><div class="top">
    <div><a class="all" href="#courses">Все курсы</a><div class="eyebrow">Курс ${number(idx+1)} · ${nWeeks(n)} · ${8*n} ч</div>
    <h1>${text(c.title)}</h1><div class="sub">${text(c.summary)}</div></div>
    <div><div class="counter" aria-live="polite"></div><progress aria-label="Пройдено занятий" max="${n*6}"></progress><div id="save"></div></div>
    </div></header><div class="wrap"><aside>
    <label for="start">Старт курса в понедельник</label><input min="1970-01-05" step="7" id="start" type="date" value="${new Date(c.start).toISOString().slice(0,10)}">
    <p class="dates-note">${range(c.start,c.start+(n*7-1)*oneDay)}</p>
    <nav aria-label="Выбор недели" style="--weeks:${n}">${c.weeks.map(([name],j)=>`<a href="${href(c,j)}" ${i===j?'aria-current="page"':""} aria-label="Неделя ${j+1}. ${text(name)}"><b>${number(j+1)}</b><span>${text(name)}</span><small>${done(c,j)}/6</small></a>`).join("")}</nav>
    <details><summary>Как заниматься</summary>
    <p>Выбери неделю по номеру. Отмечай пройденные дни галочкой. Ссылка из оглавления откроет первую незавершённую неделю курса.</p>
    <p>По умолчанию курсы идут подряд. Перенос старта сдвигает последующие курсы до ближайшей даты, которую ты задал вручную. Отметки сохраняются.</p>
    <p>В день лекции отведи около 50 минут на видео или текст, 30 на задачу и 10 на объяснение по памяти. Сначала посчитай на бумаге, затем проверь в коде. Открывай самопроверку после попытки.</p>
    </details></aside>
    <main>${c.weeks.map((_,j)=>week(c,j,i===j)).join("")}
    <div class="foot">${i?`<a href="${href(c,i-1)}">Предыдущая неделя</a>`:'<a href="#courses">Все курсы</a>'}
    ${i+1<n?`<a id="next" href="${href(c,i+1)}">Следующая неделя</a>`:next?`<a id="next" href="#${next.id}">${text(next.title)}</a>`:'<a href="#courses">К плану обучения</a>'}</div>
    <div class="sources">Лекции и материалы открываются на сайтах авторов. Для перехода по ссылкам нужен интернет.${refs(c,c.resources)}</div>
    </main></div>`;
  const start=document.getElementById("start");
  start.onchange=()=>{
    if(!start.validity.valid || !start.value){start.value=start.defaultValue;return}
    c.state.start=start.value;
    save(c);
    schedule();
    course(c,i);
    showStorage();
  };
  function update(){
    const t=completed(c);
    document.querySelector(".counter").textContent=`${t} из ${nDays(n*6)}`;
    document.querySelector("progress").value=t;
    document.querySelector("nav [aria-current] small").textContent=done(c,i)+"/6";
  }
  document.querySelector("main").onchange=e=>{
    const box=e.target;
    if(box.type!=="checkbox")return;
    c.state[box.id]=box.checked;
    save(c);
    update();
  };
  update();
}
function show(){
  const path=location.hash.slice(1);
  const [,id,num]=path.match(/^(?:([a-z]+)\/)?w(\d+)$/)||[];
  const c=courses.find(item=>item.id===(id||(num?"algebra":path)));
  schedule();
  if(c)course(c,Number(num)-1);
  else catalog();
  showStorage();
  window.scrollTo(0,0);
}
if(courses.length===8){
  show();
  addEventListener("hashchange",show);
}else{
  app.innerHTML='<main class="catalog"><h2>Не все курсы загрузились</h2><p>Проверь соединение и обнови страницу. Отметки сохраняются в браузере.</p></main>';
}
