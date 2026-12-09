/* Интерфейс макета. Данные загружает storage.js из учётной записи. */


var CATS={
  med:{name:"Медоборудование",c:"#14b8a6"},
  cons:{name:"Расходники",c:"#a78bfa"},
  el:{name:"Электроника",c:"#60a5fa"},
  home:{name:"Хозяйственное",c:"#f59e0b"},
  other:{name:"Прочее",c:"#9ca3af"}
};
var STATES={
  working:{name:"Исправно"},
  repair:{name:"Требует ремонта"},
  irreparable:{name:"Неремонтопригодно"},
  obsolete:{name:"Устарело"}
};
/* Иконки для заглушки «нет фото» — своя для каждой категории */
var ICONS={
  med:'<path d="M6 3v6a5 5 0 0 0 10 0V3"/><path d="M11 14v2a5 5 0 0 0 10 0v-2"/><circle cx="21" cy="12" r="2"/>',
  cons:'<path d="M9 3h6M10 3v13a2 2 0 0 0 4 0V3"/><path d="M10 10h4"/>',
  el:'<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
  home:'<path d="M14 3l-4 9M7 12h8l2 9H5z"/><path d="M9 16v5M13 16v5"/>',
  other:'<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>'
};
var PKEY="sklad_photos";
var photos={};try{photos=JSON.parse(warehouseStorage.getItem(PKEY)||"{}")}catch(e){}

var items=[];

function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function fmtD(s){var p=s.split("-");return p[2]+"."+p[1]+"."+p[0]}
function daysLeft(s){var p=s.split("-"),t=new Date();t=new Date(t.getFullYear(),t.getMonth(),t.getDate());return Math.round((new Date(+p[0],+p[1]-1,+p[2])-t)/864e5)}
function dn(n){var a=n%10,b=n%100;return n+" "+(a===1&&b!==11?"день":a>=2&&a<=4&&(b<12||b>14)?"дня":"дней")}
function expBadge(it){
  if(it.cat!=="cons"||!it.exp)return"";
  var d=daysLeft(it.exp),t=fmtD(it.exp);
  if(d<0)return'<span class="badge">'+ICO.stop+'Просрочено</span><span class="edate">'+dn(-d)+' назад</span>';
  if(d===0)return'<span class="badge b-warn">'+ICO.clock+'Последний день</span><span class="edate">до '+t+'</span>';
  if(d<=30)return'<span class="badge b-warn">'+ICO.clock+'Истекает через '+dn(d)+'</span><span class="edate">до '+t+'</span>';
  return'<span class="badge b-ok">'+ICO.ok+'Годен до '+t+'</span>';
}
function expInfo(it){
  if(it.cat!=="cons"||!it.exp)return"";
  var d=daysLeft(it.exp),t=fmtD(it.exp);
  if(d<0)return'<span class="bad">Просрочено</span>';
  if(d===0)return'<span class="warn">Последний день</span>';
  if(d<=30)return'<span class="warn">Истекает через '+dn(d)+'</span>';
  return'<span class="ok">Годен</span>';
}
function stub(cat){
  return'<div class="stub"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+ICONS[cat]+'</svg>Нет фото</div>';
}
var ICO={
  trash:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  minus:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  plus:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  more:'<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>',
  cam:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  out:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/></svg>',
  check:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 13l2 2 4-4"/></svg>',
  pin:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  tag:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/></svg>',
  cart:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.5 11h10L20 7H6.5"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/></svg>',
  qr:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/></svg>',
  down:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M4 21h16"/></svg>',
  info:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  sort:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 20V4M4 8l4-4 4 4M16 4v16M12 16l4 4 4-4"/></svg>',
  sliders:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/></svg>',
  chev:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  x:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  stop:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/></svg>',
  clock:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  ok:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  pm:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M7 3v8M3 7h8M14 19h7M19 4L5 20"/></svg>',
  hist:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>',
  pen:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  bolt:'<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>'
  ,whatsapp:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4A8 8 0 1 1 20 11.5z"/><path d="M8.5 8.5c.3-.6.7-.7 1-.7h.5c.2 0 .4.1.5.4l.6 1.4c.1.2.1.4-.1.6l-.6.7c.5 1 1.3 1.8 2.4 2.3l.7-.6c.2-.2.4-.2.6-.1l1.4.6c.3.1.4.3.4.5v.5c0 .3-.1.7-.7 1-1 .4-2.2.1-3.6-.7-1.3-.8-2.4-1.9-3.1-3.1-.8-1.4-1.1-2.6-.7-3.6z"/></svg>'
};

function card(it){
  var ph=photos[it.name];
  var low="";
  return'<div class="item'+(it.qty===0?" zero":"")+'" data-id="'+it.id+'">'
   +'<div class="ph" style="--c:'+CATS[it.cat].c+'">'
     +'<input type="checkbox" class="cb" data-a="sel"'+(it.sel?" checked":"")+' aria-label="Выбрать">'
     +(ph?'<img src="'+ph+'" alt="">':stub(it.cat))
   +'</div>'
   +'<div class="body">'
     +'<div class="top"><button type="button" class="name" data-a="more">'+esc(it.name)+'</button><button class="more" data-a="more" aria-label="Ещё">'+ICO.more+'</button></div>'
     +'<div class="cat">'+CATS[it.cat].name+'</div>'
     +(expBadge(it)?'<div class="meta">'+expBadge(it)+'</div>':'')
     
     +'<div class="acts">'
       +'<button class="qbtn'+(it.qty===0?" zero":"")+'" data-a="qty" title="Пополнить остаток">'+ICO.plus+'<span>'+it.qty+' шт</span></button>'
       +'<button class="main-btn" data-a="edit">Изменить</button>'
     +'</div>'
   +'</div></div>';
}
function render(){
  var tot=items.reduce(function(a,i){return a+i.qty},0);
  document.getElementById("sum").textContent=items.length+" поз. · "+tot+" шт";
  document.getElementById("qclear").hidden=!document.getElementById("q").value;
  renderPills();
  var v=visible();
  document.getElementById("list").innerHTML=v.map(card).join("")||'<div class="empty">Ничего не найдено</div>';
  var all=document.getElementById("all");
  all.checked=v.length>0&&v.every(function(i){return i.sel});
  var s=items.filter(function(i){return i.sel}).length;
  document.getElementById("selc").textContent=s?"Выбрано "+s:"Отметьте позиции галочкой";
  document.querySelector(".wrap").classList.toggle("bulkon",s>0);document.body.classList.toggle("bulkon",s>0);
  var dock=document.getElementById("dock");
  if(!s){dock.innerHTML="";return}
  var sq=items.filter(function(i){return i.sel}).reduce(function(a,i){return a+i.qty},0);
  dock.innerHTML='<div class="bulk"><div class="bhead"><b>Выбрано '+s+'</b><span>· '+sq+' шт</span><button data-b="clear">Снять выделение</button></div><div class="bacts">'
   +'<button class="pri" data-b="off">'+ICO.out+'Списать / выдать</button>'
   +'<button data-b="inv">'+ICO.check+'Инвента&shy;ризация</button>'
   +'<button data-b="whatsapp">'+ICO.whatsapp+'WhatsApp</button>'
   +'<button data-b="cat">'+ICO.tag+'Категория</button>'
   +'<button data-b="lab" class="soon">'+ICO.qr+'Этикетки<i>скоро</i></button>'
   +'<button data-b="exp">'+ICO.down+'Экспорт</button>'
   +'<button class="red" data-b="del">'+ICO.trash+'Удалить</button>'
   +'</div></div>';
}
function byId(id){for(var i=0;i<items.length;i++)if(items[i].id===id)return items[i]}
var tt;function toast(t){var el=document.getElementById("toast");el.textContent=t;el.classList.add("on");clearTimeout(tt);tt=setTimeout(function(){el.classList.remove("on")},1800)}

var photoFor=null;
document.getElementById("list").addEventListener("click",function(e){
  var el=e.target.closest("[data-a]");if(!el)return;
  var it=byId(+el.closest(".item").dataset.id),a=el.dataset.a;
  if(a==="sel"){it.sel=el.checked;render();return}
  if(a==="toggle"){it.expanded=it.expanded===false;render();return}
  if(a==="addinside"){openCreate(it.id);return}
  if(a==="qty"){openQty(it);return}
  else if(a==="edit"){openEdit(it);return}
  else if(a==="more"){openActions(it);return}
  render();
});
document.getElementById("file").addEventListener("change",function(e){
  var f=e.target.files[0];e.target.value="";if(!f||!photoFor)return;
  var img=new Image(),url=URL.createObjectURL(f),it=photoFor;
  img.onload=function(){
    var W=280,H=350,c=document.createElement("canvas");c.width=W;c.height=H;
    var s=Math.max(W/img.width,H/img.height),w=img.width*s,h=img.height*s;
    c.getContext("2d").drawImage(img,(W-w)/2,(H-h)/2,w,h);
    var du=c.toDataURL("image/jpeg",.82);URL.revokeObjectURL(url);
    if(it==="draft"){draft.photo=du;drawEdit();return}
    photos[it.name]=du;
    try{warehouseStorage.setItem(PKEY,JSON.stringify(photos))}catch(err){toast("Не хватило места для фото")}
    render();
  };
  img.src=url;
});
document.getElementById("q").addEventListener("input",render);
function finishInputAction(e){
  if(e.defaultPrevented||e.isComposing||e.keyCode===229||e.key!=="Enter"||e.shiftKey||e.ctrlKey||e.altKey||e.metaKey)return;
  var input=e.target;
  if(!input.matches('#q,input[enterkeyhint="done"]'))return;
  e.preventDefault();
  if(input.id==="q")render();
  // Finish typing only: saving/issuing stock still requires its explicit button.
  input.blur();
}
document.addEventListener("keydown",finishInputAction);
function scrollActionRow(e){
  if(e.ctrlKey||e.shiftKey||e.deltaX||!e.deltaY||!e.cancelable)return;
  var row=e.target.closest(".chips,.bacts");
  if(!row)return;
  var max=row.scrollWidth-row.clientWidth;
  if(max<=0)return;
  var unit=e.deltaMode===1?16:e.deltaMode===2?row.clientWidth:1;
  row.scrollLeft+=e.deltaY*unit;
  e.preventDefault();
}
document.addEventListener("wheel",scrollActionRow,{passive:false});
document.getElementById("qclear").addEventListener("click",function(){
  var q=document.getElementById("q");q.value="";q.focus();render();
});
document.getElementById("all").addEventListener("change",function(e){visible().forEach(function(i){i.sel=e.target.checked});render()});


