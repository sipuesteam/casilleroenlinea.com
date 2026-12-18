"use strict";
/* Casillero en Línea — lógica del sitio (sin frameworks).
   Funciones puras exportables para pruebas en Node. */
function toNum(v){var n=typeof v==="number"?v:parseFloat(String(v).replace(",","."));return isFinite(n)?n:NaN;}
function volumetricWeight(l,w,h,divisor){
  var L=toNum(l),W=toNum(w),H=toNum(h),D=toNum(divisor);
  if(!(L>0)||!(W>0)||!(H>0)||!(D>0))return NaN;
  if(L>10000||W>10000||H>10000)return NaN;
  return (L*W*H)/D;
}
function billableWeight(realKg,volKg){
  var r=toNum(realKg),v=toNum(volKg);
  var hasR=r>0,hasV=v>0;
  if(!hasR&&!hasV)return NaN;
  return Math.max(hasR?r:0,hasV?v:0);
}
function estimateCost(billableKg,ratePerKg,baseFee){
  var b=toNum(billableKg),r=toNum(ratePerKg),f=toNum(baseFee);
  if(!(b>0)||!(r>=0)||!(f>=0))return NaN;
  if(b>100000||r>100000||f>1000000)return NaN;
  return f+b*r;
}
function normalizeText(s){
  return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
}
function filterProhibited(items,query,category){
  var q=normalizeText(query),c=normalizeText(category);
  return (items||[]).filter(function(it){
    if(c&&c!=="todos"&&normalizeText(it.category)!==c)return false;
    if(!q)return true;
    var hay=normalizeText(it.name+" "+it.category+" "+(it.keywords||"")+" "+(it.note||""));
    return q.split(/\s+/).every(function(w){return hay.indexOf(w)!==-1;});
  });
}
function formatKg(n){return isFinite(n)?n.toFixed(2).replace(".",",")+" kg":"—";}
function formatMoney(n){return isFinite(n)?"$"+n.toFixed(2):"—";}

if(typeof module!=="undefined"&&module.exports){
  module.exports={volumetricWeight:volumetricWeight,billableWeight:billableWeight,estimateCost:estimateCost,normalizeText:normalizeText,filterProhibited:filterProhibited,formatKg:formatKg,formatMoney:formatMoney};
}

