"use strict";
const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $=selector=>document.querySelector(selector);
const $$=selector=>Array.from(document.querySelectorAll(selector));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const dialog=$("#detail"), detail=$("#detail-body");
function openDialog(html){detail.innerHTML=html;dialog.showModal();document.body.style.overflow="hidden";}
$(".close").addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close()});dialog.addEventListener("close",()=>{document.body.style.overflow=""});
function chips(items){return '<div class="chips">'+items.map(s=>'<span>'+esc(s)+'</span>').join("")+'</div>'}
function makeProjects(filter="All"){
  $("#projects").innerHTML=projects.map((p,i)=>({p,i})).filter(({p})=>filter==="All"||p.groups.includes(filter)).map(({p,i})=>'<article class="project"><div class="project-visual" style="--visual-glow:'+p.glow+'"><canvas data-visual="'+i+'" aria-hidden="true"></canvas><span class="visual-label">'+esc(p.subtitle.toUpperCase())+'</span></div><div class="project-content"><span class="project-category">'+esc(p.type)+'</span><h3>'+esc(p.title)+'</h3><p>'+esc(p.summary)+'</p>'+chips(p.tags)+'<div class="project-actions"><button class="text-button" data-project="'+i+'">Project details</button>'+(p.repo?'<a class="repo-link" href="'+p.repo+'" target="_blank" rel="noopener noreferrer">GitHub</a>':'')+'</div></div></article>').join("");
  $$("[data-project]").forEach(b=>b.addEventListener("click",()=>showProject(Number(b.dataset.project))));
  $$(".project").forEach(card=>{if(!reduced&&matchMedia("(hover:hover)").matches){card.addEventListener("pointermove",e=>{const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform="rotateX("+(-y*7)+"deg) rotateY("+(x*7)+"deg) translateY(-3px)"});card.addEventListener("pointerleave",()=>card.style.transform="")}});
  $$("[data-visual]").forEach(drawCard);
}
function showProject(i){const p=projects[i];openDialog('<span class="eyebrow">'+esc(p.type)+'</span><h2>'+esc(p.title)+'</h2><p>'+esc(p.summary)+'</p>'+chips(p.tags)+'<h3>Project highlights</h3><ul>'+p.details.map(d=>'<li>'+esc(d)+'</li>').join("")+'</ul><h3>Scope</h3><p>'+esc(p.note)+'</p><div style="display:flex;gap:12px;flex-wrap:wrap">'+(p.repo?'<a class="button secondary" href="'+p.repo+'" target="_blank" rel="noopener noreferrer">Source code</a>':'')+(p.demo?'<a class="button primary" href="'+p.demo+'" target="_blank" rel="noopener noreferrer">Open live demo</a>':'')+'</div>')}
$$(".filter").forEach(b=>b.addEventListener("click",()=>{$$(".filter").forEach(x=>{x.classList.toggle("active",x===b);x.setAttribute("aria-pressed",String(x===b))});makeProjects(b.dataset.filter)}));
$("#skills").innerHTML=skillGroups.map(g=>'<article class="skill-group"><h4><span class="skill-glyph">'+esc(g.icon)+'</span>'+esc(g.title)+'</h4>'+chips(g.items)+'</article>').join("");
const certificates=[{title:"Introduction to Cybersecurity",file:"cisco-cybersecurity.webp",date:"20 October 2026"},{title:"Ethical Hacker",file:"cisco-ethical-hacker.webp",date:"12 December 2026"}];
$$("[data-cert]").forEach(b=>b.addEventListener("click",()=>{const c=certificates[Number(b.dataset.cert)];openDialog('<span class="eyebrow">CISCO NETWORKING ACADEMY</span><h2>'+esc(c.title)+'</h2><p class="detail-caption">Completed '+c.date+'</p><img src="assets/'+c.file+'" alt="'+esc(c.title)+' certificate awarded to Karan Sai"><a class="button secondary" href="assets/'+c.file+'" target="_blank" rel="noopener noreferrer">Open full-size certificate</a>')}));
let toastTimer;function toast(message){const t=$("#toast");t.textContent=message;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2500)}
$$("[data-copy]").forEach(b=>b.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);toast("Copied to clipboard")}catch{toast("Copy unavailable — select the contact text instead.")}}));
const menu=$(".menu-btn"),nav=$(".nav nav");menu.addEventListener("click",()=>{const v=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(v))});$$(".nav nav a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false")}));
function scrollUpdate(){const total=document.documentElement.scrollHeight-innerHeight;$(".reading").style.width=(total?scrollY/total*100:0)+"%";let current="";for(const id of ["work","about","experience","credentials","contact"]){if(document.getElementById(id).getBoundingClientRect().top<innerHeight*.33)current=id}if(current==="experience")current="about";$$(".nav nav a").forEach(a=>a.classList.toggle("active",a.hash==="#"+current))}
addEventListener("scroll",scrollUpdate,{passive:true});scrollUpdate();
if("IntersectionObserver" in window&&!reduced){const io=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add("visible");io.unobserve(e.target)}})},{threshold:.08});$$(".section-intro,.about-grid,.skills-grid,.experience-panel,.cert-grid,.contact-left").forEach(e=>{e.classList.add("reveal");io.observe(e)})}
function cvSize(canvas){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(r.width*d));canvas.height=Math.max(1,Math.round(r.height*d));const c=canvas.getContext("2d");c.setTransform(d,0,0,d,0,0);return{c,w:r.width,h:r.height}}
function rgb(hex){return hex.match(/\w\w/g).slice(0,3).map(v=>parseInt(v,16)).join(",")}
function prng(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
function drawCard(canvas){
 const p=projects[+canvas.dataset.visual],{c,w,h}=cvSize(canvas);if(!w||!h)return;const rnd=prng(+canvas.dataset.visual*22+3),cx=w/2,cy=h*.44;const C=rgb(p.color.slice(1));const color=a=>"rgba("+C+","+a+")";
 let scale=Math.min(w/370,h/220); c.save();c.translate(cx,cy);c.scale(scale,scale);
 const line=(a,b,alpha=.7,lw=1)=>{c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=color(alpha);c.lineWidth=lw;c.stroke()};
 const dot=(x,y,r=2,a=.9)=>{c.fillStyle=color(a);c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
 const poly=(pts,fill=.1,stroke=.7)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color(fill);c.fill();c.strokeStyle=color(stroke);c.stroke()};
 const ellipse=(x,y,rx,ry,angle,a=.5)=>{c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.strokeStyle=color(a);c.stroke()};
 const iso=(x,y,z=0)=>[(x-y)*.75,(x+y)*.4-z];
 if(p.visual==="route"){
  for(let x=-90;x<=90;x+=30){line(iso(x,-95),iso(x,95),.22);line(iso(-95,x),iso(95,x),.22)}
  for(let i=0;i<20;i++){const x=(Math.floor(rnd()*6)-3)*30+5,y=(Math.floor(rnd()*6)-3)*30+5,sz=18,z=10+rnd()*40;const a=iso(x,y,z),b=iso(x+sz,y,z),d=iso(x,y+sz,z),e=iso(x+sz,y+sz,z);poly([a,b,e,d],.17,.65);poly([b,e,iso(x+sz,y+sz),iso(x+sz,y)],.08,.28);poly([d,e,iso(x+sz,y+sz),iso(x,y+sz)],.04,.25)}
  const path=[iso(-85,0),iso(-60,0),iso(-60,-60),iso(30,-60),iso(30,60),iso(85,60)];c.shadowBlur=14;c.shadowColor=p.color;for(let i=1;i<path.length;i++)line(path[i-1],path[i],.95,3);c.shadowBlur=0;path.forEach((q,i)=>dot(...q,i===0||i===path.length-1?4:2));const pt=iso(30,-60);ellipse(pt[0],pt[1],32,18,0,.5);
 }else if(p.visual==="satellite"){
  ellipse(0,12,120,47,-.18,.3);ellipse(0,12,116,37,.5,.18);const grad=c.createRadialGradient(-24,-20,3,0,0,68);grad.addColorStop(0,color(.45));grad.addColorStop(1,color(.025));c.fillStyle=grad;c.beginPath();c.arc(0,12,68,0,Math.PI*2);c.fill();ellipse(0,12,68,68,0,.4);for(let t=-2;t<=2;t++){ellipse(0,12+t*24,Math.sqrt(68*68-(t*24)**2),15,0,.24)}for(let a=0;a<Math.PI;a+=Math.PI/5)ellipse(0,12,68*Math.abs(Math.cos(a)),68,0,.22);
  c.save();c.translate(36,-23);c.rotate(-.45);poly([[-21,-16],[19,-16],[25,-5],[25,19],[-21,19]],.45,1);poly([[-88,-22],[-29,-22],[-29,21],[-88,21]],.17,.8);poly([[29,-22],[88,-22],[88,21],[29,21]],.17,.8);for(let x=-86;x<-28;x+=12)line([x,-22],[x,21],.6);for(let x=29;x<88;x+=12)line([x,-22],[x,21],.6);line([-88,0],[-29,0],.5);line([29,0],[88,0],.5);line([-29,0],[-21,0],1,2);line([25,0],[29,0],1,2);c.restore();
 }else if(p.visual==="plant"){
  c.rotate(-.26);c.beginPath();c.moveTo(0,72);c.bezierCurveTo(-106,-4,-38,-70,67,-90);c.bezierCurveTo(97,-14,64,54,0,72);c.fillStyle=color(.12);c.fill();c.strokeStyle=color(.92);c.lineWidth=2;c.stroke();line([0,83],[51,-72],.95,2);for(let i=0;i<8;i++){let t=i/9,x=5+42*t,y=60-128*t;line([x,y],[x-39*(1-t)+(-15),y-26],.6);line([x,y],[x+40*(1-t)+7,y-22],.6)}for(let i=0;i<12;i++){let x=rnd()*55-9,y=rnd()*73-28;dot(x,y,2+rnd()*4,.26)}c.rotate(.26);for(let k=0;k<4;k++){let a=k*Math.PI/2;c.save();c.rotate(a);line([84,61],[84,79],.9,2);line([84,79],[66,79],.9,2);c.restore()}
 }else if(p.visual==="ocean"){
  for(let j=0;j<14;j++){c.beginPath();for(let i=-150;i<=150;i+=5){const y=(j-7)*11+Math.sin(i*.044+j*.55)*10+Math.sin(i*.081-j*.27)*4;i===-150?c.moveTo(i,y):c.lineTo(i,y)}c.strokeStyle=color(.19);c.stroke()}
  c.save();c.rotate(-.2);for(let i=0;i<6;i++){c.beginPath();c.ellipse(-18+i*5,4-i*3,82-i*10,39-i*5,i*.12,0,Math.PI*2);c.fillStyle="rgba(3,8,15,.22)";c.fill();c.strokeStyle=color(.2+i*.065);c.stroke()}c.restore();
  const track=[[-152,54],[-100,36],[-49,16],[5,-6],[67,-32],[120,-62]];for(let i=1;i<track.length;i++)line(track[i-1],track[i],.8,1.5);track.forEach(q=>dot(...q,3));poly([[120,-62],[108,-56],[111,-66]],.7,.9);
 }else if(p.visual==="life"){
  const nodes=[[-100,-46],[-105,48],[0,0],[105,-52],[108,49],[0,-78],[0,79]];for(let i of [0,1,3,4,5,6])line(nodes[2],nodes[i],.55,1.5);ellipse(0,0,70,35,-.55,.35);ellipse(0,0,70,35,.55,.35);
  for(let i=0;i<nodes.length;i++){const[x,y]=nodes[i];c.shadowColor=p.color;c.shadowBlur=i===2?23:8;poly([[x,y-15],[x+15,y-6],[x+15,y+8],[x,y+17],[x-15,y+8],[x-15,y-6]],i===2?.6:.15,.95);c.shadowBlur=0;dot(x,y,3,.95)}
 }else{
  const pts=[];for(let i=0;i<40;i++){let y=Math.sin(i*.47)*14+(rnd()-.5)*14;if(i>18&&i<26)y+=(i===21?-45:-12);pts.push([-144+i*7.3,y])}for(let x=-140;x<145;x+=35)line([x,-66],[x,70],.1);for(let y=-60;y<65;y+=24)line([-145,y],[145,y],.14);
  c.shadowColor=p.color;c.shadowBlur=15;for(let i=1;i<pts.length;i++)line(pts[i-1],pts[i],.9,2);c.shadowBlur=0;ellipse(pts[21][0],pts[21][1],12,12,0,1);dot(...pts[21],4,1);for(let i=0;i<4;i++){const x=-126+i*73,y=60;poly([[x-15,y-7],[x+15,y-7],[x+15,y+9],[x-15,y+9]],.1,.4)}
 }
 for(let i=0;i<28;i++)dot((rnd()-.5)*350,(rnd()-.5)*180,.5+rnd()*.8,.2+rnd()*.4);
 c.restore();
}
makeProjects();
let resizeTimer;addEventListener("resize",()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>$$("[data-visual]").forEach(drawCard),100)},{passive:true});
// Animated, perspective-correct network sculpture using a 3D point cloud and geodesic connections.
const orb=$("#orb");let dims=cvSize(orb),mx=0,my=0,tx=0,ty=0,frame=0,last=0;const globePts=[],rings=[],links=[];const N=235,phi=Math.PI*(3-Math.sqrt(5)),random=prng(58391);
for(let i=0;i<N;i++){const y=1-i/(N-1)*2,r=Math.sqrt(1-y*y),t=phi*i;globePts.push({x:Math.cos(t)*r,y,z:Math.sin(t)*r,bright:random()})}
for(let i=0;i<N;i++){const a=globePts[i];const nearest=[];for(let j=i+1;j<N;j++){const b=globePts[j],d=(a.x-b.x)**2+(a.y-b.y)**2+(a.z-b.z)**2;if(d<.085)nearest.push({j,d})}nearest.sort((a,b)=>a.d-b.d).slice(0,4).forEach(x=>links.push([i,x.j]))}
function pointRot(x,y,z,ax,ay){const ca=Math.cos(ax),sa=Math.sin(ax),cb=Math.cos(ay),sb=Math.sin(ay);const Y=y*ca-z*sa,Z=y*sa+z*ca;return[x*cb+Z*sb,Y,-x*sb+Z*cb]}
const ringDefs=[{r:1.27,ax:.28,ay:.2},{r:1.44,ax:1.04,ay:-.55},{r:1.18,ax:-.8,ay:.95}];
const dust=Array.from({length:48},()=>({x:random(),y:random(),s:random()}));let visible=true;
const ob=new ResizeObserver(()=>{dims=cvSize(orb);if(reduced)renderOrb(0)});ob.observe(orb);
const scene=$(".hero-scene");scene.addEventListener("pointermove",e=>{const r=scene.getBoundingClientRect();tx=(e.clientX-r.left)/r.width-.5;ty=(e.clientY-r.top)/r.height-.5});scene.addEventListener("pointerleave",()=>{tx=ty=0});
if("IntersectionObserver" in window){new IntersectionObserver(es=>visible=es[0].isIntersecting).observe(scene)}
function renderOrb(ms){
 const {c,w,h}=dims;if(!w||!h)return;c.clearRect(0,0,w,h);
 const t=ms*.00025;mx+=(tx-mx)*.055;my+=(ty-my)*.055;const ax=-.22+my*.70,ay=t+mx*1.4,rad=Math.min(w*.34,h*.32),cx=w*.51,cy=h*.47;
 function project(x,y,z){const v=pointRot(x,y,z,ax,ay),k=3.9/(3.9-v[2]);return{x:cx+v[0]*rad*k,y:cy+v[1]*rad*k,z:v[2],k}}
 const glow=c.createRadialGradient(cx,cy,rad*.1,cx,cy,rad*1.5);glow.addColorStop(0,"rgba(50,136,173,.16)");glow.addColorStop(.55,"rgba(41,87,130,.12)");glow.addColorStop(1,"rgba(9,13,22,0)");c.fillStyle=glow;c.fillRect(0,0,w,h);
 for(const d of dust){c.fillStyle="rgba(151,207,245,"+(.10+d.s*.35)+")";c.beginPath();c.arc(d.x*w,d.y*h,.45+d.s*1.0,0,2*Math.PI);c.fill()}
 const points=globePts.map(p=>project(p.x,p.y,p.z));
 function line(a,b,stroke,width=1){c.strokeStyle=stroke;c.lineWidth=width;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}
 // Outer elliptical shells and orbit trails, projected in proper depth.
 for(let n=0;n<ringDefs.length;n++){const ring=ringDefs[n],pts=[];for(let j=0;j<=160;j++){const q=j/160*Math.PI*2;const v=pointRot(Math.cos(q)*ring.r,0,Math.sin(q)*ring.r,ring.ax,ring.ay);pts.push(project(...v))}for(let j=1;j<pts.length;j++){const z=(pts[j-1].z+pts[j].z)/2;line(pts[j-1],pts[j],"rgba(112,168,244,"+(z>0?.42:.12)+")",z>0?1.05:.65)}const v=pts[Math.floor(((t*.22+n*.31)%1)*160)];c.shadowBlur=22;c.shadowColor="#a2f9ff";c.fillStyle="#b1ffff";c.beginPath();c.arc(v.x,v.y,3.7,0,2*Math.PI);c.fill();c.shadowBlur=0}
 // Layer the far-side wire mesh behind the bright front nodes.
 for(const [i,j] of links){const a=points[i],b=points[j],z=(a.z+b.z)/2;line(a,b,z>0?"rgba(89,229,221,"+(.18+z*.42)+")":"rgba(85,137,226,.105)",z>0?1.05:.65)}
 for(let j=0;j<11;j++){const lat=(j/11-.5)*Math.PI*.94,Y=Math.sin(lat),R=Math.cos(lat);let prev;for(let k=0;k<=75;k++){const ang=k/75*Math.PI*2,p=project(Math.cos(ang)*R,Y,Math.sin(ang)*R);if(prev)line(prev,p,"rgba(116,165,255,"+(p.z>0?.16:.045)+")",.6);prev=p}}
 const sorted=points.map((p,i)=>({...p,i})).sort((a,b)=>a.z-b.z);
 for(const p of sorted){const q=globePts[p.i],front=(p.z+1)/2,a=.15+front*.7,rr=(.8+q.bright*1.6)*p.k;if(p.z>.4&&q.bright>.89){c.shadowBlur=15;c.shadowColor="#62f4df";c.fillStyle="rgba(152,255,242,.98)";c.beginPath();c.arc(p.x,p.y,rr*1.3,0,Math.PI*2);c.fill();c.shadowBlur=0}else{c.fillStyle="rgba(122,225,241,"+a+")";c.beginPath();c.arc(p.x,p.y,rr,0,Math.PI*2);c.fill()}}
 // Delicate crosshair framing.
 c.strokeStyle="rgba(108,151,195,.22)";c.lineWidth=1;for(let j=0;j<4;j++){const a=j*Math.PI/2+Math.PI/4;const p={x:cx+Math.cos(a)*rad*1.61,y:cy+Math.sin(a)*rad*1.61};c.beginPath();c.moveTo(p.x-8,p.y);c.lineTo(p.x+8,p.y);c.moveTo(p.x,p.y-8);c.lineTo(p.x,p.y+8);c.stroke()}
}
function animate(ms){if(visible&&(ms-last>30)){renderOrb(ms);last=ms}requestAnimationFrame(animate)}
if(reduced)renderOrb(0);else requestAnimationFrame(animate);