/* ---------- Окно «Изменить» ---------- */
var sheet=document.getElementById("sheet"),sbox=document.getElementById("sbox"),draft=null,editIt=null;
/* One viewport/scroll policy for every sheet, including dynamically redrawn forms. */
(function initFormViewport(){
  var root=document.documentElement,vv=window.visualViewport,frame=0,revealPending=false;
  var mobileInput=window.matchMedia("(pointer: coarse) and (hover: none)");
  function isTextEntry(el){
    return el&&el.matches('textarea,input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=button]):not([type=submit]):not([type=hidden])')&&!el.disabled&&!el.readOnly;
  }
  function setPx(el,name,value){
    var next=Math.round(value)+"px";
    if(el.style.getPropertyValue(name)!==next)el.style.setProperty(name,next);
  }
  function schedule(reveal){
    revealPending=revealPending||reveal;
    if(!frame)frame=requestAnimationFrame(update);
  }
  function update(){
    frame=0;
    var reveal=revealPending;revealPending=false;
    // Pinch zoom must remain native; don't resize the dialog to a zoomed viewport.
    var viewport=mobileInput.matches?vv:null;
    var unzoomed=!viewport||Math.abs(viewport.scale-1)<.05;
    var height=viewport&&unzoomed?viewport.height:window.innerHeight;
    var top=viewport&&unzoomed?viewport.offsetTop:0;
    setPx(root,"--viewport-height",height);
    setPx(root,"--viewport-top",top);
    var active=document.activeElement;
    var textEntry=isTextEntry(active);
    var typing=textEntry&&mobileInput.matches;
    root.classList.toggle("input-active",!!typing);
    if(sheet.hidden){setPx(sbox,"--sheet-scroll-tail",0);return}
    var menus=Array.from(sbox.querySelectorAll(".choice-menu")).filter(function(menu){return!menu.hidden&&menu.childElementCount>0});
    var bounds=sbox.getBoundingClientRect();
    var tail=typing?24:0;
    menus.forEach(function(menu){
      var anchor=menu.closest(".choice-anchor");
      var control=anchor&&anchor.querySelector("input,button");
      var rect=control?control.getBoundingClientRect():null;
      if(menu.popover){
        if(rect&&menu.matches(":popover-open"))positionChoiceOverlay(menu,rect);
        return;
      }
      if(!mobileInput.matches&&rect){
        var above=rect.top-bounds.top-12,below=bounds.bottom-rect.bottom-12;
        var upward=below<180&&above>below;
        menu.classList.toggle("choice-menu-up",upward);
        setPx(menu,"max-height",Math.max(32,Math.min(180,upward?above:below)));
        return;
      }
      menu.classList.toggle("choice-menu-up",false);
      var controlHeight=rect?rect.height:46;
      // Short landscape screens still get a usable list, with its own scrolling.
      var limit=Math.max(32,Math.min(180,sbox.clientHeight-controlHeight-32));
      setPx(menu,"max-height",limit);
      // Absolute popups stay overlays. This reserve makes their bottom reachable
      // by scrolling the FORM, even when the input is its last field.
      tail=Math.max(tail,menu.offsetHeight+12);
    });
    setPx(sbox,"--sheet-scroll-tail",tail);
    if(!mobileInput.matches||!reveal||!unzoomed||!active||!sbox.contains(active))return;
    if(!textEntry&&!active.closest(".choice-anchor"))return;
    var target=active.getBoundingClientRect();
    var anchor=active.closest(".choice-anchor"),popup=anchor&&anchor.querySelector(".choice-menu");
    if(popup&&popup.popover)return;
    var start=target.top,end=target.bottom;
    if(popup&&!popup.hidden&&popup.childElementCount){
      var control=anchor.querySelector("input,button");
      start=control.getBoundingClientRect().top;end=popup.getBoundingClientRect().bottom;
    }
    var visibleTop=Math.max(bounds.top,top)+12;
    var visibleBottom=Math.min(bounds.bottom,top+height)-12;
    // Only react to focus/content/viewport changes, never to the user's scrolling.
    if(start<visibleTop)sbox.scrollTop+=start-visibleTop;
    else if(end>visibleBottom)sbox.scrollTop+=Math.min(end-visibleBottom,start-visibleTop);
  }
  document.addEventListener("focusin",function(){schedule(true)});
  document.addEventListener("focusout",function(){schedule(false)});
  sbox.addEventListener("input",function(){schedule(true)});
  sbox.addEventListener("scroll",function(){schedule(false)},{passive:true});
  window.addEventListener("resize",function(){schedule(true)},{passive:true});
  if(vv){
    vv.addEventListener("resize",function(){schedule(true)},{passive:true});
    vv.addEventListener("scroll",function(){schedule(false)},{passive:true});
  }
  new MutationObserver(function(){schedule(true)}).observe(sbox,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","aria-expanded"]});
  new MutationObserver(function(){schedule(true)}).observe(sheet,{attributes:true,attributeFilter:["hidden","class"]});
  schedule(false);
})();
function openEdit(it){
  clearTimeout(window._sht);
  editIt=it;
  draft={name:it.name,cat:it.cat,qty:it.qty,exp:it.exp,photo:photos[it.name]||"",confirm:false};
  sheet.hidden=false;document.body.style.overflow="hidden";
  drawEdit();
  requestAnimationFrame(function(){sheet.classList.add("on")});
}
function closeEdit(){
  sbox.onclick=null;
  var overlay=sbox.querySelector("[popover]:popover-open");
  if(overlay)overlay.hidePopover();
  if(sbox.contains(document.activeElement))document.activeElement.blur();
  sheet.classList.remove("on");document.body.style.overflow="";
  window._sht=setTimeout(function(){sheet.hidden=true},200);
}
function nameErr(){
  var n=draft.name.trim();
  if(!n)return"Введите название";
  if(items.some(function(o){return o!==editIt&&o.name.toLowerCase()===n.toLowerCase()}))return"Позиция с таким названием уже есть";
  return"";
}
function changed(){
  return draft.name.trim()!==editIt.name||draft.cat!==editIt.cat||(draft.cat==="cons"?draft.exp:"")!==(editIt.cat==="cons"?editIt.exp:"")||draft.photo!==(photos[editIt.name]||"");
}
function drawEdit(){
  var d=draft,err=nameErr();
  var cats="";Object.keys(CATS).forEach(function(k){
    cats+='<button type="button" data-c="'+k+'" class="'+(d.cat===k?"on":"")+'">'+CATS[k].name+'</button>';
  });
  sbox.innerHTML='<div class="grab"></div>'
   +'<div class="shead"><h2 id="sh2">Редактирование</h2><button class="x" id="ex" aria-label="Закрыть"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'
   +'<div class="ephoto"><div class="ph">'+(d.photo?'<img src="'+d.photo+'" alt="">':stub(d.cat))+'</div>'
     +'<div class="pbtns"><button class="sbtn" id="ephoto">'+ICO.cam+(d.photo?"Заменить фото":"Добавить фото")+'</button>'
     +'<button class="sbtn red" id="enophoto"'+(d.photo?"":" disabled")+'>Убрать фото</button></div></div>'
   +'<div class="fld"><label for="en">Название</label><textarea autocomplete="off" class="inp'+(err?" err":"")+'" id="en" rows="2" maxlength="120">'+esc(d.name)+'</textarea>'
     +'<div class="hint'+(err?" err":"")+'"><span>'+(err||"Главное, что видно в списке")+'</span><span>'+d.name.length+'/120</span></div></div>'
   +'<div class="fld"><span class="flab">Категория</span><div class="cats" id="ecats">'+cats+'</div></div>'
   +'<div class="readonly-qty"><b>Количество: '+editIt.qty+' шт</b><span>Изменяется через отдельную кнопку «Изменить количество»</span></div>'
   +(d.cat==="cons"?'<div class="fld"><label for="ed">Годен до</label><input autocomplete="off" class="inp" type="date" id="ed" value="'+d.exp+'">'
     +'<div class="was" id="edi">'+(d.exp?expInfo({cat:"cons",exp:d.exp}):"Не указан")+'</div></div>':'')
   +(d.confirm?'<div class="confirm">Удалить «'+esc(editIt.name)+'» со склада? Отменить это будет нельзя.<div class="cb2"><button class="no" id="cno">Оставить</button><button class="yes" id="cyes">Удалить</button></div></div>':'')
   +'<div class="sfoot"><button class="del" id="edel" aria-label="Удалить позицию">'+ICO.trash+'</button><button class="save" id="esave"'+(err||!changed()?" disabled":"")+'>Сохранить</button></div>';

  var en=document.getElementById("en");
  en.oninput=function(){d.name=en.value.replace(/\n/g," ");var e=nameErr();
    en.classList.toggle("err",!!e);var h=en.nextElementSibling;h.classList.toggle("err",!!e);
    h.firstChild.textContent=e||"Главное, что видно в списке";h.lastChild.textContent=d.name.length+"/120";
    document.getElementById("esave").disabled=!!e||!changed();};
  document.getElementById("ecats").onclick=function(e){var b=e.target.closest("[data-c]");if(b){d.cat=b.dataset.c;drawEdit()}};
  var ed=document.getElementById("ed");if(ed)ed.onchange=function(){d.exp=ed.value;drawEdit()};
  document.getElementById("ephoto").onclick=function(){photoFor="draft";document.getElementById("file").click()};
  document.getElementById("enophoto").onclick=function(){d.photo="";drawEdit()};
  document.getElementById("ex").onclick=closeEdit;
  document.getElementById("edel").onclick=function(){d.confirm=true;drawEdit();sbox.scrollTop=sbox.scrollHeight};
  var cy=document.getElementById("cyes");if(cy){cy.onclick=function(){items=items.filter(function(o){return o!==editIt});closeEdit();render();toast("Позиция удалена")};
    document.getElementById("cno").onclick=function(){d.confirm=false;drawEdit()};}
  document.getElementById("esave").onclick=function(){
    if(nameErr()||!changed())return;
    var old=editIt.name;
    if(old!==d.name.trim()){delete photos[old]}
    editIt.name=d.name.trim();editIt.cat=d.cat;editIt.qty=d.qty;editIt.exp=d.cat==="cons"?d.exp:"";
    if(d.photo)photos[editIt.name]=d.photo;else delete photos[editIt.name];
    try{warehouseStorage.setItem(PKEY,JSON.stringify(photos))}catch(err){}
    closeEdit();render();toast("Сохранено");
  };
}
sheet.addEventListener("mousedown",function(e){if(e.target===sheet)closeEdit()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!sheet.hidden)closeEdit()});


/* ---------- Тема ---------- */
var SUN='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
var MOON='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
function themeBtn(){var dark=document.documentElement.getAttribute("data-theme")==="dark",b=document.getElementById("theme");
  b.innerHTML=dark?SUN:MOON;b.title=dark?"Светлая тема":"Тёмная тема";b.setAttribute("aria-label",b.title)}
document.getElementById("theme").addEventListener("click",function(){
  var next=document.documentElement.getAttribute("data-theme")==="dark"?"light":"dark";
  document.documentElement.setAttribute("data-theme",next);
  try{warehouseStorage.setItem("sklad_theme",next)}catch(e){}
  themeBtn();
});
themeBtn();

