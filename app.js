const $ = (s) => document.querySelector(s);
const grid = $("#projectGrid"), empty = $("#emptyState"), dialog = $("#projectDialog");
let projects = [];
const starter = [
  {title:"Chrt-Hub",description:"Платформа для управления проектами с современным интерфейсом и продуманной структурой.",image:"",github:"https://github.com/",live:"",placeholder:true}
];

function toast(message){const t=$("#toast");t.textContent=message;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
function escapeHTML(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function safeUrl(s){try{const u=new URL(s);return ["http:","https:"].includes(u.protocol)?u.href:"#"}catch{return "#"}}
function render(){
  grid.innerHTML="";
  $("#projectCount").textContent=String(projects.length).padStart(2,"0");
  empty.hidden=projects.length>0;
  projects.forEach((p,i)=>{
    const card=document.createElement("article");card.className="project-card reveal";
    const image=p.image || "";
    const visual=image?`<img src="${image}" alt="Скриншот проекта ${escapeHTML(p.title)}">`:`<div class="placeholder-art"><span>✳</span><b>${escapeHTML(p.title)}</b><small>PROJECT PREVIEW</small></div>`;
    card.innerHTML=`<div class="project-image">${visual}<div class="project-overlay"></div><span class="project-number">0${i+1} / ${String(projects.length).padStart(2,"0")}</span><div class="project-links"><a href="${safeUrl(p.github)}" target="_blank" rel="noreferrer" aria-label="GitHub">⌘</a>${p.live?`<a href="${safeUrl(p.live)}" target="_blank" rel="noreferrer" aria-label="Открыть сайт">↗</a>`:""}</div></div><div class="project-info"><div><h3>${escapeHTML(p.title)}</h3><p>${escapeHTML(p.description)}</p></div><span class="project-arrow">↗</span></div>`;
    grid.appendChild(card);
  });
  observeReveals();
  document.querySelectorAll(".project-image .placeholder-art").forEach(el=>{el.style.cssText="height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:12px;background:radial-gradient(circle at 50% 30%,rgba(167,139,250,.25),transparent 60%),var(--surface2);color:var(--text)";el.querySelector("span").style.cssText="font-size:42px;color:var(--accent)";el.querySelector("b").style.cssText="font:700 22px Manrope";el.querySelector("small").style.cssText="font-size:9px;letter-spacing:2px;color:var(--muted)"});
}
async function loadProjects(){
  try{
    const response=await fetch("./projects.json",{cache:"no-store"});
    if(response.ok){const data=await response.json();if(Array.isArray(data.projects))projects=data.projects}
  }catch(e){console.info("projects.json недоступен — используем демо-состояние")}
  const local=localStorage.getItem("folio-projects");
  if(local){try{projects=JSON.parse(local)}catch{}}
  if(!projects.length)projects=starter;
  render();
}
function persist(){localStorage.setItem("folio-projects",JSON.stringify(projects))}
function observeReveals(){
  const nodes=document.querySelectorAll(".reveal:not(.visible)");
  if(!("IntersectionObserver" in window)){nodes.forEach(n=>n.classList.add("visible"));return}
  const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){const delay=Number(entry.target.dataset.delay||0);setTimeout(()=>entry.target.classList.add("visible"),delay);io.unobserve(entry.target)}}),{threshold:.12});
  nodes.forEach(n=>io.observe(n));
}
function openDialog(){dialog.showModal()}
function closeDialog(){dialog.close();$("#projectForm").reset();$("#imagePreview").hidden=true;$("#uploadTitle").textContent="Перетащи скриншот сюда";$("#uploadHint").textContent="или нажми, чтобы выбрать файл · JPG, PNG, WEBP"}
$("#openAdd").addEventListener("click",openDialog);$("#emptyAdd").addEventListener("click",openDialog);
$("#closeDialog").addEventListener("click",closeDialog);$("#cancelDialog").addEventListener("click",closeDialog);
$("#projectImage").addEventListener("change",e=>{
  const file=e.target.files[0];if(!file)return;
  if(!file.type.startsWith("image/")){toast("Выбери файл изображения");return}
  if(file.size>5*1024*1024){toast("Изображение должно быть меньше 5 МБ");e.target.value="";return}
  const reader=new FileReader();reader.onload=()=>{$("#imagePreview").src=reader.result;$("#imagePreview").hidden=false;$("#uploadTitle").textContent=file.name;$("#uploadHint").textContent="Скриншот выбран"};reader.readAsDataURL(file);
});
$("#projectForm").addEventListener("submit",e=>{
  e.preventDefault();const file=$("#projectImage").files[0];if(!file){toast("Добавь скриншот проекта");return}
  const reader=new FileReader();reader.onload=()=>{
    projects.unshift({title:$("#projectTitle").value.trim(),description:$("#projectDescription").value.trim(),github:$("#projectGithub").value.trim(),live:$("#projectLive").value.trim(),image:reader.result});
    persist();render();closeDialog();toast("Проект добавлен в портфолио");
  };reader.readAsDataURL(file);
});
$("#themeToggle").addEventListener("click",()=>{
  const next=document.documentElement.dataset.theme==="light"?"dark":"light";
  document.documentElement.dataset.theme=next;localStorage.setItem("folio-theme",next);
  $("#themeToggle .theme-icon").textContent=next==="light"?"☾":"☼";
  $("#themeToggle .theme-label").textContent=next==="light"?"Тёмная тема":"Светлая тема";
});
const savedTheme=localStorage.getItem("folio-theme")||"dark";
document.documentElement.dataset.theme=savedTheme;
$("#themeToggle .theme-icon").textContent=savedTheme==="light"?"☾":"☼";
$("#themeToggle .theme-label").textContent=savedTheme==="light"?"Тёмная тема":"Светлая тема";
$("#menuToggle").addEventListener("click",()=>$(".nav-links").classList.toggle("open"));
document.querySelectorAll(".nav-links a").forEach(a=>a.addEventListener("click",()=>$(".nav-links").classList.remove("open")));
$("#year").textContent=new Date().getFullYear();
// Edit this link to your Telegram username.
$("#telegramLink").href="https://t.me/";
loadProjects();observeReveals();

// Custom cursor on desktop.
if(matchMedia("(pointer:fine)").matches){
  const dot=$(".cursor-dot"),ring=$(".cursor-ring");let x=0,y=0,rx=0,ry=0;
  window.addEventListener("mousemove",e=>{x=e.clientX;y=e.clientY;dot.style.left=x+"px";dot.style.top=y+"px"});
  function animate(){rx+=(x-rx)*.16;ry+=(y-ry)*.16;ring.style.left=rx+"px";ring.style.top=ry+"px";requestAnimationFrame(animate)}animate();
  document.querySelectorAll("a,button,input,textarea,.upload-zone").forEach(el=>{el.addEventListener("mouseenter",()=>ring.classList.add("hover"));el.addEventListener("mouseleave",()=>ring.classList.remove("hover"))});
}

// Export a deployable projects.json with all image data embedded.
const exportButton=document.createElement("button");
exportButton.className="button button-outline";exportButton.textContent="Экспорт projects.json";
exportButton.style.cssText="position:fixed;right:18px;bottom:18px;z-index:4;font-size:10px;padding:10px 12px;background:var(--surface)";
exportButton.title="Скачать файл с проектами для публикации на GitHub Pages";
exportButton.addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify({projects},null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="projects.json";a.click();URL.revokeObjectURL(url);
  toast("Файл projects.json скачан — замени им файл в GitHub");
});
document.body.appendChild(exportButton);
