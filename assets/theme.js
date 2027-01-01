
(function(){try{var t=localStorage.getItem("moodmosaic_theme");if(t)document.documentElement.dataset.theme=t;}catch(e){}
document.addEventListener("DOMContentLoaded",function(){var b=document.getElementById("themeBtn");if(!b)return;
function label(){b.textContent=document.documentElement.dataset.theme==="dark"?"☀ Light":"🌙 Dark";}label();
b.addEventListener("click",function(){var d=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=d;try{localStorage.setItem("moodmosaic_theme",d);}catch(e){}label();});});})();
