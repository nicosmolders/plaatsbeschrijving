// Kop, gsm-menu en hulpje van het nieuwe ontwerp, voor alle pagina's.
(function(){
  var q=function(s,r){return (r||document).querySelector(s)}, qa=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  // gsm-menu
  var knop=q('.ns .menuknop'), menu=q('.ns #menu');
  if(knop&&menu)knop.addEventListener('click',function(){menu.hidden=!menu.hidden;knop.setAttribute('aria-expanded',menu.hidden?'false':'true')});
  // huidige pagina aanduiden in het menu
  var pad=location.pathname.replace(/index\.html$/,'');
  qa('.ns nav a, .ns #menu > a').forEach(function(a){var h=a.getAttribute('href'); if(h&&h!=='/'&&pad.indexOf(h)===0)a.classList.add('actief')});
  // hulpje rechtsonder
  var h=q('#hulp'), k=q('#hulpKnop'), tip=q('#hulpTip'); if(!h||!k)return;
  var gezien=false;
  function open(){h.hidden=false;if(tip)tip.hidden=true;k.setAttribute('aria-expanded','true');gezien=true}
  function dicht(){h.hidden=true;k.setAttribute('aria-expanded','false')}
  function vraag(aan){q('#hulpKeuzes').hidden=aan;q('#hulpContact').hidden=!aan;q('#hulpVraag').textContent=aan?'Geen probleem. Hoe bereikt u ons het liefst?':'Dag! Waarvoor zoekt u een plaatsbeschrijving?'}
  if(tip)tip.addEventListener('click',open);
  k.addEventListener('click',function(){h.hidden?open():dicht()});
  q('#hulpSluit').addEventListener('click',dicht);
  qa('[data-vraag]').forEach(function(b){b.addEventListener('click',function(){vraag(true);open()})});
  var DOEL={huur:'/?tab=huur#boek',werken:'/?tab=werken#boek',kantoor:'/immokantoren/'};
  qa('[data-hulp]').forEach(function(b){b.addEventListener('click',function(){
    var w=b.dataset.hulp;
    if(w==='vraag'||w==='terug'){vraag(w==='vraag');return}
    // een pagina kan zelf beslissen wat er gebeurt (de homepage springt naar de kalender)
    if(typeof window.nsHulpKeuze==='function'&&window.nsHulpKeuze(w)!==false){dicht();return}
    location.href=DOEL[w]||'/#boek';
  })});
  // wie al bezig is op de pagina, storen we niet; enkel op de homepage komt het hulpje vanzelf in beeld
  document.addEventListener('pointerdown',function(){gezien=true},true);
  if(pad==='/')setTimeout(function(){if(gezien)return; if(window.innerWidth<=600){if(tip)tip.hidden=false}else open()},2500);
})();