/* ---------- Сортировка и фильтры (пилюли под поиском) ---------- */
var SORTS=[["az","По названию, А → Я"],["za","По названию, Я → А"],["qd","Сначала больше штук"],["qa","Сначала меньше штук"],["cat","По категориям"],["exp","По сроку годности"]];
var STOCKS=[["all","Любой"],["zero","Нет в наличии"],["has","Есть в наличии"]];
var EXPS=[["all","Любой"],["bad","Просрочено"],["soon","Истекает за 30 дней"],["okk","В норме"]];
var F={sort:"az",cats:[],stock:"all",exp:"all",state:"all"};
function onlyCategory(f,key){return f.cats.length===1&&f.cats[0]===key}
function expState(i){if(i.cat!=="cons"||!i.exp)return"";var d=daysLeft(i.exp);return d<0?"bad":d<=30?"soon":"okk"}
function match(i,f){
  if(f.cats.length&&f.cats.indexOf(i.cat)<0)return false;
  if(f.stock==="low"&&i.qty!==1)return false;
  if(f.stock==="zero"&&i.qty!==0)return false;
  if(f.stock==="has"&&i.qty<1)return false;
  if(f.exp!=="all"&&expState(i)!==f.exp)return false;
  if(f.state!=="all"&&normalizeState(i.state)!==f.state)return false;
  return true;
}
function sortFn(m){
  var nm=function(a,b){return a.name.localeCompare(b.name,"ru")},ci=Object.keys(CATS);
  return function(a,b){
    if(m==="za")return nm(b,a);
    if(m==="qd")return b.qty-a.qty||nm(a,b);
    if(m==="qa")return a.qty-b.qty||nm(a,b);
    if(m==="cat")return ci.indexOf(a.cat)-ci.indexOf(b.cat)||nm(a,b);
    if(m==="exp"){var x=a.cat==="cons"&&a.exp?a.exp:"9",y=b.cat==="cons"&&b.exp?b.exp:"9";return x<y?-1:x>y?1:nm(a,b)}
    return nm(a,b);
  };
}
function visible(f){
  f=f||F;var q=document.getElementById("q").value.trim().toLowerCase();
  return items.filter(function(i){return match(i,f)&&(!q||i.name.toLowerCase().indexOf(q)>=0)}).sort(sortFn(f.sort));
}
function nActive(f){return(f.cats.length?1:0)+(f.stock!=="all")+(f.exp!=="all")+(f.state!=="all")}
function lbl(arr,v){for(var i=0;i<arr.length;i++)if(arr[i][0]===v)return arr[i][1]}
function act(k,t){return'<button class="pill on act" data-p="'+k+'">'+t+'<span class="px" data-x="'+k+'" role="button" aria-label="Сбросить фильтр «'+t+'»">'+ICO.x+'</span></button>'}
function renderPills(){
  var n=nActive(F);
  var h='<button class="pill ico'+(F.sort!=="az"?" on":"")+'" data-p="sort" aria-label="Сортировка">'+ICO.sort+'</button>'
   +'<button class="pill ico'+(n?" on":"")+'" data-p="all" aria-label="Все фильтры">'+ICO.sliders+(n?'<i class="pn">'+n+'</i>':'')+'</button>'
   +'<button class="pill" data-p="runinv">'+ICO.check+'Инвентаризация</button>'
   +(F.cats.length?act("cats","Категория"):'')
   +(F.stock!=="all"?act("stock","Наличие"):'')
   +(F.exp!=="all"?act("exp","Срок годности"):'')
   +(F.state!=="all"?act("state","Состояние"):'')
   +(n?'<button class="pill reset" data-p="reset">Сбросить</button>':'');
  document.getElementById("chips").innerHTML=h;
}
function openFilters(which){
  var d=JSON.parse(JSON.stringify(F));
  var TITLES={sort:"Сортировка",all:"Фильтры",cats:"Категория",stock:"Наличие",exp:"Срок годности",state:"Состояние"};
  function radios(key,arr){return'<div class="opts" data-k="'+key+'">'+arr.map(function(o){return'<button data-v="'+o[0]+'" class="opt'+(d[key]===o[0]?" on":"")+'"><span>'+o[1]+'</span><i class="rd"></i></button>'}).join("")+'</div>'}
  function chips(key,arr){return'<div class="cats" data-k="'+key+'">'+arr.map(function(o){var on=d[key]===o[0];return'<button type="button" data-v="'+o[0]+'" class="'+(on?"on":"")+'" aria-pressed="'+on+'">'+o[1]+'</button>'}).join("")+'</div>'}
  function sect(t,html){return which==="all"?'<div class="fld"><span class="flab">'+t+'</span>'+html+'</div>':html}
  function draw(){
    var body="";
    if(which==="sort")body=radios("sort",SORTS);
    if(which==="all"||which==="cats"){
      var c="";Object.keys(CATS).forEach(function(k){var n=items.filter(function(i){return i.cat===k}).length;
        c+='<button data-c="'+k+'" class="'+(d.cats.indexOf(k)>=0?"on":"")+'">'+CATS[k].name+' <small>'+n+'</small></button>'});
      body+=sect("Категория",'<div class="cats" id="fc">'+c+'</div>'+(which==="cats"?'<div class="ssub" style="margin-top:8px">Можно выбрать несколько</div>':''));
    }
    if(which==="all"||which==="stock")body+=sect("Наличие",chips("stock",STOCKS));
    if(onlyCategory(d,"cons")&&(which==="all"||which==="exp"||which==="cats"))body+='<div class="fld"><span class="flab">Срок годности</span>'+chips("exp",EXPS)+'</div>';
    if(onlyCategory(d,"el")&&(which==="all"||which==="state"||which==="cats")){
      var states=[["all","Любое"]].concat(Object.keys(STATES).map(function(key){return [key,STATES[key].name]}));
      body+='<div class="fld"><span class="flab">Состояние</span>'+chips("state",states)+'</div>';
    }
    var cnt=visible(d).length;
    sbox.innerHTML=shell(TITLES[which],"",body,
      (which==="sort"?'':'<button class="sec" id="fr"'+(nActive(F)||nActive(d)?'':' disabled')+'>Сбросить всё</button>')+'<button class="save" id="ok"'+(cnt?"":" disabled")+'>'+(which==="sort"?"Готово":cnt?"Показать "+cnt+" "+plural(cnt):"Ничего не найдено")+'</button>');
    bindX();
    sbox.querySelectorAll("[data-k]").forEach(function(o){o.onclick=function(e){var b=e.target.closest("[data-v]");if(!b)return;d[o.dataset.k]=b.dataset.v;
      if(which==="sort"){F.sort=d.sort;closeEdit();render();return}draw()}});
    var fc=document.getElementById("fc");if(fc)fc.onclick=function(e){var b=e.target.closest("[data-c]");if(!b)return;var k=b.dataset.c,ix=d.cats.indexOf(k);if(ix<0)d.cats.push(k);else d.cats.splice(ix,1);if(!onlyCategory(d,"cons"))d.exp="all";if(!onlyCategory(d,"el"))d.state="all";draw()};
    var fr=document.getElementById("fr");if(fr)fr.onclick=function(){F.cats=[];F.stock=F.exp=F.state="all";closeEdit();render();toast("Фильтры сброшены")};
    document.getElementById("ok").onclick=function(){F=d;closeEdit();render()};
  }
  openSheet(draw);
}
document.getElementById("chips").addEventListener("click",function(e){
  var x=e.target.closest("[data-x]");if(x){var k=x.dataset.x;if(k==="cats"){F.cats=[];F.exp=F.state="all"}else F[k]="all";render();return}
  var b=e.target.closest("[data-p]");if(!b)return;var p=b.dataset.p;
  if(p==="reset"){F.cats=[];F.stock=F.exp=F.state="all";render();return}
  if(p==="runinv"){bulkInventory();return}
  openFilters(p);
});

/* ---------- Изменение количества и меню позиции ---------- */
var ADD_SRC=["Закупка","Возврат","Корректировка","Другое"];
function itemHead(it,showCheck){
  var checkedAt=it.checkedAt?new Date(it.checkedAt):null;
  var check=showCheck&&it.inv==="ok"?'<div class="bs inventory-check">Проверено'+(checkedAt?' '+checkedAt.toLocaleDateString("ru-RU"):'')+'</div>':'';
  return'<div class="ihead">'+thumb(it).replace("ph tiny","ph mid")+'<div class="bmid"><div class="ih-n">'+esc(it.name)+'</div><div class="bs"><span class="cat">'+CATS[it.cat].name+'</span></div><div class="ih-q">На складе: <b>'+it.qty+' шт</b></div>'+check+'</div></div>';
}
function openQty(it){
  var src=ADD_SRC[0];
  function draw(){
    var chips=ADD_SRC.map(function(r){return'<button data-r="'+r+'" class="'+(src===r?"on":"")+'">'+r+'</button>'}).join("");
    var body=itemHead(it)
     +'<div class="fld"><label class="flab" for="qn">Сколько добавить, шт</label>'
       +'<div class="qrow"><button class="qb" id="qm" aria-label="Уменьшить" disabled>'+ICO.minus+'</button><input enterkeyhint="done" autocomplete="off" class="qin" id="qn" type="number" min="1" inputmode="numeric" value="1"><button class="qb" id="qp" aria-label="Увеличить">'+ICO.plus+'</button></div>'
       +'<div class="qres">'+it.qty+' → <b id="qtotal">'+(it.qty+1)+' шт</b></div></div>'
     +(it.cat==="cons"?'<div class="fld"><label class="flab" for="qe">Срок годности новой партии</label><input autocomplete="off" class="inp" type="date" id="qe"><div class="hint"><span>Если указать, он заменит текущий срок позиции</span></div></div>':'')
     +'<div class="fld"><span class="flab">Источник поступления</span><div class="cats" id="qr">'+chips+'</div></div>'
     +'<div class="fld"><label class="flab" for="qc">Комментарий</label><textarea autocomplete="off" class="inp" id="qc" rows="2" placeholder="Например: накладная № 123"></textarea></div>';
    sbox.innerHTML=shell("Пополнить остаток","",body,'<button class="save" id="ok">Получить 1 шт</button>');
    bindX();
    var qn=document.getElementById("qn"),qm=document.getElementById("qm"),qp=document.getElementById("qp");
    var total=document.getElementById("qtotal"),ok=document.getElementById("ok"),qr=document.getElementById("qr");
    function valid(n){return Number.isSafeInteger(n)&&n>=1&&Number.isSafeInteger(it.qty+n)}
    function update(){
      var n=qn.valueAsNumber,ready=valid(n);
      qm.disabled=!ready||n<=1;
      qp.disabled=ready&&!valid(n+1);
      total.textContent=ready?(it.qty+n)+" шт":"—";
      ok.disabled=!ready;
      ok.textContent=ready?"Получить "+n+" шт":"Получить";
    }
    qn.oninput=update;
    qm.onclick=function(){qn.value=qn.valueAsNumber-1;update()};
    qp.onclick=function(){qn.value=valid(qn.valueAsNumber)?qn.valueAsNumber+1:1;update()};
    qr.onclick=function(e){
      var b=e.target.closest("[data-r]");
      if(!b)return;
      src=b.dataset.r;
      qr.querySelector(".on").classList.remove("on");
      b.classList.add("on");
    };
    ok.onclick=function(){
      var n=qn.valueAsNumber,qe=document.getElementById("qe");
      if(!valid(n))return;
      it.qty+=n;
      if(qe&&qe.value)it.exp=qe.value;
      LOG.push({at:nowStr(),type:"add",reason:src,who:"",note:document.getElementById("qc").value,lines:[{name:it.name,n:n}]});
      closeEdit();render();toast("Получено "+n+" шт · теперь "+it.qty);
    };
  }
  openSheet(draw);
}
function openHistory(it){
  function matches(x){return x.id===undefined?x.name===it.name:x.id===it.id}
  var rows=LOG.filter(function(l){return l.lines.some(matches)}).reverse().map(function(l){
    var line=l.lines.find(matches),n=line.n,plus=l.type==="add"||line.delta>0;
    var t=l.type==="inventory"?"Инвентаризация":plus?"Поступление":l.type==="give"?"Выдача":"Списание";
    return'<div class="hrow"><div class="hn '+(plus?"ok":"bad")+'">'+(plus?"+":"−")+n+'</div><div class="bmid"><div class="bn">'+t+' · '+esc(l.reason||"")+'</div><div class="bs">'+l.at+(l.who?' · '+esc(l.who):'')+(l.note?' · '+esc(l.note):'')+'</div></div></div>'}).join("");
  sbox.innerHTML=shell("История",esc(it.name),
    rows?'<div class="blist">'+rows+'</div>':'<div class="hempty">'+ICO.hist+'<b>Пока нет операций</b><span>Здесь появится история операций по позиции</span></div>',
    '<button class="sec" id="hb" style="flex:1">Назад</button>');
  bindX();document.getElementById("hb").onclick=function(){openActions(it)};
  openSheet(function(){});
}
function openActions(it){
  sbox.innerHTML=shell("","",itemHead(it)
   +'<div class="agrid"><button class="atile big" data-q="add">'+ICO.plus+'<span>Получить</span></button></div>'
   +'<button class="arow" data-q="hist">'+ICO.hist+'История</button>'
   +'<button class="arow" data-q="edit">'+ICO.pen+'Редактировать</button>'
   +'<div class="asep"></div>'
   +'<button class="arow red" data-q="del">'+ICO.trash+'Удалить</button>'
   +(it._confirm?'<div class="confirm">Удалить «'+esc(it.name)+'» со склада? Отменить это будет нельзя.<div class="cb2"><button class="no" id="cno">Оставить</button><button class="yes" id="cyes">Удалить</button></div></div>':''),
   "");
  sbox.querySelector(".sfoot").remove();
  sbox.querySelector(".shead h2").remove();
  bindX();
  sbox.onclick=function(e){
    var b=e.target.closest("[data-q]");
    if(e.target.id==="cyes"){items=items.filter(function(o){return o!==it});closeEdit();render();toast("Позиция удалена");return}
    if(e.target.id==="cno"){it._confirm=false;openActions(it);return}
    if(!b)return;var q=b.dataset.q;
    if(q==="add"){sbox.onclick=null;openQty(it)}
    else if(q==="hist"){sbox.onclick=null;openHistory(it)}
    else if(q==="edit"){sbox.onclick=null;openEdit(it)}
    else if(q==="del"){it._confirm=true;openActions(it)}
  };
  openSheet(function(){});
}

