"use strict";
const $=s=>document.querySelector(s);
const create=(tag,cls,content)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(content!==undefined)e.textContent=content;return e};
const menu=$(".menu-toggle"),nav=$("#navigation");
menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open))});
nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false")}));
const dialog=$("#video-dialog"),player=$("#video-player");
let previousFocus;
function videoInfo(raw){
  try{
    const url=new URL(raw);if(url.protocol!=="https:")return null;
    const host=url.hostname.replace(/^www\./,"");
    if(host==="youtube.com"||host==="youtu.be"){
      const id=host==="youtu.be"?url.pathname.split("/")[1]:url.searchParams.get("v")||url.pathname.match(/^\/(?:shorts|embed)\/([^/]+)/)?.[1];
      if(!/^[a-zA-Z0-9_-]{11}$/.test(id||""))return null;
      return {embed:"https://www.youtube-nocookie.com/embed/"+id+"?autoplay=1",external:"https://www.youtube.com/watch?v="+id};
    }
    if(host==="vimeo.com"||host==="player.vimeo.com"){
      const m=url.pathname.match(/(?:^|\/)(\d+)(?:\/([a-zA-Z0-9]+))?\/?$/);
      if(!m)return null;const token=url.searchParams.get("h")||m[2];
      return {embed:"https://player.vimeo.com/video/"+m[1]+"?autoplay=1"+(token?"&h="+encodeURIComponent(token):""),external:url.href};
    }
  }catch{}return null;
}
function openVideo(project,info){
  previousFocus=document.activeElement;
  $("#video-title").textContent=project.title;$("#video-description").textContent=project.description;
  $("#video-external").href=info.external;
  const iframe=create("iframe");iframe.src=info.embed;iframe.title=project.title;iframe.allow="autoplay; fullscreen; picture-in-picture";iframe.allowFullscreen=true;iframe.referrerPolicy="strict-origin-when-cross-origin";player.replaceChildren(iframe);
  dialog.showModal();
}
$("#close-video").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
dialog.addEventListener("close",()=>{player.replaceChildren();if(previousFocus?.isConnected)previousFocus.focus()});
const items=portfolio.projects;
const filters=["Tous",...new Set(items.map(p=>p.category))];let current="Tous";
function draw(){
  const target=$("#projects");target.replaceChildren();const visible=items.filter(p=>current==="Tous"||p.category===current);
  $("#result-count").textContent=visible.length+" réalisations affichées";
  visible.forEach(p=>{
    const article=create("article","project");
    const info=videoInfo(p.video);
    const thumb=create(info?"button":"div","thumbnail");
    if(info){thumb.type="button";thumb.setAttribute("aria-label","Voir la vidéo : "+p.title);thumb.addEventListener("click",()=>openVideo(p,info))}
    const placeholder=create("div","placeholder");
    placeholder.append(create("strong","",p.title),create("small","","Miniature à ajouter"));
    thumb.append(placeholder);
    if(p.image){const img=create("img");img.src=p.image;img.alt="Extrait de "+p.title;img.loading="lazy";img.addEventListener("load",()=>placeholder.remove());img.addEventListener("error",()=>img.remove());thumb.append(img)}
    const selectionFrame=create("span","selection-frame");selectionFrame.setAttribute("aria-hidden","true");
    ["top","right","bottom","left"].forEach(side=>selectionFrame.append(create("span","selection-edge edge-"+side)));
    thumb.append(selectionFrame);
    if(info){const play=create("span","play","▶");play.setAttribute("aria-hidden","true");thumb.append(play)}
    const meta=create("div","project-info"),titles=create("div");
    titles.append(create("h3","",p.title),create("p","",p.category));meta.append(titles);
    article.append(thumb,meta,create("p","project-desc",p.description));
    target.append(article);
  });
}
filters.forEach(f=>{
  const button=create("button","",f);button.type="button";button.setAttribute("aria-pressed",String(f===current));
  button.addEventListener("click",()=>{current=f;$("#filters").querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.textContent===f)));draw()});$("#filters").append(button);
});draw();
if(portfolio.email&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(portfolio.email)){
  const a=create("a","button","Me contacter");a.href="mailto:"+portfolio.email+"?subject="+encodeURIComponent("Projet de montage vidéo");$("#contact-links").append(a,create("span","",portfolio.email));
}else{$("#contact-links").append(create("p","draft","Coordonnées professionnelles à renseigner avant publication."))}
[["Facebook",portfolio.facebook],["LinkedIn",portfolio.linkedin]].forEach(([name,raw])=>{if(!raw)return;try{const u=new URL(raw);if(u.protocol!=="https:")return;const a=create("a","",name);a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";$("#social-links").append(a)}catch{}});
