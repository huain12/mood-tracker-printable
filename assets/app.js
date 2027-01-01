
(function(){
"use strict";
var SMARTLINK="https://asiafilm.org/4/a94b6b0340372cd20a1033f086a19c17";
var THEMES={
 mosaic:{bg:"#fdf6ec",head:"#7c3aed",ink:"#33241a",soft:"#f3e8d8",grid:"#e3d2ba",colors:["#2fbf71","#8fd14f","#ffc53d","#ff9f45","#ef476f"]},
 pastel:{bg:"#fdf4f8",head:"#c2587e",ink:"#47263a",soft:"#f9e4ee",grid:"#efcadd",colors:["#7fd8be","#b8e986","#ffe29a","#ffc4a3","#f7a8b8"]},
 sunset:{bg:"#fff4e8",head:"#b23a48",ink:"#40201c",soft:"#fbe3d3",grid:"#f0c9ae",colors:["#ffd166","#ffb35c","#ff8c69","#ef6f6c","#b23a48"]},
 ocean:{bg:"#eef7fb",head:"#1565a6",ink:"#12324a",soft:"#ddeef7",grid:"#bcd9ea",colors:["#06d6a0","#4cc9f0","#ffd166","#f2994a","#6a4c93"]}
};
var PRESETS={
 classic:["Great","Good","Okay","Low","Rough"],
 energy:["Full of energy","Steady","Tired","Drained","Exhausted"],
 school:["Loved it","Good day","Fine","Hard day","Really hard"]
};
function legendLabels(vals){return vals.map(function(v,i){return (v||"").trim()||("Mood "+(i+1));});}

/* ---- shared helpers ---- */
function $(id){return document.getElementById(id);}
function esc(s){return String(s==null?"":s);}
function rr(ctx,x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function fitText(ctx,text,maxW,base,weight,family){var s=base;ctx.font=weight+" "+s+"px "+family;while(ctx.measureText(text).width>maxW&&s>11){s-=2;ctx.font=weight+" "+s+"px "+family;}return s;}
function daysInMonth(y,m){return new Date(y,m+1,0).getDate();}
function monthName(m){return ["January","February","March","April","May","June","July","August","September","October","November","December"][m];}
function paperDims(landscape){var p=$("paper")?$("paper").value:"letter";if(landscape)return p==="a4"?[1123,794]:[1100,850];return p==="a4"?[794,1123]:[850,1100];}
var pendingDownload=null;
function loadGateAd(){var el=document.getElementById('gateAdSlot');if(!el)return;el.innerHTML='<div class="ad-label">Advertisement</div>';window.atOptions={key:'be7ffe4332e1e87ba5976d1004d75a06',format:'iframe',height:250,width:300,params:{}};var s=document.createElement('script');s.src='https://www.highperformanceformat.com/be7ffe4332e1e87ba5976d1004d75a06/invoke.js';el.appendChild(s);}
function openGate(kind){loadGateAd();pendingDownload=kind;$("gateModal").classList.add("open");$("gateStep2").disabled=true;$("gateStep2").textContent="Step 2: Download "+kind.toUpperCase();}
function closeGate(){$("gateModal").classList.remove("open");pendingDownload=null;}
function fileBase(){var el=$("fileName");var v=el?el.value:"";return (v||"mood-tracker-printable").trim().toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"mood-tracker-printable";}
function doDownload(){
 var cv=$("chart");
 if(pendingDownload==="png"){
   cv.toBlob(function(b){var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=fileBase()+".png";a.click();setTimeout(function(){URL.revokeObjectURL(a.href);},4000);},"image/png");
 }else if(window.jspdf&&window.jspdf.jsPDF){
   var land=cv.width>cv.height;var fmt=($("paper")&&$("paper").value==="a4")?"a4":"letter";
   var doc=new window.jspdf.jsPDF({orientation:land?"landscape":"portrait",unit:"mm",format:fmt});
   var pw=doc.internal.pageSize.getWidth(),ph=doc.internal.pageSize.getHeight();
   var scale=Math.min((pw-16)/cv.width,(ph-16)/cv.height);
   var w=cv.width*scale,h=cv.height*scale;
   doc.addImage(cv.toDataURL("image/png"),"PNG",(pw-w)/2,(ph-h)/2,w,h);
   doc.save(fileBase()+".pdf");
 }else{printChart();}
 closeGate();
}
function printChart(){
 var cv=$("chart");var w=window.open("","_blank");
 if(!w){window.print();return;}
 w.document.write("<html><head><title>"+document.title+"</title><style>@page{size:"+(cv.width>cv.height?"landscape":"portrait")+";margin:8mm}body{margin:0}img{width:100%}</style></head><body><img src='"+cv.toDataURL("image/png")+"' onload='setTimeout(function(){window.print()},200)'></body></html>");
 w.document.close();
}
function saveInputs(){try{var d={};document.querySelectorAll(".controls input,.controls select,.controls textarea").forEach(function(el){if(el.id)d[el.id]=el.type==="checkbox"?el.checked:el.value;});localStorage.setItem("moodmosaic_v1",JSON.stringify(d));}catch(e){}}
function loadInputs(){try{var d=JSON.parse(localStorage.getItem("moodmosaic_v1")||"null");if(!d)return;Object.keys(d).forEach(function(id){var el=$(id);if(!el)return;if(el.type==="checkbox")el.checked=!!d[id];else el.value=d[id];});}catch(e){}}
function initTool(draw){
 loadInputs();draw();
 document.querySelectorAll(".controls input,.controls select,.controls textarea").forEach(function(el){
   el.addEventListener("input",function(){saveInputs();draw();});
   el.addEventListener("change",function(){saveInputs();draw();});
 });
 document.querySelectorAll("[data-preset]").forEach(function(b){b.addEventListener("click",function(){applyPreset(b.dataset.preset);saveInputs();draw();});});
 $("btnPrint").addEventListener("click",printChart);
 $("btnPdf").addEventListener("click",function(){openGate("pdf");});
 $("btnPng").addEventListener("click",function(){openGate("png");});
 $("gateStep1").addEventListener("click",function(){window.open(SMARTLINK,"_blank","noopener");$("gateStep2").disabled=false;});
 $("gateStep2").addEventListener("click",doDownload);
 $("gateClose").addEventListener("click",closeGate);
 $("gateModal").addEventListener("click",function(e){if(e.target===this)closeGate();});
}

function applyPreset(name){var p=PRESETS[name];if(!p)return;
 for(var i=0;i<5;i++)$("mood"+(i+1)).value=p[i];}
function heartPath(ctx,cx,cy,r){ctx.beginPath();ctx.moveTo(cx,cy+r*0.85);
 ctx.bezierCurveTo(cx-r*1.35,cy,cx-r*0.7,cy-r*1.05,cx,cy-r*0.32);
 ctx.bezierCurveTo(cx+r*0.7,cy-r*1.05,cx+r*1.35,cy,cx,cy+r*0.85);ctx.closePath();}
function draw(){
 var cv=$("chart");if(!cv)return;
 var dims=paperDims(false);cv.width=dims[0];cv.height=dims[1];
 var ctx=cv.getContext("2d"),W=cv.width,H=cv.height;
 var t=THEMES[$("themeSel").value]||THEMES.mosaic;
 var month=parseInt($("month").value,10),year=parseInt($("year").value,10)||2027;
 var days=daysInMonth(year,month);
 var labels=legendLabels([1,2,3,4,5].map(function(i){return $("mood"+i).value;}));
 var shape=$("shape").value;
 ctx.fillStyle=t.bg;ctx.fillRect(0,0,W,H);
 ctx.textAlign="center";
 var name=($("name").value||"").trim();
 var title=(name?name+"'s mood":"Mood tracker")+" — "+monthName(month)+" "+year;
 ctx.fillStyle=t.head;
 fitText(ctx,title,W-100,48,"900","Verdana,Geneva,sans-serif");
 ctx.fillText(title,W/2,84);
 ctx.fillStyle=t.ink;ctx.font="700 25px Verdana,Geneva,sans-serif";
 ctx.fillText("Color one shape each day with the color that matches your mood",W/2,126);
 /* legend */
 var lx=54,lw=(W-108)/5,ly=152;
 labels.forEach(function(lab,i){
   var cx=lx+lw*i+lw/2;
   ctx.fillStyle=t.colors[i];
   if(shape==="square"){rr(ctx,cx-21,ly,42,42,9);ctx.fill();}
   else if(shape==="heart"){heartPath(ctx,cx,ly+22,24);ctx.fill();}
   else{ctx.beginPath();ctx.arc(cx,ly+21,22,0,7);ctx.fill();}
   ctx.fillStyle=t.ink;
   fitText(ctx,lab,lw-10,24,"800","Verdana,Geneva,sans-serif");
   ctx.fillText(lab,cx,ly+76);
 });
 /* calendar grid: 7 columns, weeks as rows */
 var firstDow=new Date(year,month,1).getDay();
 var weeks=Math.ceil((firstDow+days)/7);
 var gx=54,gw=W-108,gy=272;
 var cellW=gw/7,cellH=Math.min(128,(H-gy-120)/weeks);
 var dow=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
 ctx.font="900 23px Verdana,Geneva,sans-serif";ctx.fillStyle=t.head;
 dow.forEach(function(d,i){ctx.fillText(d,gx+cellW*i+cellW/2,gy-12);});
 for(var d=1;d<=days;d++){
   var idx=firstDow+d-1,col=idx%7,row=Math.floor(idx/7);
   var cx=gx+col*cellW+cellW/2,cy=gy+row*cellH+cellH/2;
   var r=Math.min(cellW,cellH)*0.34;
   ctx.strokeStyle=t.head;ctx.lineWidth=3.5;
   ctx.fillStyle="#ffffff";
   if(shape==="square"){rr(ctx,cx-r,cy-r,r*2,r*2,12);ctx.fill();ctx.stroke();}
   else if(shape==="heart"){heartPath(ctx,cx,cy,r*1.15);ctx.fill();ctx.stroke();}
   else{ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();ctx.stroke();}
   ctx.fillStyle=t.ink;ctx.font="900 26px Verdana,Geneva,sans-serif";
   ctx.fillText(String(d),cx,cy+9);
 }
 var fy=gy+weeks*cellH+48;
 ctx.fillStyle=t.ink;ctx.font="700 24px Verdana,Geneva,sans-serif";
 ctx.fillText("Best day this month: __________    What helped most: __________",W/2,fy);
 ctx.font="italic 22px Verdana,Geneva,sans-serif";ctx.fillStyle=t.head;
 ctx.fillText("Every color belongs in the mosaic.",W/2,H-32);
}
if(typeof document!=="undefined"){document.addEventListener("DOMContentLoaded",function(){
 var now=new Date();var m=$("month"),y=$("year");
 if(m&&!localStorage.getItem("moodmosaic_v1")){m.value=String(now.getMonth());y.value=now.getFullYear();}
 initTool(draw);});}
if(typeof module!=="undefined"&&module.exports){module.exports={daysInMonth:daysInMonth,legendLabels:legendLabels};}
})();
