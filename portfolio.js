const el = id => document.getElementById(id);
const base = "assets/showcase/";
const verifiedLive = new Set(["CycloVision-AI","glaucoma-rag-agent","Tennis_officiating","vynce"]);
const belt = el("belt");
const track = el("beltTrack");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let paused = reduced.matches, hover = false, focus = false, modal = false, dragging = false;
let width = 0, position = 0, lastWritten = 0, lastTime = 0, dragStart = 0, dragScroll = 0, moved = false;
let returnToArchive = false;
const featured = portfolioProjects.filter(p => p.media);
const mediaPath = p => base + p.media + (p.media === "cyclovision" ? ".webp" : ".jpg");
const make = (tag, cls, text) => {
  const n = document.createElement(tag);
  if(cls) n.className = cls;
  if(text !== undefined) n.textContent = text;
  return n;
};
const videos = [];
function makeExhibit(p, duplicate) {
  const card = make("button","exhibit");
  card.type = "button";
  if(duplicate) card.tabIndex = -1;
  const frame = make("span","exhibit-media");
  const visual = make(p.video ? "video" : "img");
  if(p.video) {
    visual.muted = true; visual.defaultMuted = true; visual.loop = true; visual.playsInline = true;
    visual.autoplay = true; visual.preload = "none"; visual.poster = mediaPath(p);
    visual.dataset.src = base + p.media + ".mp4";
    videos.push(visual);
  } else { visual.src = mediaPath(p); visual.alt = ""; }
  frame.append(visual,make("span","exhibit-open","↗"));
  const body = make("span","exhibit-body");
  body.append(make("span","exhibit-category",p.category),make("strong","exhibit-name",p.name),
    make("span","exhibit-intro",p.intro),make("span","exhibit-stack",p.stack.slice(0,4).join(" · ")));
  card.append(frame,body);
  card.addEventListener("click",() => { if(!moved) openProject(p); });
  card.addEventListener("pointermove",e => {
    if(e.pointerType !== "mouse" || dragging || reduced.matches) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--rx", ((.5-(e.clientY-r.top)/r.height)*5) + "deg");
    card.style.setProperty("--ry", (((e.clientX-r.left)/r.width-.5)*5) + "deg");
  });
  card.addEventListener("pointerleave",() => { card.style.removeProperty("--rx"); card.style.removeProperty("--ry"); });
  return card;
}
for(let group=0;group<3;group++) {
  const g = make("div","belt-group");
  if(group!==1) g.setAttribute("aria-hidden","true");
  featured.forEach(p=>g.append(makeExhibit(p,group!==1)));
  track.append(g);
}
function measure() {
  width = track.children[1].getBoundingClientRect().width;
  if(!width) return;
  position = width + (position ? position % width : 0);
  belt.scrollLeft = position; lastWritten = belt.scrollLeft;
}
function normalize(x) { return width ? width + ((x-width)%width+width)%width : x; }
function writePosition(x) {
  position = normalize(x);
  belt.scrollLeft = position;
  lastWritten = belt.scrollLeft;
}
new ResizeObserver(measure).observe(track);
measure();
belt.addEventListener("scroll",() => {
  if(Math.abs(belt.scrollLeft-lastWritten)>1) {
    position = normalize(belt.scrollLeft);
    if(Math.abs(position-belt.scrollLeft)>2 && !dragging) writePosition(position);
    else lastWritten = belt.scrollLeft;
  }
},{passive:true});
const visible = new Set();
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => { if(e.isIntersecting) visible.add(e.target); else visible.delete(e.target); });
  syncVideos();
},{rootMargin:"0px",threshold:0.15});
function syncVideos() {
  videos.forEach(v => {
    if(visible.has(v) && !paused && !modal && !document.hidden) {
      if(!v.src) v.src = v.dataset.src;
      if(v.paused) v.play().catch(()=>{});
    } else if(!v.paused) v.pause();
  });
}
videos.forEach(v=>observer.observe(v));
function animate(t) {
  const dt = lastTime ? Math.min(t-lastTime,50) : 0;
  lastTime = t;
  if(width && !paused && !hover && !focus && !modal && !dragging && !document.hidden)
    writePosition(position + dt*.028);
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
function updateMotion() {
  el("motionToggle").textContent = paused ? "▶ Resume motion" : "Ⅱ Pause motion";
  el("motionToggle").setAttribute("aria-pressed",String(paused));
}
updateMotion();
el("motionToggle").addEventListener("click",() => { paused=!paused; updateMotion(); syncVideos(); });
reduced.addEventListener("change",() => { paused=reduced.matches; updateMotion(); syncVideos(); });
document.addEventListener("visibilitychange",syncVideos);
belt.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse") hover=true;});
belt.addEventListener("pointerleave",()=>{hover=false;});
belt.addEventListener("focusin",()=>{focus=true;});
belt.addEventListener("focusout",e=>{if(!belt.contains(e.relatedTarget)) focus=false;});
belt.addEventListener("keydown",e=>{
  if(e.key==="ArrowLeft" || e.key==="ArrowRight") {
    e.preventDefault(); writePosition(position+(e.key==="ArrowRight"?1:-1)*260);
  }
});
belt.addEventListener("pointerdown",e=>{
  moved=false;
  if(e.pointerType==="mouse" && e.target.closest('[aria-hidden="true"]')) e.preventDefault();
  if(e.pointerType!=="mouse" || e.button!==0) return;
  dragging=true; dragStart=e.clientX; dragScroll=belt.scrollLeft;
});
window.addEventListener("pointermove",e=>{
  if(!dragging) return;
  if(Math.abs(e.clientX-dragStart)>5) { moved=true; belt.classList.add("dragging"); }
  if(moved) writePosition(dragScroll-(e.clientX-dragStart));
});
window.addEventListener("pointerup",()=>{dragging=false;belt.classList.remove("dragging");setTimeout(()=>{moved=false;},0);});
window.addEventListener("pointercancel",()=>{dragging=false;moved=false;belt.classList.remove("dragging");});
function openDialog(d) { modal=true; syncVideos(); d.showModal(); }
document.querySelectorAll("dialog").forEach(d=>{
  d.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>d.close()));
  d.addEventListener("close",()=>{modal=!!document.querySelector("dialog[open]");syncVideos();});
  d.addEventListener("click",e=>{
    if(e.target!==d) return;
    const r=d.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) d.close();
  });
});
el("openMenu").addEventListener("click",()=>openDialog(el("menuDialog")));
el("menuDialog").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>el("menuDialog").close()));
window.addEventListener("scroll",()=>document.querySelector(".topbar").classList.toggle("scrolled",scrollY>80),{passive:true});
if(matchMedia("(prefers-reduced-motion: no-preference) and (pointer: fine)").matches) {
  const art=document.querySelector(".hero-art");
  el("home").addEventListener("pointermove",e=>{
    const r=el("home").getBoundingClientRect();
    art.style.setProperty("--art-x",((e.clientX-r.left)/r.width*2-1)*9+"px");
    art.style.setProperty("--art-y",((e.clientY-r.top)/r.height*2-1)*7+"px");
  });
  el("home").addEventListener("pointerleave",()=>{
    art.style.removeProperty("--art-x");art.style.removeProperty("--art-y");
  });
}
let turtleTimer;
el("turtle").addEventListener("click",()=>{
  el("turtle").classList.add("greet"); clearTimeout(turtleTimer);
  turtleTimer=setTimeout(()=>el("turtle").classList.remove("greet"),1800);
});
function link(label,url) {
  const a=make("a","",label); a.href=url; a.target="_blank"; a.rel="noopener noreferrer"; return a;
}
function openProject(p,fromArchive=false) {
  returnToArchive=fromArchive;
  if(fromArchive) el("archiveDialog").close();
  const box=el("projectDetail"); box.replaceChildren();
  if(p.media || p.image) {
    let media;
    if(p.video) {
      media=make("video","detail-media"); media.controls=true; media.playsInline=true;
      media.muted=true; media.poster=mediaPath(p); media.src=base+p.media+".mp4";
    } else {
      media=make("img","detail-media"); media.src=p.image||mediaPath(p); media.alt=p.name+" project preview";
    }
    box.append(media);
  }
  box.append(make("h2","detail-title",p.name),make("p","detail-intro",p.intro));
  const sections=make("div","detail-sections");
  [["Problem",p.problem],["Technical approach",p.approach],["Technology stack",p.stack.join(" · ")]].forEach(([title,body])=>{
    const s=make("section"); s.append(make("h3","",title),make("p","",body)); sections.append(s);
  });
  const features=make("section"); features.append(make("h3","","Features"));
  const ul=make("ul"); p.features.forEach(f=>ul.append(make("li","",f))); features.append(ul); sections.append(features);
  if(reportedResults[p.repo]) {
    const result=make("section");result.append(make("h3","","Reported results"),make("p","",reportedResults[p.repo]));sections.append(result);
  }
  box.append(sections);
  const actions=make("div","detail-actions");
  actions.append(link("GitHub repository ↗","https://github.com/pdpalak17/"+p.repo));
  if(verifiedLive.has(p.repo) && p.live) actions.append(link("Visit live website ↗",p.live));
  box.append(actions);
  openDialog(el("projectDialog"));
  el("projectDialog").scrollTop=0;
}
el("projectDialog").addEventListener("close",()=>{
  el("projectDetail").querySelectorAll("video").forEach(v=>{v.pause();v.removeAttribute("src");v.load();});
  el("projectDetail").replaceChildren();
  if(returnToArchive) {returnToArchive=false;openDialog(el("archiveDialog"));}
});
function renderArchive() {
  const query=el("archiveSearch").value.toLowerCase().trim();
  const results=el("archiveResults"); results.replaceChildren();
  const matches=portfolioProjects.filter(p=>[p.name,p.category,...p.stack].join(" ").toLowerCase().includes(query));
  if(!matches.length) results.append(make("p","","No matching projects."));
  matches.forEach(p=>{
    const b=make("button","archive-item"); b.append(make("strong","",p.name),make("small","",p.category));
    b.addEventListener("click",()=>openProject(p,true)); results.append(b);
  });
}
el("openArchive").addEventListener("click",()=>{el("archiveSearch").value="";renderArchive();openDialog(el("archiveDialog"));});
el("archiveSearch").addEventListener("input",renderArchive);
function openDocument(c) {
  el("documentTitle").textContent=c[0];
  const box=el("documentView"); box.replaceChildren();
  const url="assets/certificates/"+c[2];
  if(c[2].endsWith(".pdf")) {
    const frame=make("iframe");
    frame.src=c[2].startsWith("github-")?"assets/certificate-previews/"+c[2]:url;
    frame.title=c[0];box.append(frame);
  }
  else {const img=make("img");img.src=url;img.alt=c[0];box.append(img);}
  const details=credentialDetails[c[2]];
  if(details) {
    const meta=make("p","document-meta",[details.date,details.id ? "Credential ID: "+details.id : ""].filter(Boolean).join(" · "));
    if(meta.textContent) box.append(meta);
    if(details.url) box.append(link("Issuer credential ↗",details.url));
  }
  const a=link("Open original document ↗",url); box.append(a);
  openDialog(el("documentDialog"));
}
el("documentDialog").addEventListener("close",()=>el("documentView").replaceChildren());
el("openCertificates").addEventListener("click",()=>{
  const grid=el("certificateGrid");
  if(!grid.children.length) certificates.forEach(c=>{
    const b=make("button","certificate-item");
    const img=make("img");img.alt="";img.loading="lazy";
    img.src=c[2].endsWith(".pdf")?"assets/certificate-previews/"+c[2].replace(/\.pdf$/,".png"):"assets/certificates/"+c[2];
    b.append(img,make("strong","",c[0]),make("small","",c[1]));
    if(credentialDetails[c[2]]?.date) b.append(make("small","",credentialDetails[c[2]].date));
    b.append(make("small","","View certificate ↗"));
    b.addEventListener("click",()=>openDocument(c));grid.append(b);
  });
  openDialog(el("certificateDialog"));
});
