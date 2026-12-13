import { courses } from "./semester2.mjs";

const firstYear = "https://www.nitt.edu/home/academics/curriculum/Curriculum%20Framework_2024_I%20Year%20%28B.Tech.%29.pdf";
const ice = "https://www.nitt.edu/home/academics/curriculum/B.Tech._ICE_%282024-2028%29_Curriculum.pdf";
const senate = "https://www.nitt.edu/home/righttoinfoact/senate68.pdf#page=7";
const symbols = {
  book:'<path d="M12 6c-3-2-6-2-10-2v14c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2v14"/>',
  maths:'<path d="M19 7V4H5l8 8-8 8h14v-3"/>',
  flask:'<path d="M9 3h6m-5 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8"/>',
  chip:'<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M9 9h6v6H9z"/>',
  ruler:'<path d="M3 21V3l18 18H3Zm5-5h3l-3-3v3ZM3 10h2m-2 4h2m-2 4h2"/>',
  test:'<path d="M12 3l9 9M14 5 4 15a3.54 3.54 0 0 0 5 5L19 10M8 11h10"/>',
  people:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M16 4a4 4 0 0 1 0 8m2 3c3 1 4 3 4 6"/>',
  bolt:'<path d="M14 2 4 14h7l-1 8 10-12h-7z"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  link:'<path d="m10 13 4-4m-6 1-2 2a5 5 0 1 0 7 7l2-2M9 7l2-2a5 5 0 1 1 7 7l-2 2"/>',
  print:'<path d="M6 9V3h12v6M6 17H3V9h18v8h-3m-12-3h12v7H6zM17 11h1"/>',
  pdf:'<path d="M6 3h8l5 5v13H5V3h1M14 3v6h5M9 13h6m-6 4h4"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  down:'<path d="m6 9 6 6 6-6"/>'
};
const icon = key => `<svg class="sy-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${symbols[key]}</svg>`;
const esc = value => String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const external = (url,text) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${icon("pdf")}${esc(text)}</a>`;
const parcel = (c,section="") => "#"+c.code+(section?"/"+section:"");
const isCore = c=>c.code==="ICPC11";
const count = courses.reduce((sum,c)=>sum+c.credits,0);
const type = c=>isCore(c)?"PC":"GIR";
const topicTitle = c=>c.lab?"Experiments":c.credits?"Topics":"Requirement";
const tabs = c=>[[ "",topicTitle(c)],["details","Course details"],...(c.references?[["books","References"]]:[])];
const keyFor = (c,i)=>(c.lab?"experiment-":"topic-")+(i+1);
const grade = c=>c.credits?"Continuous assessment and end assessment":"Pass (P) or fail (F)";
const source = c=>external((isCore(c)?ice:firstYear)+"#page="+c.pages[0],(isCore(c)?"ICE curriculum":"First-year framework")+" · PDF "+(c.pages.length>1?"pp. ":"p. ")+c.pages.join("–"));
const norm = s=>String(s).normalize("NFKD").replace(/[\u0300-\u036f’']/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();

export function findCourses(q) {
  const words=norm(q).split(" ").filter(Boolean);
  if(!words.length) return [];
  const matches=s=>{
    const text=norm(s);
    return words.every(w=>w.length===2 ? text.split(" ").some(t=>t===w || t.startsWith(w) && /[0-9]/.test(t)) : text.includes(w));
  };
  const results=[];
  for(const c of courses){
    const base=[c.code,c.name,c.short,c.kind,c.aliases].join(" ");
    const hits=[];
    if(matches(base)) {
      const lab=c.groups && words.some(w=>w==="lab" || w==="laboratory");
      hits.push([lab?"topic-5":"",lab?"English laboratory":c.name,c.kind+" · "+c.credits+" credits"]);
    }
    else {
      c.topics.forEach(([title,...content],i)=>{
        const context = c.groups ? (i<4?"Theory":"Laboratory") : "";
        const label = (c.lab?"Experiment "+(i+1)+" · ":"")+title;
        if (matches([base,context,label,...content].join(" "))) {
          const relevant=content.find(line=>matches(base+" "+line)) || content.find(line=>words.some(w=>norm(line).includes(w))) || content[0];
          hits.push([keyFor(c,i),label,relevant]);
        }
      });
      const details=[grade(c), c.note, c.mapping, ...(c.objectives||[]), ...(c.outcomes||[])].filter(Boolean);
      const detail=details.find(v=>matches(base+" "+v));
      if(detail && !hits.length) hits.push(["details","Course details",detail]);
      c.references?.forEach((ref,i)=>{if(matches(base+" "+ref))hits.push(["books","Reference "+(i+1),ref]);});
    }
    if(hits.length)results.push({c,hits});
  }
  return results;
}

function highlight(text,q){
  const words=q.match(/[\p{L}\d]+/gu)?.filter(w=>w.length>1)||[];
  if(!words.length)return esc(text);
  return text.split(new RegExp("("+words.join("|")+")","ig")).map((s,i)=>i%2?"<mark>"+esc(s)+"</mark>":esc(s)).join("");
}
function searchView(q) {
  const matches=findCourses(q);
  const total=matches.reduce((sum,m)=>sum+m.hits.length,0);
  return `<div class="sy-results">
    <div class="sy-line"><h2 role="status">${total} result${total===1?"":"s"}</h2><button type="button" data-clear>Clear search</button></div>
    ${matches.map(({c,hits})=>`<section><h3>${esc(c.short)} · ${c.code}</h3>
      ${hits.map(([part,title,description])=>`<a class="sy-hit" href="${parcel(c,part)}"><strong>${highlight(title,q)}</strong><span>${highlight(description,q)}</span></a>`).join("")}</section>`).join("") ||
    '<p class="hub-empty">Try a course code like MAIR21, a topic like Laplace or an author’s name.</p>'}
  </div>`;
}
function topicView(c) {
  const rows = c.topics.map(([title,...content],i)=>{
    const key=keyFor(c,i);
    const group=c.groups?.[i];
    return `${group?`<h4 class="sy-sub">${group}</h4>`:""}
      <details data-key="${key}">
        <summary><span class="sy-number">${String(i+1).padStart(2,"0")}</span><span>${esc(title)}</span>${icon("down")}</summary>
        <div class="sy-body">${content.length===1?`<p>${esc(content[0])}</p>`:`<ul>${content.map(line=>`<li>${esc(line)}</li>`).join("")}</ul>`}
        <button type="button" data-copy="${key}" aria-label="Copy link to ${esc(title)}">${icon("link")}Copy ${c.lab?"experiment":"topic"} link</button></div>
      </details>`;
  }).join("");
  return `<div class="sy-topics">
    <div class="sy-line"><h3>${c.lab?"12 experiments":c.credits?"Course content":"Activity requirement"}</h3>
      <button type="button" data-expand>Expand all</button></div>
    ${!c.credits?`<p class="sy-note">${esc(c.note)}</p>`:""}
    ${rows}
  </div>`;
}
function items(title,lines,prefix="") {
  if(!lines?.length)return "";
  return `<h3>${title}</h3><ol class="sy-items">${lines.map((text,i)=>`<li><span>${prefix}${i+1}</span><div>${esc(text)}</div></li>`).join("")}</ol>`;
}
function detailView(c) {
  const values=[
    ["Category",isCore(c)?"Programme Core I (PC)":"General Institute Requirements (GIR)"],
    ["Format",c.kind],["Credits",c.credits],["Prerequisites",c.credits?"None listed":"None listed in the framework"],
    ...(c.hours?[["Contact hours",c.hours]]:[]),["Assessment",grade(c)]
  ];
  return `<div class="sy-facts"><h3>Course details</h3>
    <dl>${values.map(([key,value])=>`<div><dt>${key}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>
    ${c.note?`<p class="sy-note">${esc(c.note)}</p>`:""}
    ${items("Learning objectives",c.objectives,"CLO") }${items("Course outcomes",c.outcomes,"CO")}
    ${c.mapping?`<h3>Programme outcome mapping</h3><p>${esc(c.mapping)}</p>`:""}
  </div>`;
}
function resourceLinks(c,folder) {
  return c.folders.map(id=>{
    const name=c.folders.length>1?(id==="english"?"Theory ":"Lab "):"";
    return ["notes","papers"].map(page=>`<a href="${esc(folder(page,id))}">${name}${page==="notes"?(name?"notes":"Notes"):(name?"question papers":"Question papers")}</a>`).join("");
  }).join("");
}
function courseView(c,section,folder) {
  const active=["details","books"].includes(section)?section:"";
  return `<article class="sy-course">
    <div class="sy-info">
      <div class="sy-line">
        <span class="sy-code">${c.code} <span>·</span> ${type(c)}</span>
        <div class="sy-actions"><button type="button" data-copy="${active}">${icon("link")}Copy link</button>
        <button type="button" data-print aria-label="Print full course" title="Print full course">${icon("print")}</button></div>
      </div>
      <h2 tabindex="-1">${esc(c.name)}</h2>
      <p class="sy-meta">${c.credits} credits <span>·</span> ${c.kind}${c.hours?` <span>·</span> ${c.hours} contact hours`:""}</p>
    </div>
    <nav class="sy-tabs" aria-label="Course sections">${tabs(c).map(([key,label])=>`<a href="${parcel(c,key)}" ${active===key?'aria-current="page"':""}>${label}</a>`).join("")}</nav>
    <div class="sy-panel" data-panel="" ${active?"hidden":""}>${topicView(c)}</div>
    <div class="sy-panel" data-panel="details" ${active==="details"?"":"hidden"}>${detailView(c)}</div>
    ${c.references?`<div class="sy-panel" data-panel="books" ${active==="books"?"":"hidden"}>${items("References",c.references)}</div>`:""}
    <div class="sy-sources">${c.folders.length?`<h3>Class resources</h3><div>${resourceLinks(c,folder)}</div>`:""}
      <h3>Official sources</h3><div>${source(c)}${!c.credits?external(senate,"Senate resolution · PDF p. 7"):""}</div>
    </div>
  </article>`;
}
export function renderSyllabus(root,folder) {
  root.innerHTML=`<section class="sy">
    <header class="sy-head"><div><p class="register-term">ICE-A &nbsp; / &nbsp; Semester 2</p>
      <h1>Syllabus</h1></div>
      <div class="sy-tools">
        <div class="sy-search">${icon("search")}<input aria-label="Search all courses" type="search" placeholder="Search courses, topics or books" maxlength="96" autocomplete="off"><button type="button" data-clear aria-label="Clear search" hidden>${icon("close")}</button></div>
        <div class="sy-overview"><span>${courses.length} courses · ${count} credits</span>${external(firstYear+"#page=5","Semester plan")}</div>
      </div>
    </header>
    <div class="sy-grid">
      <aside><nav aria-label="Syllabus courses">${courses.map(c=>`<a href="${parcel(c)}">${icon(c.icon)}<span><strong>${esc(c.short)}</strong><small>${c.code} · ${c.credits} credits</small></span></a>`).join("")}</nav>
        <select aria-label="Choose a course">${courses.map(c=>`<option value="${c.code}">${c.short} · ${c.code}</option>`).join("")}</select>
      </aside>
      <div class="sy-reading"></div>
    </div>
    <div class="sy-foot"><p>NIT Tiruchirappalli · 2024–25 first-year framework · IC January session</p><p>Topic headings group the syllabus for browsing. Follow your instructor’s unit divisions for exams.</p></div>
    <div class="sy-status" role="status"></div>
  </section>`;
  const get = selector=>root.querySelector(selector);
  const main=get(".sy-reading"), input=get(".sy-search input"), chooser=get("aside select"), status=get(".sy-status");
  let active, timer;
  function syncExpand(){
    const b=get("[data-expand]");
    if(b)b.textContent=main.querySelector("details:not([open])")?"Expand all":"Collapse all";
  }
  function draw(move=false) {
    const [code,key]=location.hash.slice(1).split("/");
    active=courses.find(c=>c.code===code?.toUpperCase())||courses[0];
    const index=active.topics.findIndex((t,i)=>keyFor(active,i)===key);
    const section=tabs(active).some(([k])=>k===key)?key:"";
    const query=input.value.trim();
    get(".sy-search [data-clear]").hidden=!input.value;
    chooser.value=active.code;
    for(const a of root.querySelectorAll("aside a")){
      if(!query && a.hash===parcel(active))a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    }
    get(".sy-grid").classList.toggle("sy-query",!!query);
    document.title=(query?"Search":active.short)+" · Syllabus · ICE-A Class Hub";
    if(query){main.innerHTML=searchView(query);return;}
    main.innerHTML=courseView(active,section,folder);
    const opened=main.querySelectorAll("details");
    for(const [i,row] of opened.entries()){
      row.open=!active.credits || (index<0?i===0:i===index);
    }
    syncExpand();
    const focus=index>=0?opened[index].querySelector("summary"):main.querySelector("h2");
    if(move)focus.focus({preventScroll:true});
    const target=index>=0?opened[index]:get(".sy-grid");
    if (index>=0 || (move && target.getBoundingClientRect().top<0)) target.scrollIntoView({block:"start"});
  }
  function navigate(hash) {
    input.value="";
    if(location.hash!==hash) history.pushState(null,"",hash);
    draw(true);
  }
  function clear() {
    input.value="";
    draw();
    input.focus();
  }
  input.addEventListener("input",()=>draw());
  input.addEventListener("keydown",e=>{
    if(e.key==="Escape"){e.preventDefault();clear();}
    if(e.key==="Enter" && get(".sy-hit")){e.preventDefault();navigate(get(".sy-hit").hash);}
  });
  chooser.onchange=()=>navigate("#"+chooser.value);
  window.addEventListener("hashchange",()=>{input.value="";draw(true);});
  main.addEventListener("toggle",syncExpand,true);
  root.addEventListener("click",async e=>{
    const link=e.target.closest('a[href^="#"]');
    if(link && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey){e.preventDefault();navigate(link.hash);return;}
    const button=e.target.closest("button");
    if(!button)return;
    if(button.hasAttribute("data-clear"))clear();
    if(button.hasAttribute("data-expand")){
      const open=!!main.querySelector("details:not([open])");
      main.querySelectorAll("details").forEach(d=>d.open=open);
      syncExpand();
    }
    if(button.hasAttribute("data-print"))window.print();
    if(button.hasAttribute("data-copy")){
      const url=new URL(location.href);
      url.hash=parcel(active,button.dataset.copy);
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(url.href);
        status.textContent="Link copied";
        timer=setTimeout(()=>status.textContent="",2200);
      }catch{
        window.prompt("Copy this syllabus link",url.href);
      }
    }
  });
  let collapsed=[];
  window.addEventListener("beforeprint",()=>{
    collapsed=[...main.querySelectorAll("details:not([open])")];
    collapsed.forEach(row=>row.open=true);
  });
  window.addEventListener("afterprint",()=>collapsed.forEach(row=>row.open=false));
  draw();
}
