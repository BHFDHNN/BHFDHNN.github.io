"use strict";
const $=id=>document.getElementById(id);
const canvas=$("figure"), ctx=canvas.getContext("2d");
const layer=document.createElement("canvas");layer.width=canvas.width;layer.height=canvas.height;const lc=layer.getContext("2d");
const load=(key,fb)=>{try{const r=localStorage.getItem(key);return r?JSON.parse(r):fb}catch{return fb}};
const persist=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
const COURSES={geometry:{label:"几何结构",lessons:GEOMETRY_LESSONS},female:{label:"女模特",lessons:FASHION_MODELS.female},male:{label:"男模特",lessons:FASHION_MODELS.male},dynamicFemale:{label:"动态女模特",lessons:DYNAMIC_MODELS.dynamicFemale},dynamicMale:{label:"动态男模特",lessons:DYNAMIC_MODELS.dynamicMale}};
let course=load("nineheads-course-v1","geometry");
if(!Object.hasOwn(COURSES,course))course="geometry";
let LESSONS=COURSES[course].lessons;
function dataKey(type){return "nineheads-"+type+"-v1"+(course==="geometry"?"":"-"+course)}
function loadWatched(){const v=load(dataKey("watched"),[]);return new Set((Array.isArray(v)?v:[]).filter(x=>Number.isInteger(x)&&x>=0&&x<8))}
function loadDrawings(){const v=load(dataKey("practice"),null);return Array.isArray(v)&&v.length===8&&v.every(Array.isArray)?v:Array.from({length:8},()=>[])}
let watched=loadWatched(),drawings=loadDrawings();
let current=0, mode="learn", seconds=0, playing=false, speed=1, last=0, animation=0;
let tool="pen", strokeColor="#4d4e52", width=4, activeStroke=null, pointer=null, toastTimer;
const color=arr=>"rgb("+arr.join(",")+")";
const getTotals=()=>LESSONS.map(x=>x.actions.reduce((sum,a)=>sum+a.weight,0));
let totals=getTotals();
function paintAction(c,a,progress=1){
 if(progress<=0)return null;const t=Math.min(progress,1);
 c.save();c.strokeStyle=c.fillStyle=color(a.c);c.lineCap="round";c.lineJoin="round";
 if(a.type==="stroke"){
  c.lineWidth=a.w;c.beginPath();const ps=a.ps,ls=a.lens;
  c.moveTo(ps[0][0],ps[0][1]);let tip=ps[0];
  const len=ls[ls.length-1]*t;let prev=ps[0],runWidth=null;
  for(let j=1;j<ps.length;j++){
   let end=ps[j],partial=false,ratio=1;
   if(ls[j]>len){ratio=(len-ls[j-1])/Math.max(.0001,ls[j]-ls[j-1]);end=[ps[j-1][0]+(ps[j][0]-ps[j-1][0])*ratio,ps[j-1][1]+(ps[j][1]-ps[j-1][1])*ratio];partial=true;}
   if(a.pressure){
    const a0=a.pressure[j-1],a1=a0+(a.pressure[j]-a0)*ratio;
    const w=Math.max(.4,Math.round(a.w*(a0+a1)*2)/4);
    if(runWidth===null||w!==runWidth){
     if(runWidth!==null)c.stroke();
     c.beginPath();c.moveTo(...prev);c.lineWidth=w;runWidth=w;
    }
   }
   c.lineTo(...end);tip=end;prev=end;if(partial)break;
  }
  c.stroke();c.restore();return t<1&&a.pen?tip:null;
 }else if(a.type==="label"&&t>.25){
  c.font=(a.b?"700 ":"400 ")+a.n+"px 'Noto Sans SC','Microsoft YaHei','PingFang SC',sans-serif";c.textBaseline="middle";c.textAlign=a.anchor==="mm"?"center":"left";c.fillText(a.t,...a.xy);
 }else if(a.type==="dot"){
  c.beginPath();c.arc(a.xy[0],a.xy[1],a.r*Math.max(.2,t),0,2*Math.PI);c.fill();
 }
 c.restore();return null;
}
function model(c,n){for(let i=0;i<n;i++)LESSONS[i].actions.forEach(a=>paintAction(c,a))}
function pencil(c,xy){
 const[x,y]=xy;c.save();c.translate(x,y);c.rotate(.56);c.fillStyle="#cfac72";c.strokeStyle="#a78756";c.lineWidth=1;
 c.beginPath();c.moveTo(0,0);c.lineTo(-4,-10);c.lineTo(-4,-56);c.lineTo(4,-56);c.lineTo(4,-10);c.closePath();c.fill();c.stroke();
 c.fillStyle="#605a50";c.beginPath();c.moveTo(0,0);c.lineTo(-2,-5);c.lineTo(2,-5);c.closePath();c.fill();c.restore();
}
function blank(c){c.clearRect(0,0,canvas.width,canvas.height);c.fillStyle="#fff";c.fillRect(0,0,canvas.width,canvas.height)}
function paintUser(c,s){
 if(!s.points.length)return;
 c.save();c.globalCompositeOperation=s.tool==="eraser"?"destination-out":"source-over";c.strokeStyle=c.fillStyle=s.tool==="eraser"?"#000":s.color;c.lineWidth=s.tool==="eraser"?Math.max(18,s.width*5):s.width;c.lineCap="round";c.lineJoin="round";
 const p=s.points[0];c.beginPath();c.moveTo(...p);for(const q of s.points.slice(1))c.lineTo(...q);if(s.points.length===1){c.arc(p[0],p[1],c.lineWidth/2,0,Math.PI*2);c.fill()}else c.stroke();c.restore();
}
function paintPractice(){
 blank(ctx);model(ctx,current);
 if($("ghost").checked){ctx.save();ctx.globalAlpha=.18;LESSONS[current].actions.forEach(a=>paintAction(ctx,a));ctx.restore()}
 lc.clearRect(0,0,layer.width,layer.height);for(const s of drawings[current])paintUser(lc,s);if(activeStroke)paintUser(lc,activeStroke);ctx.drawImage(layer,0,0);
 $("undo").disabled=drawings[current].length===0;$("clear").disabled=drawings[current].length===0;
}
function paintHeadDetail(){
 const sx=581,sy=87,sw=88,sh=110;
 ctx.save();
 ctx.fillStyle="#fcfbf9";ctx.strokeStyle="#dbd7d1";ctx.lineWidth=1;
 ctx.beginPath();
 if(typeof ctx.roundRect==="function")ctx.roundRect(864,205,249,278,9);else ctx.rect(864,205,249,278);
 ctx.fill();ctx.stroke();
 ctx.font="700 19px 'Noto Sans SC','Microsoft YaHei','PingFang SC',sans-serif";
 ctx.textAlign="left";ctx.textBaseline="middle";ctx.fillStyle="#a03e37";ctx.fillText("头部局部放大",881,223);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
 ctx.drawImage(canvas,sx,sy,sw,sh,901,249,176,220);
 ctx.restore();
}
function paintLearn(){
 blank(ctx);model(ctx,current);const lesson=LESSONS[current];let value=(Math.max(0,Math.min(1,(seconds-.36)/(lesson.duration-.95))))*totals[current];
 if(seconds>=lesson.duration-.02)value=totals[current]+1;let tip=null;
 for(const a of lesson.actions){if(value>=a.weight){paintAction(ctx,a);value-=a.weight}else{if(value>0)tip=paintAction(ctx,a,value/a.weight);break}}
 if(tip&&playing)pencil(ctx,tip);
 if(course==="geometry"&&current===1)paintHeadDetail();
}
function render(){mode==="learn"?paintLearn():paintPractice()}
function setWatched(){if(!watched.has(current)){watched.add(current);persist(dataKey("watched"),[...watched]);updateSteps()}}
function fmt(x){let t=Math.floor(x);return Math.floor(t/60)+":"+String(t%60).padStart(2,"0")}
function updatePlayback(){
 const duration=LESSONS[current].duration;
 $("seek").value=Math.round(seconds/duration*1000);
 $("seek").setAttribute("aria-valuetext",Math.round(seconds/duration*100)+"%");
 $("time").textContent=fmt(seconds)+" / "+fmt(duration);
 $("playIcon").textContent=playing?"Ⅱ":seconds>=duration?"↻":"▷";
 $("playText").textContent=playing?"暂停":seconds>=duration?"重播":"播放";
 $("prev").disabled=current===0;$("next").disabled=current===7;
}
function frame(ts){
 animation=0;if(!playing||mode!=="learn")return;
 if(last)seconds+=Math.min(.1,Math.max(0,(ts-last)/1000))*speed;last=ts;
 if(seconds>=LESSONS[current].duration){seconds=LESSONS[current].duration;playing=false;setWatched();last=0}
 render();updatePlayback();if(playing)animation=requestAnimationFrame(frame);
}
function start(){
 if(mode!=="learn")return;if(seconds>=LESSONS[current].duration)seconds=0;
 playing=true;last=0;if(!animation)animation=requestAnimationFrame(frame);updatePlayback();render();
}
function pause(){playing=false;last=0;if(animation)cancelAnimationFrame(animation);animation=0;render();updatePlayback()}
function selectStep(i,autoplay=true){
 if(i<0||i>=8)return;finishStroke();pause();current=i;seconds=0;updateLesson();render();updatePlayback();if(mode==="learn"&&autoplay)start();
}
function updateSteps(){
 $("visitedLabel").textContent="已学习 "+watched.size+" / 8 步";$("courseProgress").style.width=(watched.size/8*100)+"%";
 const buttons=$("stepList").querySelectorAll("button");
 buttons.forEach((el,i)=>{
  el.classList.toggle("active",i===current);el.classList.toggle("done",watched.has(i));el.setAttribute("aria-current",i===current?"step":"false");
  el.querySelector(".step-num").textContent=watched.has(i)&&i!==current?"✓":String(i+1).padStart(2,"0");el.querySelector(".step-state").textContent=i===current?"当前":watched.has(i)?"已学习":"";
 })
 $("mobileStep").value=String(current);
}
function updateLesson(){
 const lesson=LESSONS[current];$("stepCount").textContent="步骤 "+String(current+1).padStart(2,"0")+" / 08";
 $("lessonTitle").textContent=lesson.title;$("lessonDescription").replaceChildren(...lesson.description.map(t=>{const li=document.createElement("li");li.textContent=t;return li}));
 $("boardStatus").textContent="步骤 "+(current+1)+" · "+lesson.title;
 $("showHandDetail").hidden=!(current===7&&lesson.handDetail);
 updateSteps();
}
function buildSteps(){
 $("stepList").replaceChildren();$("mobileStep").replaceChildren();
 LESSONS.forEach((lesson,i)=>{
 const b=document.createElement("button");b.type="button";b.className="step";b.dataset.step=String(i);
 const n=document.createElement("span");n.className="step-num";n.textContent=String(i+1).padStart(2,"0");
 const label=document.createElement("span");label.className="step-text";label.textContent=lesson.title;
 const state=document.createElement("span");state.className="step-state";b.append(n,label,state);b.addEventListener("click",()=>selectStep(i));$("stepList").appendChild(b);
 const opt=document.createElement("option");opt.value=i;opt.textContent="步骤 "+(i+1)+" · "+lesson.title;$("mobileStep").appendChild(opt);
 });
}
function updateCourseTabs(){
 document.querySelectorAll(".course-tab").forEach(b=>{b.classList.toggle("active",b.dataset.course===course);b.setAttribute("aria-pressed",b.dataset.course===course)});
 $("completeTitle").textContent=COURSES[course].label+" · 九头身完成图";
}
function setCourse(next){
 if(next===course||!Object.hasOwn(COURSES,next))return;
 finishStroke();pause();course=next;persist("nineheads-course-v1",course);
 LESSONS=COURSES[course].lessons;totals=getTotals();watched=loadWatched();drawings=loadDrawings();current=0;seconds=0;
 updateCourseTabs();buildSteps();updateLesson();render();updatePlayback();
}
document.querySelectorAll(".course-tab").forEach(b=>b.onclick=()=>setCourse(b.dataset.course));
$("mobileStep").addEventListener("change",e=>selectStep(Number(e.target.value)));
function setMode(m){
 if(mode===m)return;finishStroke();pause();mode=m;document.body.classList.toggle("practice-on",m==="practice");
 $("learn").classList.toggle("active",m==="learn");$("learn").setAttribute("aria-pressed",m==="learn");
 $("practice").classList.toggle("active",m==="practice");$("practice").setAttribute("aria-pressed",m==="practice");
 $("playback").hidden=m!=="learn";$("practiceControls").hidden=m!=="practice";$("practiceHint").hidden=m!=="practice";
 $("boardTitle").textContent=m==="practice"?"跟画练习":"绘制示范";
 $("boardSubtitle").textContent=m==="practice"?"在已完成的结构上练习本步骤":"观察每一笔的定位、方向与结构";
 render();updatePlayback();
}
$("learn").onclick=()=>setMode("learn");$("practice").onclick=()=>setMode("practice");
$("prev").onclick=()=>selectStep(current-1);$("next").onclick=()=>selectStep(current+1);
$("play").onclick=()=>playing?pause():start();$("replay").onclick=()=>{pause();seconds=0;start()};
$("seek").addEventListener("input",e=>{const v=Number(e.target.value);pause();seconds=v/1000*LESSONS[current].duration;if(seconds>=LESSONS[current].duration)setWatched();render();updatePlayback()});
$("speed").onchange=e=>{speed=Number(e.target.value)};
function chooseTool(t){tool=t;for(const x of ["pen","eraser"]){$(x).classList.toggle("active",t===x);$(x).setAttribute("aria-pressed",t===x)}}
$("pen").onclick=()=>chooseTool("pen");$("eraser").onclick=()=>chooseTool("eraser");
document.querySelectorAll(".swatch").forEach(b=>b.onclick=()=>{strokeColor=b.dataset.color;chooseTool("pen");document.querySelectorAll(".swatch").forEach(x=>{x.classList.toggle("selected",b===x);x.setAttribute("aria-pressed",b===x)})});
$("width").onchange=e=>{width=Number(e.target.value)};$("ghost").onchange=render;
function position(e){let r=canvas.getBoundingClientRect();return [Math.max(0,Math.min(canvas.width,(e.clientX-r.left)*canvas.width/r.width)),Math.max(0,Math.min(canvas.height,(e.clientY-r.top)*canvas.height/r.height))]}
canvas.addEventListener("pointerdown",e=>{
 if(mode!=="practice"||pointer!==null||e.button!==0)return;e.preventDefault();pointer=e.pointerId;canvas.setPointerCapture(pointer);activeStroke={tool,color:strokeColor,width,points:[position(e)]};render()
});
canvas.addEventListener("pointermove",e=>{if(e.pointerId!==pointer||!activeStroke)return;e.preventDefault();activeStroke.points.push(position(e));render()});
function finishStroke(){
 if(activeStroke){drawings[current].push(activeStroke);persist(dataKey("practice"),drawings);activeStroke=null;render()}
 pointer=null;
}
canvas.addEventListener("pointerup",e=>{if(e.pointerId===pointer){activeStroke.points.push(position(e));finishStroke()}});
canvas.addEventListener("pointercancel",e=>{if(e.pointerId===pointer)finishStroke()});canvas.addEventListener("lostpointercapture",e=>{if(e.pointerId===pointer)finishStroke()});
$("undo").onclick=()=>{drawings[current].pop();persist(dataKey("practice"),drawings);render()};
$("clear").onclick=()=>{if(confirm("确定清空当前步骤的练习笔迹？其他步骤不受影响。")){drawings[current]=[];persist(dataKey("practice"),drawings);render()}};
function toast(msg){$("toast").textContent=msg;$("toast").hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").hidden=true,2500)}
$("save").onclick=()=>{
 canvas.toBlob(blob=>{if(!blob){toast("保存图像失败，请重试");return}const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="九头身练习_"+COURSES[course].label+"_步骤"+String(current+1).padStart(2,"0")+".png";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast("练习图已生成")});
};
const isDynamic=()=>course==="dynamicFemale"||course==="dynamicMale";
let compareReference=false;
const referenceImage=new Image();
referenceImage.src="dynamic-reference.webp";
function paintComplete(){
 const c=$("completeCanvas").getContext("2d");blank(c);
 if(!compareReference){model(c,8);return;}
 const isMale=course==="dynamicMale";
 const info=isMale?{cx:562,top:48,unit:110,x:385,width:330}:{cx:212,top:50,unit:111,x:70,width:265};
 const sc=100/info.unit,left=312,right=860;
 c.strokeStyle="#e1ddd8";c.lineWidth=1;c.beginPath();c.moveTo(590,45);c.lineTo(590,1015);c.stroke();
 c.font="600 22px 'Noto Sans SC','Microsoft YaHei','PingFang SC',sans-serif";c.fillStyle="#494644";c.textAlign="center";c.textBaseline="middle";
 c.fillText("原稿",left,35);c.fillText("修订线稿",right,35);
 if(referenceImage.complete&&referenceImage.naturalWidth){
  c.drawImage(referenceImage,info.x,35,info.width,1050,left+(info.x-info.cx)*sc,91+(35-info.top)*sc,info.width*sc,1050*sc);
 }else{
  c.fillStyle="#827c77";c.font="16px sans-serif";c.fillText("原稿加载中",left,510);
 }
 c.save();c.translate(right-625,0);
 for(const lesson of LESSONS)for(const a of lesson.actions)if(!a.guide)paintAction(c,a);
 c.restore();
}
referenceImage.addEventListener("load",()=>{if(compareReference&&$("completeDialog").open)paintComplete()});
referenceImage.addEventListener("error",()=>{if(compareReference&&$("completeDialog").open){const c=$("completeCanvas").getContext("2d");c.fillStyle="#655c56";c.font="16px sans-serif";c.fillText("原稿未加载，请重新打开完成图",312,550)}});
$("showAll").onclick=()=>{pause();compareReference=false;const b=$("compareReference");b.hidden=!isDynamic();b.textContent="原稿对照";b.setAttribute("aria-pressed","false");paintComplete();$("completeDialog").showModal()};
$("compareReference").onclick=()=>{if(!isDynamic())return;compareReference=!compareReference;$("compareReference").textContent=compareReference?"返回教学图":"原稿对照";$("compareReference").setAttribute("aria-pressed",compareReference);paintComplete()};
$("closeDialog").onclick=()=>$("completeDialog").close();
// Redraw the exact same stage-eight vectors, enlarged, so the detail
// always matches the demonstrated figure. Hide the proportion axes here.
function paintHandDetail(){
 const lesson=LESSONS[7],detail=lesson.handDetail;if(!detail)return;
 const hc=$("handCanvas").getContext("2d"),w=hc.canvas.width,h=hc.canvas.height;
 hc.clearRect(0,0,w,h);hc.fillStyle="#fff";hc.fillRect(0,0,w,h);
 hc.font="600 18px 'Noto Sans SC','Microsoft YaHei','PingFang SC',sans-serif";
 hc.textAlign="center";hc.textBaseline="middle";hc.fillStyle="#6b645f";
 hc.fillText("画面左侧",w*.25,26);hc.fillText("画面右侧",w*.75,26);
 hc.strokeStyle="#e4dfda";hc.lineWidth=1;hc.beginPath();hc.moveTo(w/2,51);hc.lineTo(w/2,h-18);hc.stroke();
 const lengths=[detail.wristLeft,detail.wristRight].map((w,i)=>(detail.tipYs?.[i]??detail.tipY)-w[1]);
 const zoom=Math.min(4.6,(h-110)/Math.max(...lengths));
 [detail.wristLeft,detail.wristRight].forEach(([x,y],i)=>{
  const center=w*(i===0?.24:.76);
  hc.save();hc.beginPath();hc.rect(i*w/2+12,50,w/2-24,h-67);hc.clip();
  hc.translate(center,84);hc.scale(zoom,zoom);hc.translate(-x,-y);
  for(const a of lesson.actions)if(a.type==="stroke")paintAction(hc,{...a,w:a.w*((course==="dynamicMale"&&i===0)?.60:.73)});
  hc.restore();
 });
 $("handDetailTitle").textContent=COURSES[course].label+" · 手部局部放大";
}
$("showHandDetail").onclick=()=>{if(!LESSONS[7].handDetail)return;pause();paintHandDetail();$("handDialog").showModal()};
$("closeHandDetail").onclick=()=>$("handDialog").close();

$("zoom").onclick=()=>{
 const z=$("paperFrame").classList.toggle("zoomed");$("zoom").textContent=z?"×":"⛶";$("zoom").setAttribute("aria-label",z?"关闭放大画板":"放大画板");$("zoom").title=z?"关闭放大画板":"放大画板";
};
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("paperFrame").classList.contains("zoomed"))$("zoom").click()});
// Draw miniature versions of the existing lesson figures. The thumbnails
// are derived from the exact live lesson stroke data, not new figure assets.
function paintCourseThumbnails(){
 for(const button of document.querySelectorAll(".course-tab")){
  const preview=button.querySelector(".course-thumb");if(!preview)continue;
  const c=preview.getContext("2d"),w=preview.width,h=preview.height;
  c.clearRect(0,0,w,h);c.fillStyle="#f9f6ef";c.fillRect(0,0,w,h);
  const lessons=COURSES[button.dataset.course].lessons;
  c.save();c.translate(w/2,13);c.scale(.241,.241);c.translate(-625,-91);
  // A subtle study grid behind each exact figure.
  c.strokeStyle="#d8c4bb";c.lineWidth=2.5;
  for(let y=91;y<=991;y+=100){c.beginPath();c.moveTo(376,y);c.lineTo(874,y);c.stroke()}
  c.beginPath();c.rect(470,75,310,955);c.clip();
  for(let j=1;j<lessons.length;j++){
   if(j===6)continue;
   for(const a of lessons[j].actions){
    if(a.type!=="stroke"||a.guide)continue;
    paintAction(c,{...a,w:Math.max(a.w*1.6,3.2)});
   }
  }
  c.restore();
 }
}
paintCourseThumbnails();
updateCourseTabs();buildSteps();updateLesson();render();updatePlayback();
if(!matchMedia("(prefers-reduced-motion: reduce)").matches)start();else{seconds=LESSONS[current].duration;render();updatePlayback()}
