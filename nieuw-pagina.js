// Foto-album, kalender en formulieren van de hoofdpagina's in het nieuwe ontwerp.
(function(){
  var q=function(s,r){return (r||document).querySelector(s)}, qa=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  // fotoalbum: een klik op een kleine foto toont ze groot
  qa('.album').forEach(function(al){
    var groot=q('.album-foto',al), eigen=groot.src, knoppen=qa('.album-rij button',al);
    knoppen.forEach(function(k){
      var zelf=k.dataset.bron==='zelf', src=zelf?eigen:q('img',k).src, alt=k.dataset.alt||'';
      if(zelf)q('img',k).src=src;
      k.addEventListener('click',function(){knoppen.forEach(function(x){x.classList.toggle('aan',x===k)});groot.src=src;groot.alt=alt;al.classList.toggle('detail',k.dataset.bron!=='zelf')});
    });
  });
  if(!q('#kaartbron'))return;   // alleen de homepage heeft de kaart met kalender en formulieren
  q('#moment .kaartplek').appendChild(q('#kaartbron').content.firstElementChild);
  function toonTab(naam){
    qa('.keuze button').forEach(function(b){b.setAttribute('aria-selected', b.dataset.tab===naam ? 'true':'false')});
    qa('.paneel').forEach(function(p){p.hidden = p.dataset.paneel!==naam});
    var mom=q('#moment'); if(mom)mom.classList.toggle('breed',naam==='werken');
    var bk=q('#boek'), kp=q('.ns header'), grens=(kp?kp.getBoundingClientRect().bottom:0);
    if(bk&&bk.offsetParent&&bk.getBoundingClientRect().top<grens)window.scrollTo({top:window.scrollY+bk.getBoundingClientRect().top-grens-16,behavior:'smooth'});
  }
  qa('.keuze button').forEach(function(b){b.addEventListener('click',function(){toonTab(b.dataset.tab)})});
  qa('[data-open]').forEach(function(a){a.addEventListener('click',function(){toonTab(a.dataset.open)})});

  var richting='in', dag='woensdag 16 december', uur='09u00';
  function hoofd(t){return t.charAt(0).toUpperCase()+t.slice(1)}
  function duurTekst(min){var du=Math.floor(min/60), dm=min%60;return du?(du===1?'een':du)+' uur'+(dm?' en '+dm+' minuten':''):dm+' minuten'}
  // duur van de opname in minuten: per type pand, uittrede 75% van intrede, 45 minuten erbij voor de inventaris van het meubilair, zoals in StatePro
  function huurDuur(o,metMeubilair){var min=o&&o.dataset.duur?+o.dataset.duur:0; if(!min)return 0; if(richting!=='in')min=Math.max(15,Math.round(min*.75/15)*15); return min+(metMeubilair?45:0)}
  function werkHuur(){
    var o=q('#pand').selectedOptions[0], gekozen=!!(o&&o.dataset.in), opMaat=!!(o&&o.dataset.oa);
    q('#pand').classList.toggle('leeg',!gekozen&&!opMaat);
    q('#tariefHuur').innerHTML=opMaat?'<small>op aanvraag</small>':(gekozen?'€ '+o.dataset[richting]:'<small>vanaf</small> € '+(richting==='in'?140:125));
    q('#huurMaat').hidden=!opMaat;
    // duur per type pand: een uittrede duurt 75% van een intrede, afgerond op een kwartier
    var min=gekozen?huurDuur(o,false):0;
    q('#duurLabel').textContent=min?duurTekst(min):(opMaat?'duur op maat':'kies uw type pand voor de duur');
    q('#dagLabel').textContent=hoofd(dag);
    q('#bevestig').textContent='Leg '+dag+' om '+uur+' vast';
  }
  qa('#richting button').forEach(function(b){b.addEventListener('click',function(){qa('#richting button').forEach(function(x){x.classList.toggle('aan',x===b)});richting=b.dataset.r;werkHuur()})});
  q('#pand').addEventListener('change',werkHuur);
  var dagKn=qa('#dagen button');
  dagKn.forEach(function(b){b.addEventListener('click',function(){dagKn.forEach(function(x){x.classList.toggle('s',x.dataset.d===b.dataset.d)});dag=b.dataset.d;werkHuur()})});
  qa('#uren button').forEach(function(b){b.addEventListener('click',function(){qa('#uren button').forEach(function(x){x.classList.toggle('s',x===b)});uur=b.textContent;werkHuur()})});

  // huur: kalender, dan pand met supplementen, dan beide partijen, dan bevestiging (in het voorstel wordt niets verstuurd)
  (function(){
    var s1=q('#huurStap1'), s2=q('#huurStap2'), s3=q('#huurStap3'), kl=q('#huurKlaar'), fout=q('#huurFout'), pand=q('#pand'), rol='verhuurder';
    function v(id){return q('#'+id).value.trim()}
    function euro(n){return '€ '+n}
    function toon(x){[s1,s2,s3,kl].forEach(function(e){e.hidden=e!==x}); var bk=q('#boek'), kp=q('.ns header'), g=kp?kp.getBoundingClientRect().bottom:0, t=bk.getBoundingClientRect().top; if(t<g||t>window.innerHeight*.6)window.scrollTo({top:window.scrollY+t-g-16,behavior:'smooth'})}
    function rij(a,b){var d=document.createElement('div'), x=document.createElement('span'), y=document.createElement('b'); x.textContent=a; y.textContent=b; d.appendChild(x); d.appendChild(y); return d}
    // De samenvatting: opdracht, moment, tarief en gekozen supplementen, elk met wie of wat het telt.
    function samen(doel,alles){
      var o=pand.selectedOptions[0]; doel.innerHTML='';
      doel.appendChild(rij('Opdracht',(richting==='in'?'Intrede':'Uittrede')+', '+o.textContent.toLowerCase()));
      doel.appendChild(rij('Moment',hoofd(dag)+' om '+uur));
      var hd=huurDuur(o,q('#suMeub').checked); if(hd)doel.appendChild(rij('Duur','ongeveer '+duurTekst(hd)+(q('#suMeub').checked?', met inventaris':'')));
      if(alles)doel.appendChild(rij('Adres',v('huStraat')+' '+v('huNr')+(v('huBus')?' bus '+v('huBus'):'')+', '+v('huPc')+' '+v('huGem')));
      doel.appendChild(rij('Tarief',o.dataset.oa?'op aanvraag':euro(o.dataset[richting])+' per partij'));
      if(q('#suMeub').checked)doel.appendChild(rij('Inventaris meubilair',o.dataset.meub?euro(o.dataset.meub)+' per partij':'op aanvraag'));
      if(q('#suRegVol').checked)doel.appendChild(rij('Registratie contract en plaatsbeschrijving',euro(49)+' per dossier'));
      if(q('#suRegPb').checked)doel.appendChild(rij('Registratie plaatsbeschrijving',euro(35)+' per dossier'));
      if(q('#suSpoed').checked)doel.appendChild(rij('Spoedverslag binnen 24 uur',euro(50)+' per dossier'));
      if(alles){
        var ik=v('huVoornaam')+' '+v('huNaam');
        function namen(pre,mijn){
          var lijst=[mijn?ik:(q('#'+pre+'Later').checked?'gegevens volgen':v(pre+'Voornaam')+' '+v(pre+'Naam'))];
          qa('#'+pre+'Extra .hu-persoon').forEach(function(x){lijst.push(q('[data-v=voornaam]',x).value.trim()+' '+q('[data-v=naam]',x).value.trim())});
          return lijst.join(', ');
        }
        doel.appendChild(rij(qa('#hvExtra .hu-persoon').length?'Verhuurders':'Verhuurder',namen('hv',rol==='verhuurder')));
        doel.appendChild(rij(qa('#hhExtra .hu-persoon').length?'Huurders':'Huurder',namen('hh',rol==='huurder')));
        if(rol==='kantoor')doel.appendChild(rij('Aangevraagd door',ik+(v('huKantoor')?', '+v('huKantoor'):'')));
      }
    }
    function werkStap2(){var o=pand.selectedOptions[0]; q('#suMeubP').textContent=o&&o.dataset.meub?euro(o.dataset.meub)+' per partij':'op aanvraag'; samen(q('#huurSamen'),false)}
    function werkRol(){
      qa('#huRol button').forEach(function(b){b.classList.toggle('aan',b.dataset.rol===rol)});
      [['hh','huurder'],['hv','verhuurder']].forEach(function(x){var ik=rol===x[1]; q('#'+x[0]+'Ik').hidden=!ik; q('#'+x[0]+'Ander').hidden=ik});
      q('#huKantoorRij').hidden=rol!=='kantoor';
      ['hh','hv'].forEach(function(p){q('#'+p+'Velden').hidden=q('#'+p+'Later').checked});
    }
    pand.addEventListener('change',function(){fout.hidden=true;pand.classList.remove('fout')});
    q('#bevestig').addEventListener('click',function(){
      var o=pand.selectedOptions[0];
      if(!o||(!o.dataset.in&&!o.dataset.oa)){fout.hidden=false;pand.classList.add('fout');pand.focus();return}
      q('#huurFout2').hidden=true; werkStap2(); toon(s2);
    });
    // de twee registraties sluiten elkaar uit
    q('#suRegVol').addEventListener('change',function(){if(this.checked)q('#suRegPb').checked=false});
    q('#suRegPb').addEventListener('change',function(){if(this.checked)q('#suRegVol').checked=false});
    qa('.hu-supp input').forEach(function(c){c.addEventListener('change',werkStap2)});
    q('#huurTerug').addEventListener('click',function(){toon(s1)});
    q('#huurTerug2').addEventListener('click',function(){toon(s2)});
    s2.addEventListener('input',function(){q('#huurFout2').hidden=true});
    s3.addEventListener('input',function(){q('#huurFout3').hidden=true});
    q('#huurNaar3').addEventListener('click',function(){
      if(!v('huStraat')||!v('huNr')||!/^\d{4}$/.test(v('huPc'))||!v('huGem')){var f=q('#huurFout2');f.textContent='Vul het volledige adres in, met een postcode van vier cijfers.';f.hidden=false;return}
      q('#huurFout3').hidden=true; werkRol(); toon(s3);
    });
    qa('#huRol button').forEach(function(b){b.addEventListener('click',function(){rol=b.dataset.rol;werkRol()})});
    ['hh','hv'].forEach(function(p){q('#'+p+'Later').addEventListener('change',werkRol)});
    // extra personen per partij, hoogstens drie erbij
    function veldje(label,k,extra){return '<label class="wk-veld"><span>'+label+'</span><input type="text" data-v="'+k+'"'+(extra||'')+'></label>'}
    qa('[data-plus-partij]').forEach(function(knop){knop.addEventListener('click',function(){
      var doos=q('#'+knop.dataset.plusPartij+'Extra'), wie=knop.dataset.wie, d=document.createElement('div');
      d.className='hu-persoon';
      d.innerHTML='<div class="hu-persoon-kop"><b>Extra '+wie+'</b><button type="button" class="hu-weg">Verwijder<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4.500h6V7M6.500 7l.900 12a1.500 1.500 0 0 0 1.500 1.500h6.200a1.500 1.500 0 0 0 1.500-1.500l.900-12M10 11v6M14 11v6" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div><div class="wk-twee">'+veldje('Voornaam','voornaam')+veldje('Naam','naam')+veldje('Telefoon','tel',' inputmode="tel"')+veldje('E-mailadres','mail',' inputmode="email"')+'</div>';
      doos.appendChild(d); knop.hidden=doos.children.length>=3;
      q('.hu-weg',d).addEventListener('click',function(){d.remove();knop.hidden=false});
      q('input',d).focus();
    })});
    function partijFout(pre,wie){
      var t='';
      if(rol!==wie&&!q('#'+pre+'Later').checked){
        if(!v(pre+'Voornaam')||!v(pre+'Naam'))t='Vul de voornaam en naam van de '+wie+' in, of vink aan dat u ze nog niet hebt.';
        else if(!v(pre+'Tel')&&!v(pre+'Mail'))t='Vul een telefoonnummer of e-mailadres van de '+wie+' in.';
      }
      qa('#'+pre+'Extra .hu-persoon').forEach(function(x){
        if(t)return; var g=function(k){return q('[data-v='+k+']',x).value.trim()};
        if(!g('voornaam')||!g('naam'))t='Vul de voornaam en naam van elke extra '+wie+' in, of verwijder die persoon.';
        else if(!g('tel')&&!g('mail'))t='Vul een telefoonnummer of e-mailadres van elke extra '+wie+' in.';
      });
      return t;
    }
    q('#huurVerstuur').addEventListener('click',function(){
      var t='';
      if(!v('huVoornaam')||!v('huNaam'))t='Vul uw voornaam en naam in.';
      else if(!v('huTel')||!v('huMail'))t='Vul uw telefoonnummer en uw e-mailadres in.';
      else t=partijFout('hv','verhuurder')||partijFout('hh','huurder');
      if(!t&&!q('#huAkkoord').checked)t='Vink aan dat u akkoord gaat met de algemene voorwaarden en de privacyverklaring.';
      if(t){var f=q('#huurFout3');f.textContent=t;f.hidden=false;return}
      q('#huurDank').textContent='Bedankt, '+v('huVoornaam')+'. U krijgt binnen 1 werkdag een bevestiging van uw afspraak.';
      samen(q('#huurSamen2'),true); toon(kl);
    });
    q('#huurOpnieuw').addEventListener('click',function(){qa('input[type=text],textarea',q('[data-paneel=huur]')).forEach(function(e){e.value=''});qa('input[type=checkbox]',q('[data-paneel=huur]')).forEach(function(e){e.checked=false});rol='verhuurder';qa('.hu-extra').forEach(function(e){e.innerHTML=''});qa('[data-plus-partij]').forEach(function(k){k.hidden=false});toon(s1)});
  })();

  // ===== werken: zelfde panden, opties en tarieven als de configurator op de huidige site =====
  var WK={
    types:[
      {id:'studio',label:'Studio',groep:'studio',basis:1},
      {id:'appartement',label:'Appartement',groep:'appartement',basis:1},
      {id:'rijwoning',label:'Rijwoning',groep:'woning',basis:2},
      {id:'halfopen',label:'Halfopen bebouwing',groep:'woning',basis:2},
      {id:'open',label:'Open bebouwing',groep:'open',basis:2},
      {id:'garage',label:'Garage of berging',groep:'garage',basis:0},
      {id:'commercieel',label:'Commercieel vastgoed',groep:null,basis:0},
      {id:'kantoor',label:'Kantoor',groep:null,basis:0},
      {id:'andere',label:'Andere',groep:null,basis:0}
    ],
    // [werfadres volledig, werfadres aanpalend, naburig volledig, naburig aanpalend]
    prijs:{
      aanvang:{studio:[190,150,155,125],appartement:[260,210,225,180],woning:[285,230,240,190],open:[305,245,260,210],garage:[90,70,90,70]},
      einde:{studio:[152,120,124,100],appartement:[208,168,180,144],woning:[228,184,192,152],open:[244,196,208,168],garage:[72,56,72,56]}
    },
    bouwlaag:{aanvang:[90,72],einde:[72,58]},
    contact:{aanvang:50,einde:0},
    openbaar:{aanvang:100,einde:80},
    inkomhal:{aanvang:75,einde:60},
    gang:{aanvang:75,einde:60},
    traphal:{aanvang:20,einde:16},
    volume:{vanaf:4,procent:10},
    maxPanden:10
  };
  // ---- werken in vier stappen: opdracht, panden, adressen, gegevens. Zelfde tarieven en regels als de configurator. ----
  var wkApp=q('#wkApp');
  function wkLeegAdres(){return {straat:'',nr:'',bus:'',pc:'',gem:''}}
  function wkNieuwPand(ligging){var p=wkLeegAdres();p.ligging=ligging||'naburig';p.type='';p.lagen=2;p.scope='volledig';p.gemeen=false;p.gemLagen=0;p.eigenaar='heb';p.evoornaam='';p.enaam='';p.etel='';p.email='';return p}
  var wk;
  function wkBegin(){wk={fase:'aanvang',datum:'',openbaar:false,werf:wkLeegAdres(),stap:1,open:0,klaar:false,fout:'',voornaam:'',naam:'',bedrijf:'',tel:'',mail:'',bericht:'',panden:[wkNieuwPand()]}}
  wkBegin();
  var WK_GROEPEN=[['Appartementen',['studio','appartement']],['Woningen',['rijwoning','halfopen','open']],['Overige',['garage']],['Op aanvraag',['commercieel','kantoor','andere']]];
  function wkEuro(n){return '€ '+Number(n).toLocaleString('nl-BE',{minimumFractionDigits:0,maximumFractionDigits:2})}
  function wkEuro2(n){return '€\u00a0'+Number(n).toLocaleString('nl-BE',{minimumFractionDigits:2,maximumFractionDigits:2})}
  function wkEsc(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
  function wkTid(id){return WK.types.filter(function(x){return x.id===id})[0]||null}
  function wkT(p){return wkTid(p.type)}
  function wkGebouw(t){return !!t&&(t.groep==='studio'||t.groep==='appartement')}
  function wkMetLagen(t){return !!t&&(t.groep==='woning'||t.groep==='open')}
  function wkMv(n){return n===1?'verdieping':'verdiepingen'}
  function wkAdr(p){return p.ligging==='werfadres'?wk.werf:p}
  function wkAdresTekst(a){var s=(a.straat+' '+a.nr).trim()+(a.bus?' bus '+a.bus:'');return s}
  function wkAdresVol(a){return a.straat.trim()&&a.nr.trim()&&/^\d{4}$/.test(a.pc.trim())&&a.gem.trim()}
  // Berekent een pand: basistarief en supplementen, zoals in de configurator.
  function wkPand(p){
    var t=wkT(p); if(!t)return {t:null,bedrag:undefined,regels:[]};
    if(!t.groep)return {t:t,bedrag:null,regels:[]};
    if(p.ligging==='werfadres')p.scope='volledig';
    var f=wk.fase, kol=(p.ligging==='werfadres'?0:2)+(p.scope==='volledig'?0:1), basis=WK.prijs[f][t.groep][kol], regels=[], som=basis;
    function plus(tekst,b){regels.push({tekst:tekst,bedrag:b});som+=b}
    var lagen=t.vast?t.vast:(wkMetLagen(t)?p.lagen:t.basis), extra=t.groep!=='garage'&&lagen>t.basis?lagen-t.basis:0;
    if(extra){var bl=WK.bouwlaag[f][p.scope==='volledig'?0:1];plus(extra+' extra '+wkMv(extra)+(extra>1?' × '+wkEuro(bl):''),bl*extra)}
    if(p.ligging==='naburig'&&p.eigenaar==='geen'&&WK.contact[f])plus('Eigenaar opzoeken, vast supplement',WK.contact[f]);
    if(wkGebouw(t)&&p.gemeen){
      var perLaag=WK.gang[f]+WK.traphal[f];
      plus('Gemeenschappelijke delen: inkomhal',WK.inkomhal[f]);
      if(p.gemLagen)plus('Gemeenschappelijke delen: gang en traphal, '+p.gemLagen+' '+wkMv(p.gemLagen)+(p.gemLagen>1?' × '+wkEuro(perLaag):''),perLaag*p.gemLagen);
    }
    return {t:t,basis:basis,bedrag:som,regels:regels};
  }
  function wkTotaal(){
    var som=0, oa=false, gekozen=0;
    wk.panden.forEach(function(p){var r=wkPand(p);if(r.bedrag===null){oa=true;gekozen++}else if(r.bedrag!==undefined){som+=r.bedrag;gekozen++}});
    if(wk.openbaar)som+=WK.openbaar[wk.fase];
    var bruto=som, korting=wk.panden.length>=WK.volume.vanaf?Math.round(som*WK.volume.procent)/100:0;
    som=Math.round((bruto-korting)*100)/100;
    var btw=Math.round(som*21)/100;
    return {bruto:bruto,korting:korting,som:som,btw:btw,incl:Math.round((som+btw)*100)/100,opAanvraag:oa,gekozen:gekozen};
  }
  function wkBasis(id,p){var t=wkTid(id);return t&&t.groep?WK.prijs[wk.fase][t.groep][p.ligging==='werfadres'?0:2+(p.scope==='volledig'?0:1)]:null}
  function wkKort(p){
    var t=wkT(p), wat=p.ligging==='werfadres'?'werfadres':'buurpand'; if(!t)return wat+' · type nog te kiezen';
    return t.label+' · '+wat+(t.groep?' · '+(p.scope==='volledig'?'volledig pand':'enkel langs de werf'):'');
  }
  function wkNaam(p,i){var a=wkAdresTekst(wkAdr(p));return 'Pand '+(i+1)+(a?' · '+a:'')}
  function wkSeg(naam,waarde,opties,i){
    return '<div class="seg breed">'+opties.map(function(o){return '<button type="button" data-zet="'+naam+'" data-w="'+o[0]+'"'+(i!==undefined?' data-i="'+i+'"':'')+(o[2]?' disabled':'')+(waarde===o[0]?' class="aan"':'')+'>'+o[1]+'</button>'}).join('')+'</div>';
  }
  function wkTeller(naam,waarde,i,label){
    return '<div class="teller klein-t"><button type="button" data-tel="'+naam+'" data-stap="-1" data-i="'+i+'" aria-label="'+label+' minder">−</button><output>'+waarde+'</output><button type="button" data-tel="'+naam+'" data-stap="1" data-i="'+i+'" aria-label="'+label+' meer">+</button></div>';
  }
  function wkVeld(label,veld,waarde,doel,extra){
    return '<label class="wk-veld '+(extra&&extra.k||'')+'"><span>'+label+'</span><input type="text" data-veld="'+veld+'"'+doel+' value="'+wkEsc(waarde)+'"'+(extra&&extra.a||'')+'></label>';
  }
  function wkAdresVelden(a,doel){
    return '<div class="wk-adres">'+wkVeld('Straat','straat',a.straat,doel,{k:'straat',a:' autocomplete="address-line1"'})+wkVeld('Nummer','nr',a.nr,doel,{k:'nr'})+wkVeld('Bus','bus',a.bus,doel,{k:'bus'})
      +wkVeld('Postcode','pc',a.pc,doel,{k:'pc',a:' inputmode="numeric" maxlength="4" autocomplete="postal-code"'})+wkVeld('Gemeente','gem',a.gem,doel,{k:'gem',a:' autocomplete="address-level2"'})+'</div>';
  }
  var WK_STAPPEN=['Opdracht','Panden','Adressen','Gegevens'];
  function wkStappen(){
    return '<ol class="wk-stappen">'+WK_STAPPEN.map(function(n,i){var nr=i+1, k=nr===wk.stap?'nu':(nr<wk.stap?'af':'');
      return '<li class="'+k+'"><button type="button" data-stap-naar="'+nr+'"'+(nr>wk.stap?' disabled':'')+'>'+n+'</button></li>'}).join('')+'</ol>';
  }
  // De offerte: per pand het basistarief en elk supplement apart, dan het totaal.
  function wkOfferte(titel){
    var r=wkTotaal(), h='<div class="wk-off"><div class="wk-off-kop"><b>'+titel+'</b><span>'+(wk.fase==='einde'?'Einde werken':'Aanvang werken')+' · bedragen excl. btw</span></div>';
    wk.panden.forEach(function(p,i){var x=wkPand(p), t=x.t;
      h+='<div class="wk-off-pand"><div class="wk-off-t"><b>'+wkEsc(wkNaam(p,i))+'</b><b>'+(x.bedrag===null?'op aanvraag':(x.bedrag===undefined?'':wkEuro(x.bedrag)))+'</b></div>';
      if(!t)h+='<div class="wk-off-r leeg"><span>Kies het type pand om het tarief te zien.</span></div>';
      else if(!t.groep)h+='<div class="wk-off-r"><span>'+t.label+', tarief op maat</span><span>op aanvraag</span></div>';
      else {
        h+='<div class="wk-off-r"><span>'+t.label+', '+(p.ligging==='werfadres'?'werfadres':'buurpand')+', '+(p.scope==='volledig'?'volledig pand':'enkel langs de werf')+'</span><span>'+wkEuro(x.basis)+'</span></div>';
        x.regels.forEach(function(l){h+='<div class="wk-off-r"><span>'+l.tekst+'</span><span>'+wkEuro(l.bedrag)+'</span></div>'});
      }
      h+='</div>';
    });
    if(wk.openbaar)h+='<div class="wk-off-pand"><div class="wk-off-t"><b>Openbaar domein</b><b>'+wkEuro(WK.openbaar[wk.fase])+'</b></div><div class="wk-off-r"><span>Voetpad en rijweg voor de werf</span></div></div>';
    var heeft=r.gekozen||wk.openbaar, leeg='€\u00a0…';
    var vol=wk.panden.length>=WK.volume.vanaf;
    h+='<div class="wk-off-sub">'+(vol&&heeft?'<div><span>Subtotaal</span><span>'+wkEuro2(r.bruto)+'</span></div><div class="wk-korting"><span><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="currentColor"/><path d="m8 12.300 2.700 2.700L16 9.500" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>Volumekorting '+WK.volume.procent+'%<small>vanaf '+WK.volume.vanaf+' panden</small></span><span>− '+wkEuro2(r.korting)+'</span></div>':'')+'<div><span>Subtotaal excl. btw</span><span>'+(heeft?wkEuro2(r.som):leeg)+'</span></div><div><span>Btw 21%</span><span>'+(heeft?wkEuro2(r.btw):leeg)+'</span></div></div>';
    return h+'<div class="wk-off-tot"><span>Totaal incl. btw'+(r.opAanvraag?'<small>Zonder de panden op aanvraag.</small>':'')+'</span><b>'+(r.opAanvraag&&!r.som?'<em>op aanvraag</em>':((heeft?wkEuro2(r.incl):leeg)+(r.opAanvraag?'<small>+ op aanvraag</small>':'')))+'</b></div></div>';
  }
  function wkNav(terug,tekst,attr){
    return '<!--nav-->'+(wk.fout?'<p class="wk-fout">'+wk.fout+'</p>':'')+'<div class="wk-nav">'+(terug?'<button type="button" class="knop licht" data-stap-naar="'+terug+'">Ga terug</button>':'<span></span>')+'<button type="button" class="knop blauw" '+attr+'>'+tekst+'</button></div>';
  }
  function wkStap1(){
    var f=wk.fase;
    return '<p class="wk-vraag">Welke plaatsbeschrijving hebt u nodig?</p>'
      +'<div class="wk-keuzes stapel">'
      +'<button type="button" data-zet="fase" data-w="aanvang"'+(f==='aanvang'?' class="aan"':'')+'><i></i><span><b>Aanvang werken</b><small>We leggen de toestand vast voor de werken starten.</small></span></button>'
      +'<button type="button" data-zet="fase" data-w="einde"'+(f==='einde'?' class="aan"':'')+'><i></i><span><b>Einde werken</b><small>Na de werken vergelijken we punt per punt met het eerste verslag.</small></span></button>'
      +'</div>'+wkNav(0,'Volgende','data-stap-naar="2"');
  }
  function wkTypeKeuze(p,i){
    var t=wkT(p);
    return '<select data-kies="type" data-i="'+i+'" aria-label="Type pand"'+(t?'':' class="leeg"')+'><option value=""'+(t?'':' selected')+' disabled hidden>Kies het type pand</option>'
      +WK_GROEPEN.map(function(g){return '<optgroup label="'+g[0]+'">'+g[1].map(function(id){var x=wkTid(id), b=wkBasis(id,p);return '<option value="'+id+'"'+(p.type===id?' selected':'')+'>'+x.label+(b===null?'':' · '+wkEuro(b))+'</option>'}).join('')+'</optgroup>'}).join('')+'</select>';
  }
  function wkPandOpen(p,i){
    var t=wkT(p), f=wk.fase, r=wkPand(p), werf=p.ligging==='werfadres', anderWerf=wk.panden.some(function(x,j){return j!==i&&x.ligging==='werfadres'});
    var h='<div class="wk-pand open"><div class="wk-kop"><b class="wk-titel">Pand '+(i+1)+'</b><span class="wk-bedrag">'+(r.bedrag===null?'op aanvraag':(r.bedrag===undefined?'':wkEuro(r.bedrag)))+'</span></div>'
      +wkSeg('ligging',p.ligging,[['naburig','Een buurpand'],['werfadres','Het werfadres zelf',anderWerf]],i)
      +wkTypeKeuze(p,i);
    if(t&&!t.groep)h+='<p class="wk-hulp">Voor dit type pand maken we een tarief op maat. U krijgt het binnen 1 werkdag.</p>';
    if(t&&t.groep){
      if(werf)h+='<p class="wk-hulp">Het werfadres nemen we altijd volledig op, elke ruimte.</p>';
      else h+=wkSeg('scope',p.scope,[['volledig','Volledig pand · '+wkEuro(WK.prijs[f][t.groep][2])],['aanpalend','Enkel langs de werf · '+wkEuro(WK.prijs[f][t.groep][3])]],i)
        +'<p class="wk-hulp">'+(p.scope==='volledig'?'Elke ruimte. Aangeraden bij afbraak, nieuwbouw, grondwerken of werken aan de fundering.':'Alleen de ruimtes die aan de werf grenzen. Volstaat bij kleinere verbouwingen zonder invloed op de draagstructuur.')+'</p>';
      if(wkMetLagen(t))h+='<div class="wk-rij"><span><b>Verdiepingen</b><small>'+t.basis+' inbegrepen, gelijkvloers meegeteld. '+wkEuro(WK.bouwlaag[f][p.scope==='aanpalend'?1:0])+' per extra verdieping.</small></span>'+wkTeller('lagen',p.lagen,i,'Een verdieping')+'</div>';
      if(wkGebouw(t)){
        h+='<label class="wk-rij"><input type="checkbox" data-vink="gemeen" data-i="'+i+'"'+(p.gemeen?' checked':'')+'><span><b>Ook de gemeenschappelijke delen</b><small>Inkomhal '+wkEuro(WK.inkomhal[f])+', gang en traphal '+wkEuro(WK.gang[f]+WK.traphal[f])+' per verdieping. 1 keer per gebouw aanduiden.</small></span></label>';
        if(p.gemeen)h+='<div class="wk-binnen"><div class="wk-rij"><span><b>Verdiepingen met gang en traphal</b><small>0 als we enkel de inkomhal opnemen</small></span>'+wkTeller('gemLagen',p.gemLagen,i,'Een verdieping')+'</div></div>';
      }
    }
    if(!werf&&WK.contact[f])h+='<label class="wk-rij"><input type="checkbox" data-vink="zoek" data-i="'+i+'"'+(p.eigenaar==='geen'?' checked':'')+'><span><b>Ik heb geen contactgegevens van de eigenaar</b></span><i class="wk-p">'+wkEuro(WK.contact[f])+'</i></label>';
    h+='<div class="wk-pandvoet">'+(wk.panden.length>1?'<button type="button" class="wk-weg" data-weg="'+i+'">Verwijder dit pand<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4.500h6V7M6.500 7l.900 12a1.500 1.500 0 0 0 1.500 1.500h6.200a1.500 1.500 0 0 0 1.500-1.500l.900-12M10 11v6M14 11v6" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg></button>':'<span></span>')+'<button type="button" class="knop licht wk-klaarknop" data-dicht="'+i+'">Klaar</button></div></div>';
    return h;
  }
  function wkPandDicht(p,i){
    var r=wkPand(p);
    return '<button type="button" class="wk-pand dicht" data-open="'+i+'"><span class="wk-nr">'+(i+1)+'</span><span class="wk-samen"><b>'+wkEsc(wkNaam(p,i))+'</b><small>'+wkKort(p)+'</small></span><span class="wk-bedrag">'+(r.bedrag===null?'op aanvraag':(r.bedrag===undefined?'':wkEuro(r.bedrag)))+'</span><span class="wk-wijzig">Wijzig</span></button>';
  }
  function wkStap2(){
    var h='<p class="wk-vraag">Welke panden beschrijven we?</p><p class="wk-hulp boven">Voeg elk pand apart toe. In een appartementsgebouw telt elk appartement als een pand. Alle tarieven zijn exclusief btw.</p>';
    wk.panden.forEach(function(p,i){h+=i===wk.open?wkPandOpen(p,i):wkPandDicht(p,i)});
    h+=wk.panden.length<WK.maxPanden?'<button type="button" class="wk-plus" data-plus>+ Pand toevoegen</button>':'<p class="wk-hulp">Meer dan tien panden? Vermeld het in de laatste stap, dan bekijken we uw project samen.</p>';
    h+='<label class="wk-schakel"><input type="checkbox" data-vink="openbaar"'+(wk.openbaar?' checked':'')+'><span><b>Ook het voetpad en de rijweg opnemen</b><small>Het openbaar domein voor de werf</small></span><i class="wk-p">'+wkEuro(WK.openbaar[wk.fase])+'</i></label>';
    return h+wkNav(1,'Volgende','data-stap-naar="3"');
  }
  function wkStap3(){
    var f=wk.fase, werfpand=wk.panden.some(function(p){return p.ligging==='werfadres'});
    var h='<p class="wk-vraag">Waar gebeuren de werken?</p>'+(werfpand?'<p class="wk-hulp boven">Dit is ook het adres van het pand dat u als werfadres aanduidde.</p>':'')+wkAdresVelden(wk.werf,' data-werf')
      +'<label class="wk-veld datum"><span>'+(f==='einde'?'Einde van de werken':'Start van de werken')+' <em>optioneel</em></span><input type="date" data-veld="datum" value="'+wkEsc(wk.datum)+'"></label>';
    wk.panden.forEach(function(p,i){
      if(p.ligging==='werfadres')return;
      var t=wkT(p), doel=' data-i="'+i+'"';
      h+='<div class="wk-adresblok"><p class="wk-vraag">Pand '+(i+1)+'<small>'+(t?t.label+', buurpand':'buurpand')+'</small></p>'+wkAdresVelden(p,doel);
      h+=p.eigenaar==='heb'
        ?'<p class="wk-tussen">Eigenaar <em>een telefoonnummer of e-mailadres volstaat</em></p><div class="wk-twee">'+wkVeld('Voornaam','evoornaam',p.evoornaam,doel)+wkVeld('Naam','enaam',p.enaam,doel)+wkVeld('Telefoon','etel',p.etel,doel,{a:' inputmode="tel"'})+wkVeld('E-mailadres','email',p.email,doel,{a:' inputmode="email"'})+'</div>'
        :'<p class="wk-hulp">Eigenaar: u gaf aan dat u geen contactgegevens hebt. Wij zoeken de eigenaar op tegen het vaste supplement van '+wkEuro(WK.contact[f])+' excl. btw.</p>';
      h+='</div>';
    });
    return h+wkNav(2,'Volgende','data-stap-naar="4"');
  }
  function wkOverzicht(){return ''}
  function wkStap4(){
    return wkOverzicht()
      +'<p class="wk-vraag">Wie mogen we contacteren?</p>'
      +'<div class="wk-twee">'+wkVeld('Voornaam','voornaam',wk.voornaam,'',{a:' autocomplete="given-name"'})+wkVeld('Naam','naam',wk.naam,'',{a:' autocomplete="family-name"'})+wkVeld('Telefoon','tel',wk.tel,'',{a:' inputmode="tel" autocomplete="tel"'})+wkVeld('E-mailadres','mail',wk.mail,'',{a:' inputmode="email" autocomplete="email"'})+'</div>'
      +wkVeld('Bedrijf <em>optioneel</em>','bedrijf',wk.bedrijf,'',{k:'breed'})
      +'<label class="wk-veld breed"><span>Bericht <em>optioneel</em></span><textarea data-veld="bericht" rows="3">'+wkEsc(wk.bericht)+'</textarea></label>'
      +wkNav(3,'Verstuur mijn aanvraag','data-verstuur')
      +'<p class="klein">U krijgt binnen 1 werkdag een bevestiging. U betaalt nu nog niets.</p>';
  }
  function wkKlaar(){
    return '<div class="wk-klaar"><i><svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg></i><h3>Uw aanvraag is binnen.</h3><p>Bedankt'+(wk.voornaam.trim()?', '+wkEsc(wk.voornaam.trim()):'')+'. U krijgt binnen 1 werkdag een bevestiging met dit overzicht. Daarna spreken wij met de eigenaars af.</p></div><button type="button" class="knop licht vol" data-opnieuw>Nieuwe aanvraag</button>';
  }
  function wkTeken(){
    var kop=wk.klaar?'':'<div class="wk-hoofd"><h3>Bereken uw tarief</h3><span>Stap '+wk.stap+' / '+WK_STAPPEN.length+'</span></div>'+wkStappen();
    var delen=(wk.klaar?wkKlaar():[wkStap1,wkStap2,wkStap3,wkStap4][wk.stap-1]()).split('<!--nav-->');
    var werf=wkAdresVol(wk.werf)?'<div class="wk-meta eerste"><span>Werf</span><span>'+wkEsc(wkAdresTekst(wk.werf))+', '+wkEsc(wk.werf.pc)+' '+wkEsc(wk.werf.gem)+'</span></div>':'';
    wkApp.innerHTML='<div class="wk-raster"><div class="wk-links">'+kop+'<div class="wk-stap">'+delen[0]+'</div></div><aside class="wk-rechts">'+wkOfferte('Uw offerte')+werf+'</aside><div class="wk-onder">'+(delen[1]||'')+'</div></div>';
  }
  function wkAdresFout(){
    if(!wkAdresVol(wk.werf))return 'Vul het volledige werfadres in, met een postcode van vier cijfers.';
    var fout=''; wk.panden.forEach(function(p,i){if(!fout&&p.ligging!=='werfadres'&&!wkAdresVol(p))fout='Vul bij pand '+(i+1)+' het volledige adres in, met een postcode van vier cijfers.'});
    return fout;
  }
  function wkNaar(nr){
    wk.fout='';
    if(nr>=3&&wk.stap<=2){
      var zonder=-1; wk.panden.forEach(function(p,i){if(zonder<0&&!p.type)zonder=i});
      if(zonder>=0){wk.open=zonder;wk.fout='Kies bij pand '+(zonder+1)+' nog het type pand.';nr=2}
    }
    if(nr===4&&wk.stap<=3){var f=wkAdresFout(); if(f){wk.fout=f;nr=3}}
    wk.stap=nr; wkTeken(); wkInBeeld();
  }
  function wkInBeeld(){
    var bk=q('#boek'), kp=q('.ns header'), grens=kp?kp.getBoundingClientRect().bottom:0, top=bk.getBoundingClientRect().top;
    if(top<grens||top>window.innerHeight*.6)window.scrollTo({top:window.scrollY+top-grens-16,behavior:'smooth'});
  }
  wkApp.addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b||b.disabled)return;
    var d=b.dataset, p=d.i!==undefined?wk.panden[+d.i]:null;
    if(d.stapNaar){wkNaar(+d.stapNaar);return}
    if(d.zet){
      if(p){p[d.zet]=d.w; if(p.ligging==='werfadres')p.scope='volledig'; if(d.zet==='type'){var t=wkT(p);p.lagen=t&&t.basis?t.basis:1}} else wk[d.zet]=d.w;
      wk.fout=''; wkTeken(); return}
    if(d.tel&&p){var lagen=d.tel==='lagen'; p[d.tel]=Math.max(lagen?1:0,Math.min(lagen?12:30,(+p[d.tel]||0)+(+d.stap))); wkTeken(); return}
    if(d.open!==undefined){wk.open=+d.open;wk.fout='';wkTeken();return}
    if(d.dicht!==undefined){ if(!wk.panden[+d.dicht].type){wk.fout='Kies eerst het type pand.';wkTeken();return} wk.open=-1;wk.fout='';wkTeken();return}
    if(d.weg!==undefined){wk.panden.splice(+d.weg,1);wk.open=-1;wk.fout='';wkTeken();return}
    if('plus' in d){ if(wk.panden.length<WK.maxPanden){wk.panden.push(wkNieuwPand());wk.open=wk.panden.length-1;wk.fout='';wkTeken()} return}
    if('verstuur' in d){
      if(!wk.voornaam.trim()||!wk.naam.trim()){wk.fout='Vul uw voornaam en naam in.'} else if(!wk.tel.trim()&&!wk.mail.trim()){wk.fout='Vul een telefoonnummer of e-mailadres in.'} else {wk.fout='';wk.klaar=true}
      wkTeken(); if(wk.klaar)wkInBeeld(); return}
    if('opnieuw' in d){wkBegin();wkTeken();wkInBeeld()}
  });
  wkApp.addEventListener('input',function(e){
    var el=e.target, d=el.dataset; if(!d.veld)return;
    var ft=q('.wk-fout',wkApp); if(ft){ft.remove();wk.fout=''}
    if(d.werf!==undefined)wk.werf[d.veld]=el.value; else if(d.i!==undefined)wk.panden[+d.i][d.veld]=el.value; else wk[d.veld]=el.value;
  });
  wkApp.addEventListener('change',function(e){
    var el=e.target, d=el.dataset, p=d.i!==undefined?wk.panden[+d.i]:null;
    if(d.vink==='zoek'&&p){p.eigenaar=el.checked?'geen':'heb';wkTeken();return}
    if(d.vink){ if(p)p[d.vink]=el.checked; else wk[d.vink]=el.checked; wkTeken();return }
    if(d.kies==='type'&&p){p.type=el.value; var t=wkT(p); p.lagen=t&&t.basis?t.basis:1; wk.fout=''; wkTeken()}
  });
  function werkWerken(){wkTeken()}
  wkTeken();
  q('#eerst').addEventListener('click',function(){
    dagKn.forEach(function(x){x.classList.toggle('s',x.dataset.d==='woensdag 16 december')});
    qa('#uren button').forEach(function(x){x.classList.toggle('s',x.textContent==='09u00')});
    dag='woensdag 16 december';uur='09u00';werkHuur();
  });
  werkHuur();werkWerken();
  // tabblad uit het adres (?tab=werken) en vanuit het hulpje
  var tab=(new URLSearchParams(location.search)).get('tab');
  if(['huur','werken','kantoor'].indexOf(tab)>=0)toonTab(tab);
  window.nsHulpKeuze=function(w){toonTab(w);q('#boek').scrollIntoView({behavior:'smooth',block:'center'});return true};
})();