/* ---------- Действия с выделенными ---------- */
var LOG=[],INV_HISTORY_KEY="sklad_operation_history_v1";
try{
  var savedInventoryHistory=JSON.parse(warehouseStorage.getItem(INV_HISTORY_KEY)||"[]");
  if(Array.isArray(savedInventoryHistory))LOG=savedInventoryHistory;
}catch(e){}
function selected(){return items.filter(function(i){return i.sel}).sort(function(a,b){return a.name.localeCompare(b.name,"ru")})}
function bulkWhatsApp(){
  var list=selected();
  if(!list.length){toast("Сначала выберите позиции");return}
  var text="Склад — выбранные позиции:\n\n"+list.map(function(i,n){
    var line=(n+1)+". "+i.name+" — "+i.qty+" шт";
    if(i.cat==="cons"&&i.exp)line+=" (годен до "+fmtD(i.exp)+")";
    return line;
  }).join("\n");
  window.open("https://wa.me/?text="+encodeURIComponent(text),"_blank","noopener");
}
function thumb(it){var p=photos[it.name];return'<div class="ph tiny">'+(p?'<img src="'+p+'" alt="">':stub(it.cat))+'</div>'}
function mini(id,v,max){return'<div class="mq"><button data-m="'+id+'" data-d="-1"'+(v<=0?" disabled":"")+'>'+ICO.minus+'</button><span>'+v+'</span><button data-m="'+id+'" data-d="1"'+(max!=null&&v>=max?" disabled":"")+'>'+ICO.plus+'</button></div>'}
function shell(title,sub,body,foot){
  return'<div class="grab"></div><div class="shead"><div><h2 id="sh2">'+title+'</h2>'+(sub?'<div class="ssub">'+sub+'</div>':'')+'</div><button class="x" id="ex" aria-label="Закрыть"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'
   +body+'<div class="sfoot">'+foot+'</div>';
}
function openSheet(draw){
  clearTimeout(window._sht);
  sheet.hidden=false;document.body.style.overflow="hidden";draw();
  requestAnimationFrame(function(){sheet.classList.add("on")});
}
function bindX(){document.getElementById("ex").onclick=closeEdit}
function done(msg){items.forEach(function(i){i.sel=false});closeEdit();render();toast(msg)}
function stub2(t){return'<div class="stubnote">'+ICO.info+t+'</div>'}
function plural(n){var a=n%10,b=n%100;return a===1&&b!==11?"позиция":a>=2&&a<=4&&(b<12||b>14)?"позиции":"позиций"}
function nowStr(){var d=new Date(),p=function(n){return String(n).padStart(2,"0")};return p(d.getDate())+"."+p(d.getMonth()+1)+"."+d.getFullYear()+" "+p(d.getHours())+":"+p(d.getMinutes())}
function stamp(){var d=new Date(),p=function(n){return String(n).padStart(2,"0")};return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())+"_"+p(d.getHours())+"-"+p(d.getMinutes())}
function download(name,text,type){var b=new Blob([text],{type:type}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},1000)}
function printHtml(html){
  var f=document.createElement("iframe");f.style.cssText="position:fixed;width:0;height:0;border:0;right:0;bottom:0";document.body.appendChild(f);
  var d=f.contentWindow.document;d.open();d.write(html);d.close();
  setTimeout(function(){f.contentWindow.focus();f.contentWindow.print();setTimeout(function(){f.remove()},1500)},300);
}

/* 1. Списание / выдача */
function bulkWriteoff(){
  var list=selected(),st={type:"off",n:{},reason:"Израсходовано",who:"",note:""};
  list.forEach(function(i){st.n[i.id]=i.qty>0?1:0});
  function total(){return list.reduce(function(a,i){return a+st.n[i.id]},0)}
  function draw(){
    var rows=list.map(function(i){return'<div class="brow">'+thumb(i)+'<div class="bmid"><div class="bn">'+esc(i.name)+'</div><div class="bs">На складе: '+i.qty+' шт'+(st.n[i.id]?' → останется '+(i.qty-st.n[i.id]):'')+'</div></div>'+mini(i.id,st.n[i.id],i.qty)+'</div>'}).join("");
    var rs=["Израсходовано","Брак / поломка","Истёк срок","Утеряно","Другое"].map(function(r){return'<button data-r="'+r+'" class="'+(st.reason===r?"on":"")+'">'+r+'</button>'}).join("");
    var t=total();
    sbox.innerHTML=shell(st.type==="off"?"Списание":"Выдача",list.length+" "+plural(list.length),
      '<div class="seg"><button data-t="off" class="'+(st.type==="off"?"on":"")+'">Списать</button><button data-t="give" class="'+(st.type==="give"?"on":"")+'">Выдать</button></div>'
     +'<div class="blist">'+rows+'</div>'
     +(st.type==="off"?'<div class="fld"><span class="flab">Причина</span><div class="cats" id="rs">'+rs+'</div></div>'
                     :'<div class="fld"><label class="flab" for="who">Кому выдать</label><input enterkeyhint="done" autocomplete="off" class="inp" id="who" placeholder="ФИО или отделение" value="'+esc(st.who)+'"></div>')
     +'<div class="fld"><label class="flab" for="note">Комментарий</label><textarea autocomplete="off" class="inp" id="note" rows="2" placeholder="Например: для выездной бригады">'+esc(st.note)+'</textarea></div>',
      '<button class="save" id="ok"'+(t?"":" disabled")+'>'+(st.type==="off"?"Списать":"Выдать")+' '+t+' шт</button>');
    bindX();
    sbox.querySelector(".seg").onclick=function(e){var b=e.target.closest("[data-t]");if(b){st.type=b.dataset.t;draw()}};
    sbox.querySelector(".blist").onclick=function(e){var b=e.target.closest("[data-m]");if(!b)return;var it=byId(+b.dataset.m);st.n[it.id]=Math.min(it.qty,Math.max(0,st.n[it.id]+(+b.dataset.d)));draw()};
    var rsEl=document.getElementById("rs");if(rsEl)rsEl.onclick=function(e){var b=e.target.closest("[data-r]");if(b){st.reason=b.dataset.r;draw()}};
    var who=document.getElementById("who");if(who)who.oninput=function(){st.who=who.value};
    var note=document.getElementById("note");note.oninput=function(){st.note=note.value};
    document.getElementById("ok").onclick=function(){
      if(st.type==="give"&&!st.who.trim()){var w=document.getElementById("who");w.classList.add("err");w.focus();return}
      list.forEach(function(i){i.qty-=st.n[i.id]});
      LOG.push({at:nowStr(),type:st.type,reason:st.reason,who:st.who,note:st.note,lines:list.filter(function(i){return st.n[i.id]}).map(function(i){return{name:i.name,n:st.n[i.id]}})});
      done((st.type==="off"?"Списано ":"Выдано ")+t+" шт");
    };
  }
  openSheet(draw);
}