if(typeof document!=="undefined"){
document.addEventListener("DOMContentLoaded",function(){
  /* Tema */
  var root=document.documentElement;
  function applyTheme(t){root.setAttribute("data-theme",t);var b=document.getElementById("theme-toggle");if(b){b.setAttribute("aria-pressed",t==="dark"?"true":"false");b.textContent=t==="dark"?"Tema claro":"Tema oscuro";}}
  var saved=null;try{saved=localStorage.getItem("cel-theme");}catch(e){}
  applyTheme(saved||(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"));
  var tb=document.getElementById("theme-toggle");
  if(tb)tb.addEventListener("click",function(){var t=root.getAttribute("data-theme")==="dark"?"light":"dark";applyTheme(t);try{localStorage.setItem("cel-theme",t);}catch(e){}});

  /* Calculadora */
  var calc=document.getElementById("calc-form");
  if(calc){
    var out=function(id,v){var el=document.getElementById(id);if(el)el.textContent=v;};
    var run=function(){
      var g=function(id){var el=document.getElementById(id);return el?el.value:"";};
      var vol=volumetricWeight(g("c-l"),g("c-w"),g("c-h"),g("c-div"));
      var real=toNum(g("c-real"));
      var bill=billableWeight(real,vol);
      var cost=estimateCost(bill,g("c-rate"),g("c-base"));
      out("r-vol",formatKg(vol));out("r-real",real>0?formatKg(real):"—");
      out("r-bill",formatKg(bill));out("r-cost",formatMoney(cost));
      var msg=document.getElementById("r-msg");
      if(msg){
        if(!isFinite(bill))msg.textContent="Ingresa el peso real o las tres medidas (valores mayores que cero) para ver la estimación.";
        else if(isFinite(vol)&&isFinite(real)&&vol>real)msg.textContent="El peso volumétrico supera al peso real: se cobra por volumen.";
        else msg.textContent="Se cobra por el mayor entre peso real y peso volumétrico.";
      }
    };
    calc.addEventListener("input",run);calc.addEventListener("change",run);run();
  }

  /* Prohibidos: filtrar tarjetas del DOM */
  var search=document.getElementById("p-search");
  if(search){
    var cards=[].slice.call(document.querySelectorAll("[data-prohibited]"));
    var items=cards.map(function(el){return{name:el.getAttribute("data-name"),category:el.getAttribute("data-category"),keywords:el.getAttribute("data-keywords")||"",note:"",el:el};});
    var activeCat="todos";
    var count=document.getElementById("p-count");
    var apply=function(){
      var vis=filterProhibited(items,search.value,activeCat);
      items.forEach(function(it){it.el.style.display=vis.indexOf(it)!==-1?"":"none";});
      if(count)count.textContent=vis.length+" de "+items.length+" artículos";
      var empty=document.getElementById("p-empty");if(empty)empty.hidden=vis.length!==0;
    };
    search.addEventListener("input",apply);
    [].forEach.call(document.querySelectorAll("[data-filter]"),function(btn){
      btn.addEventListener("click",function(){
        activeCat=btn.getAttribute("data-filter");
        [].forEach.call(document.querySelectorAll("[data-filter]"),function(b){b.setAttribute("aria-pressed",b===btn?"true":"false");});
        apply();
      });
    });
    apply();
  }

  /* Prealerta: guardar local + copiar resumen */
  var pre=document.getElementById("pre-form");
  if(pre){
    var KEY="cel-prealertas";
    var load=function(){try{return JSON.parse(localStorage.getItem(KEY)||"[]");}catch(e){return[];}};
    var store=function(a){try{localStorage.setItem(KEY,JSON.stringify(a));}catch(e){}};
    var list=document.getElementById("pre-list");
    var render=function(){
      var a=load();list.innerHTML="";
      if(!a.length){list.innerHTML="<p class=\"muted\">Aún no tienes prealertas guardadas en este navegador.</p>";return;}
      a.forEach(function(it,i){
        var d=document.createElement("div");d.className="saved-item";
        var p=document.createElement("p");p.textContent=it.summary;d.appendChild(p);
        var b=document.createElement("button");b.type="button";b.className="btn btn-outline";b.textContent="Eliminar";
        b.setAttribute("aria-label","Eliminar prealerta "+(i+1));
        b.addEventListener("click",function(){var x=load();x.splice(i,1);store(x);render();});
        d.appendChild(b);list.appendChild(d);
      });
    };
    pre.addEventListener("submit",function(ev){
      ev.preventDefault();
      var g=function(id){var el=document.getElementById(id);return el?el.value.trim():"";};
      var summary="Prealerta Casillero en Línea — Tienda: "+g("f-tienda")+" | Rastreo tienda: "+g("f-tracking")+" | Descripción: "+g("f-desc")+" | Valor declarado (USD): "+g("f-valor")+" | Peso estimado (kg): "+g("f-peso")+" | Ciudad destino: "+g("f-ciudad");
      var a=load();a.unshift({summary:summary,at:new Date().toISOString()});store(a);render();
      var box=document.getElementById("pre-summary");box.value=summary;
      document.getElementById("pre-status").textContent="Prealerta guardada en este navegador. Copia el resumen y compártelo con el operador por el canal que te indique.";
    });
    var copy=document.getElementById("pre-copy");
    if(copy)copy.addEventListener("click",function(){
      var box=document.getElementById("pre-summary");box.select();
      var done=function(){document.getElementById("pre-status").textContent="Resumen copiado al portapapeles.";};
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(box.value).then(done,function(){document.execCommand("copy");done();});}
      else{document.execCommand("copy");done();}
    });
    render();
  }

  /* Rastreo de demostración */
  var track=document.getElementById("track-form");
  if(track){
    track.addEventListener("submit",function(ev){
      ev.preventDefault();
      var code=document.getElementById("t-code").value.trim();
      var box=document.getElementById("track-result");
      box.hidden=false;
      document.getElementById("track-code-echo").textContent=code||"(sin código)";
      box.scrollIntoView({block:"nearest"});
    });
  }

  /* Service worker: sin recarga en la primera instalación */
  if("serviceWorker" in navigator){
    window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){});});
  }
});
}

/* VoiceFlow chat widget loader (2026-12-18) */
(function(){if(window.__vfChatLoader)return;window.__vfChatLoader=true;var s=document.createElement("script");s.src="/assets/chat-widget.js?v=1";s.defer=true;(document.body||document.documentElement).appendChild(s);})();