var INV_SESSION_KEY="sklad_inventory_session_v1",inventorySession=null;
try{
  var savedSession=JSON.parse(warehouseStorage.getItem(INV_SESSION_KEY)||"null");
  if(savedSession&&Array.isArray(savedSession.rows))inventorySession=savedSession;
}catch(e){}
function saveInventorySession(session){
  inventorySession=session;
  try{
    if(session)warehouseStorage.setItem(INV_SESSION_KEY,JSON.stringify(session));
    else warehouseStorage.removeItem(INV_SESSION_KEY);
  }catch(e){if(session)toast("Черновик доступен до закрытия страницы")}
}
function bulkInventory(selection){
  var session=inventorySession;
  var candidates=items.filter(function(it){return it.type==="item"});
  var containers=items.filter(function(it){return it.type==="container"});
  var selectedIds=new Set((selection||selected()).map(function(it){return it.id}));
  function show(title,sub,body,foot){
    sbox.innerHTML=shell(title,sub,body,foot);
    bindX();
    sbox.scrollTop=0;
  }
  function drawSetup(){
    var options=[["all","Весь склад"]];
    if(selectedIds.size)options.push(["selected","Выбранные позиции"]);
    Object.keys(CATS).filter(function(k){return k!=="container"}).forEach(function(k){
      options.push(["cat:"+k,"Категория · "+CATS[k].name]);
    });
    containers.forEach(function(it){options.push(["box:"+it.id,"Контейнер · "+it.name])});
    var current=selection&&selectedIds.size?"selected":"all";
    show("Инвентаризация","",choicePickerMarkup("inv-scope","Что проверяем",options,current)+'<div class="ssub" id="inv-size"></div>',
      '<button class="save" id="inv-start">Начать пересчёт</button>');
    var size=document.getElementById("inv-size"),start=document.getElementById("inv-start"),list;
    function update(value){
      var key=value.slice(4);
      list=candidates.filter(function(it){
        if(value==="all")return true;
        if(value==="selected")return selectedIds.has(it.id)||selectedIds.has(it.parentId);
        if(value.startsWith("cat:"))return it.cat===key;
        return it.parentId===Number(key);
      });
      size.textContent="К проверке: "+list.length;
      start.disabled=!list.length;
    }
    bindChoicePicker("inv-scope",update,true);
    start.onclick=function(){
      session={rows:list.map(function(it){return {id:it.id,name:it.name,fact:null}})};
      saveInventorySession(session);
      resume();
    };
    update(current);
  }
  function live(row){
    var it=byId(row.id);
    return it&&it.type==="item"&&it.name===row.name?it:null;
  }
  function progress(){
    return "Проверено "+session.rows.filter(function(row){return row.fact!==null&&live(row)}).length+" из "+session.rows.length;
  }
  function resume(){
    drawPicker("");
  }
  function drawPicker(query){
    var positions=session.rows.map(function(row){return {row:row,it:live(row)}}).filter(function(entry){return entry.it});
    show("Инвентаризация",progress(),
      '<div class="fld"><label for="inv-search">Найти позицию</label><input id="inv-search" class="inp" type="search" inputmode="search" autocomplete="off" placeholder="Название или тег" value="'+esc(query)+'"></div>'
      +'<div class="blist" id="inv-positions"></div>',
      '<button class="save" id="inv-review">Итоги</button>');
    var input=document.getElementById("inv-search"),results=document.getElementById("inv-positions"),matches;
    function update(){
      var value=input.value;
      matches=positions.map(function(entry){return {entry:entry,score:searchScore(entry.it,value)}})
        .filter(function(match){return match.score>=0})
        .sort(function(a,b){
          return b.score-a.score||Number(a.entry.row.fact!==null)-Number(b.entry.row.fact!==null)
            ||a.entry.it.name.localeCompare(b.entry.it.name,"ru");
        });
      results.innerHTML=matches.map(function(match,index){
        var it=match.entry.it,box=byId(it.parentId),fact=match.entry.row.fact;
        var details=[CATS[it.cat].name,box?box.name:"",it.exp?"Годен до "+it.exp:""].filter(Boolean);
        var photo=getPhoto(it);
        return '<button type="button" class="brow inv-position" data-inv-position="'+index+'">'
          +'<span class="ph tiny">'+(photo?'<img src="'+photo+'" alt="">':stub(it.cat))+'</span>'
          +'<span class="bmid"><span class="bn">'+esc(it.name)+'</span><span class="bs">'+esc(details.join(" · "))+'</span></span>'
          +(fact!==null?'<span class="tag ok">Сверено</span>':'')+'</button>';
      }).join("")||'<p class="ssub">'+(positions.length?"Позиции не найдены":"В этой сверке нет доступных позиций")+'</p>';
    }
    input.oninput=update;
    results.onclick=function(e){
      var button=e.target.closest("[data-inv-position]");
      if(button)drawCount(matches[Number(button.dataset.invPosition)].entry.row,function(){drawPicker(input.value)},resume);
    };
    document.getElementById("inv-review").onclick=drawReview;
    update();
  }
  function drawCount(row,back,afterSave){
    var it=live(row),box=byId(it.parentId),editing=row.fact!==null;
    var photo=getPhoto(it);
    var body='<div class="ihead"><div class="ph mid">'+(photo?'<img src="'+photo+'" alt="">':stub(it.cat))+'</div><div class="bmid"><div class="ih-n">'+esc(it.name)+'</div>'
      +(box?'<div class="bs">Контейнер · '+esc(box.name)+'</div>':'')+'</div></div>'
      +'<div class="fld"><label for="inv-fact">Фактически, шт</label><div class="qrow">'
      +'<button class="qb" id="inv-minus" aria-label="Уменьшить">'+ICO.minus+'</button>'
      +'<input class="qin" id="inv-fact" type="number" min="0" inputmode="numeric" enterkeyhint="done" autocomplete="off" value="'+(editing?row.fact:"")+'">'
      +'<button class="qb" id="inv-plus" aria-label="Увеличить">'+ICO.plus+'</button></div>'
      +(editing?'<div class="qres">По учёту: '+it.qty+' шт</div>':'')+'</div>';
    show("Инвентаризация",progress(),body,
      '<button class="sec" id="inv-back">Назад</button><button class="save" id="inv-record">'+(editing?"Сохранить":"Подтвердить факт")+'</button>');
    var input=document.getElementById("inv-fact"),minus=document.getElementById("inv-minus");
    var plus=document.getElementById("inv-plus"),record=document.getElementById("inv-record");
    function valid(n){return Number.isSafeInteger(n)&&n>=0}
    function update(){
      var n=input.valueAsNumber;
      record.disabled=!valid(n);
      minus.disabled=!valid(n)||n===0;
      plus.disabled=n===Number.MAX_SAFE_INTEGER;
    }
    input.oninput=update;
    minus.onclick=function(){input.value=input.valueAsNumber-1;update()};
    plus.onclick=function(){input.value=valid(input.valueAsNumber)?input.valueAsNumber+1:1;update()};
    record.onclick=function(){
      if(!valid(input.valueAsNumber))return;
      row.fact=input.valueAsNumber;
      saveInventorySession(session);
      afterSave();
    };
    document.getElementById("inv-back").onclick=back;
    update();
  }
  function drawReview(){
    var checked=session.rows.filter(function(row){return row.fact!==null&&live(row)});
    var sorted=checked.slice().sort(function(a,b){return Number(b.fact!==live(b).qty)-Number(a.fact!==live(a).qty)});
    var differences=sorted.filter(function(row){return row.fact!==live(row).qty}).length;
    var missing=session.rows.length-checked.length;
    var rows=sorted.map(function(row,index){
      var it=live(row),delta=row.fact-it.qty;
      return '<div class="brow"><div class="bmid"><div class="bn">'+esc(it.name)+'</div><div class="bs">По учёту: '+it.qty+' · Фактически: '+row.fact
        +(delta?' · <b class="'+(delta>0?"ok":"bad")+'">'+(delta>0?"+":"")+delta+' шт</b>':'')+'</div></div>'
        +'<button class="sec" data-inv-edit="'+index+'">Пересчитать</button></div>';
    }).join("");
    show("Итоги инвентаризации",progress(),'<div class="fld">Остатков изменится: '+differences+' · Без сверки: '+missing+'</div>'
      +'<div class="blist" id="inv-results">'+rows+'</div>',
      '<button class="sec" id="inv-discard">Отменить сессию</button>'
      +(session.rows.some(live)?'<button class="sec" id="inv-resume">К позициям</button>':'')
      +'<button class="save" id="inv-apply"'+(checked.length?"":" disabled")+'>'+(differences?"Применить корректировки":"Завершить сверку")+'</button>');
    document.getElementById("inv-results").onclick=function(e){
      var b=e.target.closest("[data-inv-edit]");
      if(b)drawCount(sorted[Number(b.dataset.invEdit)],drawReview,drawReview);
    };
    var next=document.getElementById("inv-resume");
    if(next)next.onclick=resume;
    document.getElementById("inv-discard").onclick=function(){
      show("Отменить инвентаризацию?","","<p>Введённые результаты пересчёта будут удалены.</p>",
        '<button class="sec" id="inv-keep">Вернуться</button><button class="save danger" id="inv-confirm-discard">Отменить сессию</button>');
      document.getElementById("inv-keep").onclick=drawReview;
      document.getElementById("inv-confirm-discard").onclick=function(){saveInventorySession(null);closeEdit()};
    };
    document.getElementById("inv-apply").onclick=function(){
      var at=nowStr(),checkedAt=new Date().toISOString();
      checked.forEach(function(row){
        var it=live(row),delta=row.fact-it.qty;
        it.qty=row.fact;
        it.inv="ok";
        it.checkedAt=checkedAt;
        if(delta)LOG.push({at:at,type:"inventory",reason:"Корректировка",note:"",lines:[{id:it.id,name:it.name,n:Math.abs(delta),delta:delta}]});
      });
      saveInventory();

      saveInventorySession(null);
      done("Сверка завершена · изменено остатков: "+differences);
    };
  }
  openSheet(session?resume:drawSetup);
}

/* 4. Смена категории */
function bulkCat(){
  var list=selected(),st={c:""};
  function draw(){
    var cats="";Object.keys(CATS).filter(function(k){return k!=="container"}).forEach(function(k){var n=list.filter(function(i){return i.cat===k}).length;
      cats+='<button data-c="'+k+'" class="'+(st.c===k?"on":"")+'">'+CATS[k].name+(n?' <small>'+n+'</small>':'')+'</button>'});
    var lostExp=st.c&&st.c!=="cons"&&list.some(function(i){return i.cat==="cons"&&i.exp});
    sbox.innerHTML=shell("Сменить категорию",list.length+" "+plural(list.length)+" · цифра — сколько сейчас в категории",
      '<div class="fld"><div class="cats" id="ecats">'+cats+'</div></div>'
     +(lostExp?'<div class="stubnote warnnote">'+ICO.info+'У расходников есть срок годности. В других категориях он не показывается, но сохранится.</div>':''),
      '<button class="save" id="ok"'+(st.c?"":" disabled")+'>Применить</button>');
    bindX();
    document.getElementById("ecats").onclick=function(e){var b=e.target.closest("[data-c]");if(b){st.c=b.dataset.c;draw()}};
    document.getElementById("ok").onclick=function(){list.forEach(function(i){i.cat=st.c});done("Категория: "+CATS[st.c].name)};
  }
  openSheet(draw);
}

/* 7. Экспорт */
function bulkExport(){
  var list=selected();
  function rowsOf(){return list.map(function(i,k){var state=normalizeState(i.state);return[k+1,i.name,CATS[i.cat].name,i.qty,i.cat==="cons"&&i.exp?fmtD(i.exp):"",i.cat==="el"&&state?STATES[state].name:""]})}
  var head=["№","Название","Категория","Кол-во, шт","Годен до","Состояние"];
  sbox.innerHTML=shell("Экспорт",list.length+" "+plural(list.length),
    '<div class="exgrid"><button class="excard" id="xl"><div class="exic xl">XLS</div><b>Excel</b><span>Таблица, откроется в Excel</span></button>'
   +'<button class="excard" id="pdf"><div class="exic pdf">PDF</div><b>PDF</b><span>Через печать → «Сохранить как PDF»</span></button></div>',
    '<button class="sec" id="cancel" style="flex:1">Отмена</button>');
  bindX();document.getElementById("cancel").onclick=closeEdit;
  document.getElementById("xl").onclick=function(){
    var csv=[head].concat(rowsOf()).map(function(r){return r.map(function(c){c=String(c);return/[;"\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c}).join(";")}).join("\r\n");
    download("sklad_"+stamp()+".csv","﻿"+csv,"text/csv;charset=utf-8");done("Файл для Excel скачан");
  };
  document.getElementById("pdf").onclick=function(){
    var tr=rowsOf().map(function(r){return"<tr>"+r.map(function(c){return"<td>"+esc(c)+"</td>"}).join("")+"</tr>"}).join("");
    printHtml('<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Склад '+nowStr()+'</title><style>body{font:12px system-ui,sans-serif;margin:12mm;color:#03152b}h1{font-size:18px;margin:0 0 4px}p{color:#667;margin:0 0 12px}table{width:100%;border-collapse:collapse}th{background:#cdd603;color:#03152b;text-align:left}th,td{padding:6px 8px;border-bottom:1px solid #e3e6ec}tr:nth-child(even) td{background:#f2f3f7}</style></head><body><h1>Остатки склада</h1><p>'+nowStr()+' · '+list.length+' '+plural(list.length)+'</p><table><tr>'+head.map(function(h){return"<th>"+h+"</th>"}).join("")+'</tr>'+tr+'</table></body></html>');
  };
  openSheet(function(){});
}

/* 8. Удаление */
function bulkDelete(){
  var list=selected();
  sbox.innerHTML=shell("Удалить "+list.length+" "+plural(list.length)+"?","Отменить это будет нельзя",
    '<div class="blist">'+list.map(function(i){return'<div class="brow">'+thumb(i)+'<div class="bmid"><div class="bn">'+esc(i.name)+'</div><div class="bs">'+i.qty+' шт</div></div></div>'}).join("")+'</div>'
   +'<div class="stubnote">'+ICO.info+'Если вещи израсходованы или выданы, лучше «Списать / выдать»: так останется история.</div>',
    '<button class="sec" id="cancel">Оставить</button><button class="save danger" id="ok">Удалить</button>');
  bindX();
  document.getElementById("cancel").onclick=closeEdit;
  document.getElementById("ok").onclick=function(){items=items.filter(function(i){return!i.sel});done("Удалено: "+list.length)};
  openSheet(function(){});
}

var BULK={off:bulkWriteoff,inv:function(){bulkInventory()},whatsapp:bulkWhatsApp,cat:bulkCat,exp:bulkExport,del:bulkDelete,lab:function(){toast("Этикетки: в разработке")}};
document.getElementById("dock").addEventListener("click",function(e){
  var b=e.target.closest("[data-b]");if(!b)return;
  if(b.dataset.b==="clear"){items.forEach(function(i){i.sel=false});render();return}
  BULK[b.dataset.b]();
});

/* ---------- Теги, партии, контейнеры и создание объектов ---------- */
CATS.container={name:"Контейнер",c:"#94a3b8"};
var STORE_KEY="sklad_items_v4";
var TERM_HISTORY_KEY="sklad_term_history_v1";
function cleanTerm(v){return String(v||"").replace(/\s+/g," ").replace(/^[,;]+|[,;]+$/g,"").trim().toLowerCase()}
function listValue(v){if(Array.isArray(v))return v.map(cleanTerm).filter(Boolean);return String(v||"").split(/[,;\n]+/).map(cleanTerm).filter(Boolean)}
function uniqueValues(a){var out=[];a.forEach(function(x){if(out.indexOf(x)<0)out.push(x)});return out}
function termKey(v){return cleanTerm(v).toLowerCase().replace(/ё/g,"е")}
function uniqueTerms(a){var out=[],seen={};a.forEach(function(x){var v=cleanTerm(x),k=termKey(v);if(v&&!seen[k]){seen[k]=true;out.push(v)}});return out}
function normalizeState(v){var raw=String(v||"").trim(),low=raw.toLowerCase();if(STATES[raw])return raw;for(var k in STATES)if(STATES[k].name.toLowerCase()===low)return k;return""}
function automaticKeywords(name){var n=String(name||"").toLowerCase();if(n.indexOf("зимняя резина")>=0||n.indexOf("летняя резина")>=0)return["шина","авто","машина"];if(n.indexOf("пробир")>=0)return["лаборатория","медицина"];return[]}
function termsOf(it){return uniqueTerms([].concat(it&&it.terms||[],it&&it.tags||[],it&&it.keywords||[]))}
function setTerms(it,values){var terms=uniqueTerms(values||[]);it.terms=terms;it.tags=terms.slice();it.keywords=[];return terms}
function normalizeRecord(d,i,seen){var rawId=Number(d&&d.id),id=isFinite(rawId)?rawId:i;while(seen[id])id++;seen[id]=true;var type=d&&d.type==="container"?"container":"item",parent=type==="item"&&d&&d.parentId!==null&&d.parentId!==undefined&&d.parentId!==""?Number(d.parentId):null;if(!isFinite(parent))parent=null;var cat=type==="container"?"container":(d&&CATS[d.cat]&&d.cat!=="container"?d.cat:"other"),q=parseInt(d&&d.qty,10);if(isNaN(q)||q<0)q=type==="container"?1:0;var exp=type==="item"&&d&&typeof d.exp==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d.exp)?d.exp:"",name=String(d&&d.name||"").trim()||"Без названия",terms=uniqueTerms(listValue(d&&d.terms).concat(listValue(d&&d.tags),listValue(d&&d.keywords),automaticKeywords(name))),state=type==="item"&&cat==="el"?normalizeState(d&&d.state):"";return{id:id,type:type,name:name,qty:type==="container"?1:q,cat:cat,exp:exp,state:state,terms:terms,tags:terms.slice(),keywords:[],parentId:parent,expanded:d&&d.expanded!==false,sel:false,inv:d&&d.inv||"",checkedAt:d&&typeof d.checkedAt==="string"&&Number.isFinite(Date.parse(d.checkedAt))?d.checkedAt:null}}
function loadInventory(){var source=[];try{var saved=JSON.parse(warehouseStorage.getItem(STORE_KEY)||"null");if(Array.isArray(saved))source=saved}catch(e){}var seen={};return source.map(function(d,i){return normalizeRecord(d,i,seen)})}
function saveInventory(){try{warehouseStorage.setItem(INV_HISTORY_KEY,JSON.stringify(LOG));warehouseStorage.setItem(STORE_KEY,JSON.stringify(items.map(function(i){var terms=termsOf(i);return{id:i.id,type:i.type,name:i.name,qty:i.qty,cat:i.cat,exp:i.exp,state:i.cat==="el"?normalizeState(i.state):"",terms:terms,tags:terms,keywords:[],parentId:i.parentId,expanded:i.expanded,inv:i.inv,checkedAt:i.checkedAt||null}})))}catch(e){}}
items=loadInventory();
var termHistory=[];try{var savedTermHistory=JSON.parse(warehouseStorage.getItem(TERM_HISTORY_KEY)||"[]");if(Array.isArray(savedTermHistory))termHistory=uniqueTerms(savedTermHistory).slice(0,80)}catch(e){}
function saveTermHistory(){try{warehouseStorage.setItem(TERM_HISTORY_KEY,JSON.stringify(termHistory.slice(0,80)))}catch(e){}}
function rememberTerms(values){var next=uniqueTerms(values||[]);next.reverse().forEach(function(v){termHistory=[v].concat(termHistory.filter(function(old){return termKey(old)!==termKey(v)}))});termHistory=termHistory.slice(0,80);saveTermHistory()}
if(!termHistory.length){var initialTerms=[];items.forEach(function(i){initialTerms=initialTerms.concat(termsOf(i))});termHistory=uniqueTerms(initialTerms).slice(0,80);saveTermHistory()}
function nextItemId(){return items.reduce(function(m,i){return Math.max(m,Number(i.id)||0)},-1)+1}
function childrenOf(id){return items.filter(function(i){return i.parentId===id})}
function hasAncestor(id,maybe){var p=byId(id);while(p&&p.parentId!==null){if(p.parentId===maybe)return true;p=byId(p.parentId)}return false}
function removeTree(id){var gone={};gone[id]=true;var changed=true;while(changed){changed=false;items.forEach(function(i){if(i.parentId!==null&&gone[i.parentId]&&!gone[i.id]){gone[i.id]=true;changed=true}})}items=items.filter(function(i){return!gone[i.id]})}
function getPhoto(it){return photos[it.id]||photos[it.name]||""}
function labelFor(it){return it.type==="container"?CATS.container.name:(CATS[it.cat]?CATS[it.cat].name:"Прочее")}
function stateMarkup(it){var state=normalizeState(it.state);if(it.cat!=="el"||!state)return"";return'<div class="state-line state-'+state+'">'+STATES[state].name+'</div>'}
function tagMarkup(it){var vals=termsOf(it);if(!vals.length)return"";return'<div class="tagline">'+vals.slice(0,8).map(function(v){return'<span class="tag-pill">'+esc(v)+'</span>'}).join("")+'</div>'}
function normalizedText(s){return String(s||"").toLowerCase().replace(/ё/g,"е").replace(/[^a-zа-я0-9]+/g," ").trim()}
function trigrams(s){var out=[];s=" "+s+" ";for(var i=0;i<s.length-2;i++){var g=s.slice(i,i+3);if(out.indexOf(g)<0)out.push(g)}return out}
function trigramSimilarity(a,b){var aa=trigrams(a),bb=trigrams(b);if(!aa.length||!bb.length)return 0;var same=aa.filter(function(x){return bb.indexOf(x)>=0}).length;return same/(aa.length+bb.length-same)}
function editDistance(a,b){var prev=[],cur=[];for(var j=0;j<=b.length;j++)prev[j]=j;for(var i=1;i<=a.length;i++){cur[0]=i;for(j=1;j<=b.length;j++)cur[j]=a[i-1]===b[j-1]?prev[j-1]:1+Math.min(prev[j],cur[j-1],prev[j-1]);var t=prev;prev=cur;cur=t}return prev[b.length]}
function searchScore(it,q){var query=normalizedText(q);if(!query)return 0;var state=normalizeState(it.state),fields=[it.name,labelFor(it),termsOf(it).join(" "),state?STATES[state].name:""].map(normalizedText),tokens=query.split(/\s+/).filter(Boolean),total=0;for(var t=0;t<tokens.length;t++){var token=tokens[t],best=0;fields.forEach(function(field){if(field.indexOf(token)>=0)best=Math.max(best,1);field.split(/\s+/).forEach(function(word){if(!word)return;if(word.indexOf(token)>=0)best=Math.max(best,.86);if(token.length>=3){var sim=trigramSimilarity(token,word);if(sim>=.34)best=Math.max(best,sim)}else if(editDistance(token,word)<=1)best=Math.max(best,.55)})});if(best<.34)return-1;total+=best}return total/tokens.length}
function match(i,f){if(f.cats.length&&f.cats.indexOf(i.cat)<0)return false;if(f.stock==="zero"&&i.qty!==0)return false;if(f.stock==="has"&&i.qty<1)return false;if(f.exp!=="all"&&expState(i)!==f.exp)return false;if(f.state!=="all"&&normalizeState(i.state)!==f.state)return false;return searchScore(i,document.getElementById("q").value)>=0}
function visible(f){f=f||F;var q=document.getElementById("q").value,v=items.filter(function(i){return match(i,f)}),sorter=sortFn(f.sort);return v.sort(function(a,b){var sa=searchScore(a,q),sb=searchScore(b,q);return q&&sa!==sb?sb-sa:sorter(a,b)})}
function itemCard(it,nested){var ph=getPhoto(it),cat=CATS[it.cat]||CATS.other;return'<div class="item'+(nested?" child-item":"")+(it.qty===0?" zero":"")+'" data-id="'+it.id+'"><div class="ph" style="--c:'+cat.c+'"><input type="checkbox" class="cb" data-a="sel"'+(it.sel?" checked":"")+' aria-label="Выбрать">'+(ph?'<img src="'+ph+'" alt="">':stub(it.cat))+'</div><div class="body"><div class="top"><button type="button" class="name" data-a="more">'+esc(it.name)+'</button><button class="more" data-a="more" aria-label="Ещё">'+ICO.more+'</button></div><div class="cat">'+cat.name+'</div>'+stateMarkup(it)+(expBadge(it)?'<div class="meta">'+expBadge(it)+'</div>':'')+'<div class="acts"><button class="qbtn'+(it.qty===0?" zero":"")+'" data-a="qty" title="Пополнить остаток">'+ICO.plus+'<span>'+it.qty+' шт</span></button><button class="main-btn" data-a="edit">Изменить</button></div></div></div>'}
function containerCard(it,matched){var kids=childrenOf(it.id),shown=kids.filter(function(k){return matched.indexOf(k)>=0}),showAll=matched.indexOf(it)>=0;if(showAll)shown=kids;var count=kids.reduce(function(a,k){return a+(k.type==="container"?0:k.qty)},0),hasFilter=!!document.getElementById("q").value||nActive(F)>0,expanded=it.expanded!==false||(hasFilter&&shown.length>0),body=expanded?'<div class="container-children">'+(shown.length?shown.sort(sortFn(F.sort)).map(function(k){return k.type==="container"?containerCard(k,matched):itemCard(k,true)}).join(""):'<div class="empty">Внутри пока пусто</div>')+'</div>':'';return'<div class="container-card item" data-id="'+it.id+'"><div class="container-head"><input type="checkbox" class="cb" data-a="sel"'+(it.sel?" checked":"")+' aria-label="Выбрать контейнер"><div class="container-icon">📦</div><div class="container-main"><div class="container-name">'+esc(it.name)+'</div><div class="container-meta">'+kids.length+' '+plural(kids.length)+' · '+count+' шт</div></div><button class="more" data-a="more" aria-label="Ещё">'+ICO.more+'</button></div><div class="container-actions"><button data-a="toggle">'+(expanded?"Свернуть":"Развернуть")+'</button><button data-a="addinside">＋ Добавить внутрь</button></div>'+body+'</div>'}
function render(){var tot=items.reduce(function(a,i){return a+(i.type==="item"?i.qty:0)},0),matched=visible(),roots=items.filter(function(i){return i.parentId===null||!byId(i.parentId)});document.getElementById("sum").textContent=items.length+" поз. · "+tot+" шт";document.getElementById("qclear").hidden=!document.getElementById("q").value;renderPills();var html=roots.filter(function(i){return matched.indexOf(i)>=0||(i.type==="container"&&childrenOf(i.id).some(function(k){return matched.indexOf(k)>=0}))}).sort(sortFn(F.sort)).map(function(i){return i.type==="container"?containerCard(i,matched):itemCard(i,false)}).join("");document.getElementById("list").innerHTML=html||'<div class="empty">Ничего не найдено</div>';var all=document.getElementById("all");all.checked=matched.length>0&&matched.every(function(i){return i.sel});var s=items.filter(function(i){return i.sel}).length;document.getElementById("selc").textContent=s?"Выбрано "+s:"Отметьте позиции галочкой";document.querySelector(".wrap").classList.toggle("bulkon",s>0);document.body.classList.toggle("bulkon",s>0);var dock=document.getElementById("dock");if(!s){dock.innerHTML="";saveInventory();return}var sq=items.filter(function(i){return i.sel&&i.type==="item"}).reduce(function(a,i){return a+i.qty},0);dock.innerHTML='<div class="bulk"><div class="bhead"><b>Выбрано '+s+'</b><span>· '+sq+' шт</span><button data-b="clear">Снять выделение</button></div><div class="bacts"><button class="pri" data-b="off">'+ICO.out+'Списать / выдать</button><button data-b="inv">'+ICO.check+'Инвентаризация</button><button data-b="whatsapp">'+ICO.whatsapp+'WhatsApp</button><button data-b="cat">'+ICO.tag+'Категория</button><button data-b="lab" class="soon">'+ICO.qr+'Этикетки<i>скоро</i></button><button data-b="exp">'+ICO.down+'Экспорт</button><button class="red" data-b="del">'+ICO.trash+'Удалить</button></div></div>';saveInventory()}

function editorList(v){return uniqueValues(listValue(v))}
function sameList(a,b){return(a||[]).join("\u0001")===(b||[]).join("\u0001")}
function editorError(d){if(!d.name.trim())return"Введите название";if(editIt&&d.type!==editIt.type)return"Тип существующего объекта менять нельзя";if(d.type==="item"&&d.parentId!==null&&(!byId(d.parentId)||byId(d.parentId).type!=="container"))return"Выберите существующий контейнер";return""}
function editorChanged(d){if(!editIt)return true;return d.name.trim()!==editIt.name||d.type!==editIt.type||d.cat!==editIt.cat||d.qty!==editIt.qty||d.exp!==editIt.exp||d.state!==normalizeState(editIt.state)||d.parentId!==editIt.parentId||!sameList(d.terms,termsOf(editIt))||d.photo!==getPhoto(editIt)}
function renderTermEditor(d,input){var chips=document.getElementById("termchips"),suggest=document.getElementById("termsuggest");if(!chips||!suggest)return;chips.innerHTML=(d.terms||[]).map(function(v,i){return'<span class="term-chip"><span>'+esc(v)+'</span><button type="button" data-term-remove="'+i+'" aria-label="Удалить '+esc(v)+'">×</button></span>'}).join("");var needle=termKey(input&&input.value),focused=input&&document.activeElement===input,used={};(d.terms||[]).forEach(function(v){used[termKey(v)]=true});var choices=termHistory.filter(function(v){var k=termKey(v);return!used[k]&&needle&&k.indexOf(needle)>=0}).slice(0,8);suggest.innerHTML=focused&&needle?choices.map(function(v){return'<button type="button" class="term-suggest" data-term="'+esc(v)+'"><span>'+esc(v)+'</span></button>'}).join(""):""}
function addDraftTerms(d,value){var added=[];listValue(value).forEach(function(v){if(!(d.terms||[]).some(function(old){return termKey(old)===termKey(v)})){d.terms.push(v);added.push(v)}});if(added.length)rememberTerms(added);return added}
function drawEditor(){var d=draft,isNew=!editIt,err=editorError(d),cats="";Object.keys(CATS).filter(function(k){return k!=="container"}).forEach(function(k){cats+='<button type="button" data-c="'+k+'" class="'+(d.cat===k?"on":"")+'">'+CATS[k].name+'</button>'});var qty=isNew&&d.type==="item"?'<div class="fld"><label for="eq">Количество, шт</label><input enterkeyhint="done" autocomplete="off" class="inp" id="eq" type="number" min="0" inputmode="numeric" value="'+d.qty+'"></div>':'';var stateField=d.type==="item"&&d.cat==="el"?statePickerMarkup(d.state):"";var fields=d.type==="item"?qty+'<div class="fld"><span class="flab">Категория</span><div class="cats" id="ecats">'+cats+'</div></div>'+stateField+(d.cat==="cons"?'<div class="fld"><label for="ed">Годен до</label><input autocomplete="off" class="inp" type="date" id="ed" value="'+d.exp+'"><div class="field-note">Для партий расходников указывайте отдельный срок годности.</div></div>':''):'<div class="stubnote">'+ICO.info+'Контейнер хранит объекты внутри себя и не имеет собственного количества.</div>';
  var termsField='<div class="fld term-field"><label for="eterm">Теги</label><div class="choice-anchor"><input class="inp" id="eterm" type="search" inputmode="search" enterkeyhint="enter" placeholder="Введите тег" autocomplete="off" aria-controls="termsuggest"><div class="choice-menu term-suggestions" id="termsuggest" role="group" aria-label="Подсказки тегов"></div></div><div class="term-chips" id="termchips"></div><div class="field-note">Enter — добавить тег. Подсказки появятся при вводе.</div></div>';
  sbox.innerHTML='<div class="grab"></div><div class="shead"><h2 id="sh2">'+(isNew?"Добавить объект":"Редактирование")+'</h2>'+(!isNew&&d.type==="item"?'<span class="readonly-qty">'+editIt.qty+' шт</span>':'')+'<button class="x" id="ex" aria-label="Закрыть">'+ICO.x+'</button></div>'+(isNew?'<div class="type-switch fld"><span class="flab">Тип</span><div class="seg" id="etype"><button data-t="item" class="'+(d.type==="item"?"on":"")+'">Обычный объект</button><button data-t="container" class="'+(d.type==="container"?"on":"")+'">Коробка / контейнер</button></div></div>':'')+'<div class="ephoto"><div class="ph">'+(d.photo?'<img src="'+d.photo+'" alt="">':stub(d.type==="container"?"other":d.cat))+'</div><div class="pbtns"><button class="sbtn" id="ephoto">'+ICO.cam+(d.photo?"Заменить фото":"Добавить фото")+'</button><button class="sbtn red" id="enophoto"'+(d.photo?"":" disabled")+'>Убрать фото</button></div></div><div class="fld"><label for="en">Название</label><textarea autocomplete="off" class="inp'+(err?" err":"")+'" id="en" rows="2" maxlength="120">'+esc(d.name)+'</textarea><div class="hint'+(err?" err":"")+'"><span>'+(err||"")+'</span><span class="editor-name-count">'+d.name.length+'/120</span></div></div>'+fields+termsField+(d.confirm?'<div class="confirm">Удалить «'+esc(editIt.name)+'»'+(editIt.type==="container"?" вместе с содержимым":"")+'? Это нельзя отменить.<div class="cb2"><button class="no" id="cno">Оставить</button><button class="yes" id="cyes">Удалить</button></div></div>':'')+'<div class="sfoot">'+(isNew?"":"<button class=\"del\" id=\"edel\" aria-label=\"Удалить позицию\">"+ICO.trash+"</button>")+'<button class="save" id="esave"'+(err||(!isNew&&!editorChanged(d))?" disabled":"")+'>'+(isNew?"Создать":"Сохранить")+'</button></div>';
  bindX();
  function updateEditorState(){var e=editorError(d),hint=document.querySelector("#en + .hint"),save=document.getElementById("esave");en.classList.toggle("err",!!e);if(hint){hint.classList.toggle("err",!!e);hint.firstChild.textContent=e||"";hint.lastChild.textContent=d.name.length+"/120"}if(save)save.disabled=!!e||(!isNew&&!editorChanged(d))}
  var etype=document.getElementById("etype");if(isNew&&etype)etype.onclick=function(e){var b=e.target.closest("[data-t]");if(!b)return;d.type=b.dataset.t;if(d.type==="container"){d.cat="container";d.parentId=null}else{d.cat=d.cat==="container"?"other":d.cat}drawEditor()};
  var en=document.getElementById("en");en.oninput=function(){d.name=en.value.replace(/\n/g,"");updateEditorState()};
  var ec=document.getElementById("ecats");if(ec)ec.onclick=function(e){var b=e.target.closest("[data-c]");if(b){d.cat=b.dataset.c;if(d.cat==="el"&&!d.state)d.state="working";if(d.cat!=="el")d.state="";drawEditor()}};
  var eq=document.getElementById("eq");if(eq)eq.oninput=function(){var q=parseInt(eq.value,10);d.qty=isNaN(q)||q<0?0:q;updateEditorState()};
  var ed=document.getElementById("ed");if(ed)ed.oninput=function(){d.exp=ed.value;updateEditorState()};
  bindStatePicker(d,updateEditorState);
  var et=document.getElementById("eterm"),suggest=document.getElementById("termsuggest");renderTermEditor(d,et);
  et.onfocus=function(){renderTermEditor(d,et)};
  et.oninput=function(e){if(e.isComposing)return;var parts=String(et.value).split(/[,;\n]/),tail=parts.pop();parts.forEach(function(part){addDraftTerms(d,part)});et.value=tail;renderTermEditor(d,et);updateEditorState()};
  et.onkeydown=function(e){if(e.isComposing)return;if(e.key==="Escape"&&suggest.childElementCount){e.stopPropagation();e.preventDefault();suggest.innerHTML="";return}if(e.key==="ArrowDown"&&suggest.firstElementChild){e.preventDefault();suggest.firstElementChild.focus();return}if(e.key==="Enter"||e.key===","){e.preventDefault();addDraftTerms(d,et.value);et.value="";renderTermEditor(d,et);updateEditorState()}};
  et.closest(".term-field").onfocusout=function(e){if(!this.contains(e.relatedTarget))suggest.innerHTML=""};
  suggest.onkeydown=function(e){var choices=Array.from(suggest.querySelectorAll("button")),idx=choices.indexOf(document.activeElement);if(e.key==="Escape"){e.preventDefault();e.stopPropagation();et.focus();suggest.innerHTML=""}else if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();var next=idx+(e.key==="ArrowDown"?1:-1);if(next<0)et.focus();else choices[Math.min(next,choices.length-1)].focus()}};
  document.getElementById("termchips").onclick=function(e){var b=e.target.closest("[data-term-remove]");if(!b)return;d.terms.splice(Number(b.dataset.termRemove),1);renderTermEditor(d,et);updateEditorState()};
  document.getElementById("termsuggest").onclick=function(e){var b=e.target.closest("[data-term]");if(!b)return;addDraftTerms(d,b.dataset.term);et.value="";et.focus();renderTermEditor(d,et);updateEditorState()};
  document.getElementById("ephoto").onclick=function(){photoFor="draft";document.getElementById("file").click()};
  document.getElementById("enophoto").onclick=function(){d.photo="";drawEditor()};
  document.getElementById("esave").onclick=function(){var e=editorError(d);if(e)return;var terms=uniqueTerms(d.terms||[]);if(isNew)terms=uniqueTerms(terms.concat(automaticKeywords(d.name)));rememberTerms(terms);if(isNew){var n={id:nextItemId(),type:d.type,name:d.name.trim(),qty:d.type==="container"?1:d.qty,cat:d.type==="container"?"container":d.cat,exp:d.type==="item"&&d.cat==="cons"?d.exp:"",state:d.type==="item"&&d.cat==="el"?normalizeState(d.state):"",terms:terms,tags:terms.slice(),keywords:[],parentId:d.type==="item"?d.parentId:null,expanded:true,sel:false,inv:""};items.push(n);if(d.photo)photos[n.id]=d.photo;toast("Объект создан")}else{editIt.name=d.name.trim();editIt.qty=d.type==="container"?1:d.qty;editIt.cat=d.type==="container"?"container":d.cat;editIt.exp=d.type==="item"&&d.cat==="cons"?d.exp:"";editIt.state=d.type==="item"&&d.cat==="el"?normalizeState(d.state):"";setTerms(editIt,terms);editIt.parentId=d.type==="item"?d.parentId:null;if(d.photo)photos[editIt.id]=d.photo;else delete photos[editIt.id];toast("Сохранено")}try{warehouseStorage.setItem(PKEY,JSON.stringify(photos))}catch(err){}closeEdit();render()};
  var edel=document.getElementById("edel");if(edel)edel.onclick=function(){draft.confirm=true;drawEditor()};var cy=document.getElementById("cyes");if(cy){cy.onclick=function(){removeTree(editIt.id);closeEdit();render();toast("Удалено")};document.getElementById("cno").onclick=function(){d.confirm=false;drawEditor()}}}
function statePickerMarkup(value){
  var choices=[["","Не указано"]].concat(Object.keys(STATES).map(function(k){return [k,STATES[k].name]}));
  return choicePickerMarkup("estate","Состояние",choices,normalizeState(value));
}
function choicePickerMarkup(id,label,choices,current){
  var name=choices.find(function(choice){return choice[0]===current})[1];
  var options=choices.map(function(choice){
    return '<button type="button" class="state-option" role="option" data-choice="'+esc(choice[0])+'" aria-selected="'+(choice[0]===current)+'" tabindex="-1">'+esc(choice[1])+'</button>';
  }).join("");
  return '<div class="fld" id="'+id+'-field"><span class="flab" id="'+id+'-label">'+esc(label)+'</span><div class="choice-anchor"><button type="button" class="inp state-trigger" id="'+id+'" aria-labelledby="'+id+'-label '+id+'-value" aria-haspopup="listbox" aria-expanded="false" aria-controls="'+id+'-options"><span id="'+id+'-value">'+esc(name)+'</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><div class="choice-menu" id="'+id+'-options" role="listbox" aria-labelledby="'+id+'-label" hidden>'+options+'</div></div></div>';
}
function bindStatePicker(d,onChange){
  bindChoicePicker("estate",function(value){d.state=normalizeState(value);onChange()});
}
function positionChoiceOverlay(menu,rect){
  var viewport=window.visualViewport;
  var top=viewport?viewport.offsetTop:0;
  var bottom=top+(viewport?viewport.height:window.innerHeight);
  var above=rect.top-top-14,below=bottom-rect.bottom-14;
  var height=menu.scrollHeight+2;
  var upward=height>below&&above>below;
  menu.style.left=rect.left+"px";
  menu.style.width=rect.width+"px";
  menu.style.maxHeight=Math.max(32,upward?above:below)+"px";
  menu.style.top=(upward?rect.top-6-menu.offsetHeight:rect.bottom+6)+"px";
}
function bindChoicePicker(id,onChange,overlay){
  var trigger=document.getElementById(id),menu=document.getElementById(id+"-options"),field=document.getElementById(id+"-field");
  if(!trigger)return;
  overlay=overlay&&typeof menu.showPopover==="function";
  if(overlay){
    menu.popover="auto";
    menu.hidden=false;
    menu.addEventListener("toggle",function(){trigger.setAttribute("aria-expanded",String(isOpen()))});
  }
  function isOpen(){return overlay?menu.matches(":popover-open"):!menu.hidden}
  function close(){if(overlay)menu.hidePopover();else menu.hidden=true;trigger.setAttribute("aria-expanded","false")}
  function open(){
    if(overlay){
      menu.showPopover({source:trigger});
      positionChoiceOverlay(menu,trigger.getBoundingClientRect());
    }else menu.hidden=false;
    trigger.setAttribute("aria-expanded","true");
  }
  trigger.onclick=function(){if(isOpen())close();else open()};
  trigger.onkeydown=function(e){if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();open();menu.querySelector('[aria-selected="true"]').focus()}};
  menu.onclick=function(e){var option=e.target.closest("[data-choice]");if(!isOpen()||!option)return;document.getElementById(id+"-value").textContent=option.textContent;menu.querySelectorAll("[data-choice]").forEach(function(b){b.setAttribute("aria-selected",String(b===option))});close();trigger.focus();onChange(option.dataset.choice)};
  menu.onkeydown=function(e){var options=Array.from(menu.querySelectorAll("[data-choice]")),idx=options.indexOf(document.activeElement),next;if(e.key==="ArrowDown")next=(idx+1)%options.length;else if(e.key==="ArrowUp")next=(idx+options.length-1)%options.length;else if(e.key==="Home")next=0;else if(e.key==="End")next=options.length-1;else return;e.preventDefault();options[next].focus()};
  field.onkeydown=function(e){if(e.key==="Escape"&&isOpen()){e.preventDefault();e.stopPropagation();close();trigger.focus()}};
  field.onfocusout=function(e){if(!field.contains(e.relatedTarget))close()};
}
function drawEdit(){drawEditor()}
function openCreate(parentId){editIt=null;draft={type:"item",name:"",cat:"other",qty:1,exp:"",state:"",terms:[],parentId:parentId===undefined?null:parentId,photo:"",confirm:false};sheet.hidden=false;document.body.style.overflow="hidden";drawEditor();requestAnimationFrame(function(){sheet.classList.add("on")})}
function openEdit(it){clearTimeout(window._sht);editIt=it;draft={type:it.type,name:it.name,cat:it.cat,qty:it.qty,exp:it.exp,state:normalizeState(it.state),terms:termsOf(it).slice(),parentId:it.parentId,photo:getPhoto(it),confirm:false};sheet.hidden=false;document.body.style.overflow="hidden";drawEditor();requestAnimationFrame(function(){sheet.classList.add("on")})}

function openActions(it){var isContainer=it.type==="container",children=childrenOf(it.id),head=isContainer?'<div class="ihead"><div class="container-icon">📦</div><div class="bmid"><div class="ih-n">'+esc(it.name)+'</div><div class="bs">Контейнер · '+children.length+' '+plural(children.length)+'</div></div></div>':itemHead(it,true),body=head+(isContainer?'<button class="arow" data-q="inside">'+ICO.plus+'Добавить внутрь</button>':'<div class="agrid"><button class="atile big" data-q="add">'+ICO.plus+'<span>Получить</span></button></div><button class="arow" data-q="hist">'+ICO.hist+'История</button>')+'<button class="arow" data-q="edit">'+ICO.pen+'Редактировать</button><div class="asep"></div><button class="arow red" data-q="del">'+ICO.trash+'Удалить</button>'+(it._confirm?'<div class="confirm">Удалить «'+esc(it.name)+'»'+(isContainer?" вместе с содержимым":"")+'? Отменить это будет нельзя.<div class="cb2"><button class="no" id="cno">Оставить</button><button class="yes" id="cyes">Удалить</button></div></div>':'');sbox.innerHTML=shell("","",body,"");sbox.querySelector(".sfoot").remove();sbox.querySelector(".shead h2").remove();bindX();sbox.onclick=function(e){var b=e.target.closest("[data-q]");if(e.target.id==="cyes"){removeTree(it.id);closeEdit();render();toast("Удалено");return}if(e.target.id==="cno"){it._confirm=false;openActions(it);return}if(!b)return;var q=b.dataset.q;if(q==="inside")openCreate(it.id);else if(q==="add")openQty(it);else if(q==="hist")openHistory(it);else if(q==="edit")openEdit(it);else if(q==="del"){it._confirm=true;openActions(it)}};openSheet(function(){})}
function bulkDeleteTree(){var list=selected();if(!list.length)return;var names=list.map(function(i){return'<div class="brow"><div class="bmid"><div class="bn">'+esc(i.name)+'</div><div class="bs">'+(i.type==="container"?"Контейнер":i.qty+" шт")+'</div></div></div>'}).join("");sbox.innerHTML=shell("Удалить "+list.length+" "+plural(list.length)+"?","Содержимое выбранных контейнеров тоже будет удалено",'<div class="blist">'+names+'</div>','<button class="sec" id="cancel">Оставить</button><button class="save danger" id="ok">Удалить</button>');bindX();document.getElementById("cancel").onclick=closeEdit;document.getElementById("ok").onclick=function(){list.forEach(function(i){removeTree(i.id)});done("Удалено: "+list.length)};openSheet(function(){})}
BULK.del=bulkDeleteTree;
BULK.off=function(){var has=items.some(function(i){return i.sel&&i.type==="item"});if(!has){toast("Выберите обычные объекты");return}items.filter(function(i){return i.sel&&i.type==="container"}).forEach(function(i){i.sel=false});bulkWriteoff()};
BULK.inv=function(){bulkInventory(selected())};
BULK.cat=function(){items.filter(function(i){return i.sel&&i.type==="container"}).forEach(function(i){i.sel=false});bulkCat()};
document.getElementById("addbtn").addEventListener("click",function(){openCreate(null)});

/* Пример: двум позициям подставлены «фото» (нарисованные картинки), чтобы было видно, как выглядит карточка с фото */
function demoPhoto(name,draw){
  if(photos[name])return;
  var c=document.createElement("canvas");c.width=280;c.height=350;var g=c.getContext("2d");draw(g);
  photos[name]=c.toDataURL("image/jpeg",.85);
}
demoPhoto("Ноутбук",function(g){
  var gr=g.createLinearGradient(0,0,0,350);gr.addColorStop(0,"#dfe6ef");gr.addColorStop(1,"#b9c4d3");g.fillStyle=gr;g.fillRect(0,0,280,350);
  g.fillStyle="#2b2f36";g.beginPath();g.roundRect(55,105,170,115,8);g.fill();
  g.fillStyle="#4a7bd1";g.fillRect(64,114,152,97);
  g.fillStyle="#8a929e";g.beginPath();g.moveTo(35,228);g.lineTo(245,228);g.lineTo(255,244);g.lineTo(25,244);g.closePath();g.fill();
});
demoPhoto("Центрифуга",function(g){
  g.fillStyle="#f3f4f6";g.fillRect(0,0,280,350);
  g.fillStyle="#d1d5db";g.beginPath();g.ellipse(140,250,95,18,0,0,7);g.fill();
  g.fillStyle="#e5e7eb";g.strokeStyle="#9ca3af";g.lineWidth=3;g.beginPath();g.roundRect(55,150,170,100,16);g.fill();g.stroke();
  g.fillStyle="#9fb7d9";g.beginPath();g.ellipse(140,150,85,28,0,0,7);g.fill();g.stroke();
  g.fillStyle="#374151";g.fillRect(110,205,60,22);g.fillStyle="#34d399";g.fillRect(116,211,20,10);
});
render();
