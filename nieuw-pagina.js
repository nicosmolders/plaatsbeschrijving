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

  // ===== Huur: de kalender toont de echte vrije momenten uit StatePro (functie "agenda") =====
  var SB={url:'https://mxjwfzqroaylsytxtdtg.supabase.co',key:'sb_publishable_53Psgu6bEeKo6Q2ljf7auQ_gSNpWaXy',bedrijfId:'2405c237-5a2f-4906-89c3-df6d8dfda36c'};
  function sbKop(extra){var h={'Content-Type':'application/json',apikey:SB.key,Authorization:'Bearer '+SB.key};for(var k in extra||{})h[k]=extra[k];return h}
  function agenda(body){body.bedrijf_id=SB.bedrijfId;return fetch(SB.url+'/functions/v1/agenda',{method:'POST',headers:sbKop(),body:JSON.stringify(body)}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){return {status:r.status,j:j}})})}
  var richting='in', K={data:null,laadt:true,uit:false,dag:null,maand:null,uur:null,sleutel:'',meub:false,melding:''};
  function hoofd(t){return t.charAt(0).toUpperCase()+t.slice(1)}
  function duurTekst(min){return min+' minuten'}
  function datumTekst(iso,o){var p={timeZone:'UTC'};for(var k in o)p[k]=o[k];return new Date(iso+'T12:00:00Z').toLocaleDateString('nl-BE',p)}
  function dagTekst(iso){return datumTekst(iso,{weekday:'long',day:'numeric',month:'long'})}
  function uurTekst(u){return u.replace(':','u')}
  function plusMaand(ym,n){var p=ym.split('-').map(Number);return new Date(Date.UTC(p[0],p[1]-1+n,1)).toISOString().slice(0,7)}
  function soortNaam(){return richting==='in'?'Intrede (begin huur)':'Uittrede (einde huur)'}
  function pandKeuze(){var o=q('#pand').selectedOptions[0];return o&&(o.dataset.in||o.dataset.oa)?o:null}
  // de namen van de types zoals StatePro ze kent
  function pandNaam(o){var t=o?o.textContent.trim():'';return t==='Studio of studentenkamer'?'Studio / studentenkamer':t}
  function opMaat(){var o=pandKeuze();return !!(o&&o.dataset.oa)}
  function heeftMoment(){return !K.uit&&!opMaat()&&!!(K.dag&&K.uur)}
  function momentTekst(){return dagTekst(K.dag)+' om '+uurTekst(K.uur)}
  function meubAan(){var c=q('#suMeub');return !!(c&&c.checked)}
  // duur van de opname: StatePro rekent ze uit per type pand; de inventaris van het meubilair telt 45 minuten
  function huurDuur(){var o=pandKeuze();if(!o||!o.dataset.in||!K.data||!K.data.duur_min)return 0;return K.data.duur_min+(meubAan()===K.meub?0:(meubAan()?45:-45))}
  function laadKalender(){
    if(opMaat()){K.laadt=false;tekenKalender();return}
    var o=pandKeuze(), body={actie:'vrij',pandtype:o?pandNaam(o):'1-slaapkamerappartement',soort:soortNaam(),meubilair:!!o&&meubAan()}, sleutel=JSON.stringify(body);
    if(sleutel===K.sleutel&&K.data){tekenKalender();return}
    K.sleutel=sleutel;K.laadt=true;tekenKalender();
    agenda(body).then(function(a){
      if(K.sleutel!==sleutel)return;
      var j=a.j; K.laadt=false; K.meub=body.meubilair;
      K.uit=!(a.status===200&&j&&j.status==='ok'&&j.actief&&j.boekbaar&&j.dagen&&j.dagen.length);
      K.data=K.uit?null:j; tekenKalender();
    }).catch(function(){if(K.sleutel!==sleutel)return;K.laadt=false;K.uit=true;K.data=null;tekenKalender()});
  }
  function tekenKalender(){
    var o=pandKeuze(), maat=opMaat(), zonder=maat||(K.uit&&!K.laadt), kn=q('#bevestig');
    q('#pand').classList.toggle('leeg',!o);
    q('#tariefHuur').innerHTML=maat?'<small>op aanvraag</small>':(o?'€ '+o.dataset[richting]:'<small>vanaf</small> € '+(richting==='in'?140:125));
    q('#eerst').hidden=zonder; q('#maand').hidden=zonder; q('.uren',q('#huurStap1')).hidden=zonder;
    var m=q('#huurMaat'); m.hidden=!zonder&&!K.melding;
    m.textContent=K.melding||(maat?'Voor dit type pand maken we een tarief op maat. U krijgt binnen 1 werkdag ons tarief en een voorstel van dag en uur.':'Vraag uw afspraak aan. U krijgt binnen 1 werkdag een voorstel van dag en uur.');
    q('#huurStap1 h3').textContent=zonder?'Vraag uw afspraak aan':'Kies uw moment';
    q('#huurStap1 .sub').hidden=zonder;
    q('#huurStap1 > .klein').textContent=zonder?'U krijgt binnen 1 werkdag antwoord.':'U krijgt meteen een bevestiging per e-mail.';
    q('#maand').classList.toggle('laadt',K.laadt);
    if(zonder){kn.disabled=false;kn.textContent=maat?'Vraag uw tarief aan':'Vraag uw afspraak aan';return}
    if(K.laadt||!K.data){kn.disabled=true;kn.textContent='Vrije momenten ophalen';q('#duurLabel').textContent='';return}
    var dagen=K.data.dagen, per={}; dagen.forEach(function(x){per[x.datum]=x.tijden});
    var eersteM=dagen[0].datum.slice(0,7), laatsteM=dagen[dagen.length-1].datum.slice(0,7);
    if(!K.dag||!per[K.dag]){K.dag=dagen[0].datum;K.uur=per[K.dag][0]}
    if(!K.maand||K.maand<eersteM||K.maand>laatsteM)K.maand=K.dag.slice(0,7);
    if(K.dag.slice(0,7)!==K.maand){var e1=dagen.filter(function(x){return x.datum.indexOf(K.maand)===0})[0];if(e1){K.dag=e1.datum;K.uur=e1.tijden[0]}}
    if(!K.uur||per[K.dag].indexOf(K.uur)<0)K.uur=per[K.dag][0];
    var vandaag=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Brussels'});
    var jm=K.maand.split('-').map(Number), eersteDag=K.maand+'-01', leeg=(new Date(eersteDag+'T12:00:00Z').getUTCDay()+6)%7, aantal=new Date(Date.UTC(jm[0],jm[1],0)).getUTCDate();
    // weken die helemaal voorbij zijn, tonen we niet
    var start=1;
    if(K.maand===eersteM){var anker=vandaag.slice(0,7)===K.maand&&vandaag<dagen[0].datum?vandaag:dagen[0].datum, nr=+anker.slice(8);start=Math.max(1,nr-((leeg+nr-1)%7))}
    var h='<span class="k">ma</span><span class="k">di</span><span class="k">wo</span><span class="k">do</span><span class="k">vr</span><span class="k">za</span><span class="k">zo</span>';
    for(var i=0;i<(start===1?leeg:0);i++)h+='<span class="d ander"></span>';
    for(var n=start;n<=aantal;n++){
      var iso=K.maand+'-'+('0'+n).slice(-2);
      h+=per[iso]?'<button type="button" data-dag="'+iso+'"'+(iso===K.dag?' class="s" aria-pressed="true"':'')+' aria-label="'+dagTekst(iso)+'">'+n+'</button>':'<span class="d'+(iso===vandaag?' nu" title="Vandaag':'')+'">'+n+'</span>';
    }
    q('#dagen').innerHTML=h;
    q('#maand .m > span').textContent=hoofd(datumTekst(eersteDag,{month:'long',year:'numeric'}));
    var pijlen=qa('#maand .pijlen button'); pijlen[0].disabled=K.maand<=eersteM; pijlen[1].disabled=K.maand>=laatsteM;
    q('#uren').innerHTML=per[K.dag].map(function(u){return '<button type="button" data-uur="'+u+'"'+(u===K.uur?' class="s" aria-pressed="true"':'')+'>'+uurTekst(u)+'</button>'}).join('');
    q('#eerst b').textContent=dagTekst(dagen[0].datum)+' om '+uurTekst(dagen[0].tijden[0]);
    q('#dagLabel').textContent=hoofd(dagTekst(K.dag));
    var min=huurDuur(); q('#duurLabel').textContent=min?duurTekst(min):'kies uw type pand voor de duur';
    kn.disabled=false; kn.textContent='Leg '+momentTekst()+' vast';
  }
  function werkHuur(){K.melding='';laadKalender()}
  qa('#richting button').forEach(function(b){b.addEventListener('click',function(){qa('#richting button').forEach(function(x){x.classList.toggle('aan',x===b)});richting=b.dataset.r;werkHuur()})});
  q('#pand').addEventListener('change',werkHuur);
  q('#dagen').addEventListener('click',function(e){var b=e.target.closest('button[data-dag]');if(!b)return;K.dag=b.dataset.dag;K.uur=null;K.melding='';tekenKalender()});
  q('#uren').addEventListener('click',function(e){var b=e.target.closest('button[data-uur]');if(!b)return;K.uur=b.dataset.uur;K.melding='';tekenKalender()});
  qa('#maand .pijlen button').forEach(function(b,i){b.addEventListener('click',function(){K.maand=plusMaand(K.maand,i?1:-1);tekenKalender()})});
  q('#eerst').addEventListener('click',function(){if(!K.data)return;var d0=K.data.dagen[0];K.dag=d0.datum;K.maand=d0.datum.slice(0,7);K.uur=d0.tijden[0];tekenKalender()});

  // huur: kalender, dan pand met supplementen, dan beide partijen, dan bevestiging 
  (function(){
    var s1=q('#huurStap1'), s2=q('#huurStap2'), s3=q('#huurStap3'), kl=q('#huurKlaar'), fout=q('#huurFout'), pand=q('#pand'), rol='verhuurder';
    function v(id){return q('#'+id).value.trim()}
    function euro(n){return '€ '+n}
    function toon(x){[s1,s2,s3,kl].forEach(function(e){e.hidden=e!==x}); var bk=q('#boek'), kp=q('.ns header'), g=kp?kp.getBoundingClientRect().bottom:0, t=bk.getBoundingClientRect().top; if(t<g||t>window.innerHeight*.6)window.scrollTo({top:window.scrollY+t-g-16,behavior:'smooth'})}
    var RIJ_ICOON={Opdracht:'p-blad',Moment:'p-kalender',Duur:'p-klok',Adres:'i-pin',Tarief:'p-label','Spoedverslag binnen 24 uur':'p-bliksem','Inventaris meubilair':'p-lagen','Registratie contract en plaatsbeschrijving':'p-pen','Registratie plaatsbeschrijving':'p-pen'};
    function rij(a,b){var d=document.createElement('div'), x=document.createElement('span'), y=document.createElement('b'); x.innerHTML='<svg width="19" height="19" aria-hidden="true"><use href="#'+(RIJ_ICOON[a]||'p-persoon')+'"/></svg>'; x.appendChild(document.createTextNode(a)); y.textContent=b; d.appendChild(x); d.appendChild(y); return d}
    // De samenvatting: opdracht, moment, tarief en gekozen supplementen, elk met wie of wat het telt.
    function samen(doel,alles){
      var o=pand.selectedOptions[0]; doel.innerHTML='';
      doel.appendChild(rij('Opdracht',(richting==='in'?'Intrede':'Uittrede')+', '+o.textContent.toLowerCase()));
      doel.appendChild(rij('Moment',heeftMoment()?hoofd(momentTekst()):'Wij stellen u een moment voor'));
      var hd=heeftMoment()?huurDuur():0; if(hd)doel.appendChild(rij('Duur',duurTekst(hd)+(meubAan()?', met inventaris':'')));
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
    function werkStap2(){var o=pand.selectedOptions[0]; q('#suMeubP').textContent=o&&o.dataset.meub?euro(o.dataset.meub)+' per partij':'op aanvraag'; samen(q('#huurSamen'),false); q('#huIntrede').hidden=richting==='in'}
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
      if(K.laadt)return;
      q('#huurVerstuur').textContent=heeftMoment()?'Bevestig mijn afspraak':'Verstuur mijn aanvraag';
      q('#huurStap3 > .klein').textContent=(heeftMoment()?'U krijgt meteen een bevestiging per e-mail.':'U krijgt binnen 1 werkdag antwoord.')+' U betaalt nu nog niets.';
      q('#huurFout2').hidden=true; werkStap2(); toon(s2);
    });
    // de twee registraties sluiten elkaar uit
    q('#suRegVol').addEventListener('change',function(){if(this.checked)q('#suRegPb').checked=false});
    q('#suRegPb').addEventListener('change',function(){if(this.checked)q('#suRegVol').checked=false});
    qa('.hu-supp input').forEach(function(c){c.addEventListener('change',werkStap2)});
    q('#huurTerug').addEventListener('click',function(){toon(s1);laadKalender()});
    q('#huurTerug2').addEventListener('click',function(){toon(s2)});
    s2.addEventListener('input',function(){q('#huurFout2').hidden=true});
    s3.addEventListener('input',function(){q('#huurFout3').hidden=true});
    // ---- uittrede: de klant geeft zijn intredende plaatsbeschrijving mee (functie "intrede" in StatePro) ----
    var bestanden=[], MAX_BESTANDEN=10, sleep=q('#huSleep');
    function mb(n){return n<1048576?Math.max(1,Math.round(n/1024))+' kB':(n/1048576).toLocaleString('nl-BE',{maximumFractionDigits:1})+' MB'}
    function bestandFout(t){var f=q('#huBestandFout');f.textContent=t||'';f.hidden=!t}
    function tekenBestanden(){
      var ul=q('#huBestanden'); ul.textContent='';
      bestanden.forEach(function(b){
        var li=document.createElement('li'), n=document.createElement('span'), g=document.createElement('small'), w=document.createElement('button');
        n.textContent=b.file.name; g.textContent=mb(b.file.size); w.type='button'; w.className='hu-weg'; w.textContent='Verwijder'; w.setAttribute('aria-label','Verwijder '+b.file.name);
        w.addEventListener('click',function(){bestanden.splice(bestanden.indexOf(b),1);bestandFout('');tekenBestanden();q('#huBestand').focus()});
        li.appendChild(n);li.appendChild(g);li.appendChild(w);ul.appendChild(li);
      });
    }
    function voegToe(lijst){
      var t='';
      [].forEach.call(lijst||[],function(x){
        if(!/\.(pdf|jpe?g|png|heic)$/i.test(x.name))t=x.name+' kunnen we niet lezen. Kies een pdf of een foto.';
        else if(!x.size)t=x.name+' is leeg.';
        else if(x.size>50*1048576)t=x.name+' is groter dan 50 MB. Mail het ons gerust, dan voegen wij het toe.';
        else if(bestanden.length>=MAX_BESTANDEN)t='U kunt hoogstens '+MAX_BESTANDEN+' bestanden meegeven.';
        else if(!bestanden.some(function(b){return b.file.name===x.name&&b.file.size===x.size}))bestanden.push({file:x,kenmerk:null});
      });
      bestandFout(t); tekenBestanden();
    }
    q('#huBestand').addEventListener('change',function(){voegToe(this.files);this.value=''});
    ['dragenter','dragover'].forEach(function(e){sleep.addEventListener(e,function(ev){ev.preventDefault();sleep.classList.add('boven')})});
    ['dragleave','drop'].forEach(function(e){sleep.addEventListener(e,function(ev){ev.preventDefault();sleep.classList.remove('boven')})});
    sleep.addEventListener('drop',function(ev){voegToe(ev.dataTransfer&&ev.dataTransfer.files)});
    // naast het vak losgelaten: de browser mag het bestand niet openen, anders is het formulier leeg
    ['dragover','drop'].forEach(function(e){s2.addEventListener(e,function(ev){ev.preventDefault()})});
    function laadOp(b,meld){
      if(b.kenmerk)return Promise.resolve();
      return fetch(SB.url+'/functions/v1/intrede',{method:'POST',headers:sbKop(),body:JSON.stringify({actie:'plaats',naam:b.file.name,grootte:b.file.size})}).then(function(x){return x.json()}).then(function(j){
        if(j.status!=='ok')throw new Error(j.fout||'opladen');
        return new Promise(function(goed,mis){
          var x=new XMLHttpRequest(); x.open('PUT',j.url); x.setRequestHeader('Content-Type',j.type);
          x.upload.onprogress=function(e){if(e.lengthComputable)meld(e.loaded/e.total)};
          x.onload=function(){if(x.status>=200&&x.status<300){b.kenmerk=j.kenmerk;goed()}else mis(new Error('opladen '+x.status))};
          x.onerror=x.ontimeout=function(){mis(new Error('opladen'))}; x.timeout=600000; x.send(b.file);
        });
      });
    }
    // Geeft de regels voor de aanvraag terug. Lukt een bestand niet, dan gaat de aanvraag gewoon door.
    function laadAllesOp(kn){
      if(richting==='in'||!bestanden.length)return Promise.resolve({regels:[],mislukt:0});
      var uit={regels:[],mislukt:0}, tot=bestanden.length;
      return bestanden.reduce(function(p,b,i){return p.then(function(){
        var meld=function(d){kn.textContent='Bestand '+(tot>1?(i+1)+' van '+tot+' ':'')+'opladen, '+Math.round(d*100)+'%'}; meld(0);
        return laadOp(b,meld).then(function(){uit.regels.push('Intrede '+(i+1)+': https://www.inplaatsbeschrijvingen.be/i/'+b.kenmerk)},
          function(){uit.mislukt++;uit.regels.push('Intrede '+(i+1)+': opladen mislukt, vraag het bestand op bij de klant')});
      })},Promise.resolve()).then(function(){kn.textContent='Bezig met versturen';return uit});
    }
    q('#huurNaar3').addEventListener('click',function(){
      var f=q('#huurFout2'), kn=this;
      if(!v('huStraat')||!v('huNr')||!/^[1-9]\d{3}$/.test(v('huPc'))||!v('huGem')){f.textContent='Vul het volledige adres in, met een postcode van vier cijfers.';f.hidden=false;return}
      function door(){q('#huurFout3').hidden=true; werkRol(); toon(s3)}
      if(!heeftMoment()||meubAan()===K.meub){door();return}
      // met of zonder inventaris duurt de opname anders: nakijken of het gekozen moment dan nog vrij is
      kn.disabled=true;
      agenda({actie:'vrij',pandtype:pandNaam(pand.selectedOptions[0]),soort:soortNaam(),meubilair:meubAan()}).then(function(a){
        kn.disabled=false;
        var d=((a.j&&a.j.dagen)||[]).filter(function(x){return x.datum===K.dag})[0];
        if(a.status===200&&a.j&&a.j.status==='ok'&&!(d&&d.tijden.indexOf(K.uur)>=0)){f.textContent='Met de inventaris van het meubilair duurt de opname langer en past ze niet meer op '+momentTekst()+'. Ga terug en kies een ander moment.';f.hidden=false;return}
        door();
      }).catch(function(){kn.disabled=false;door()});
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
      if(!geldigMail(v('huMail'))){t='Uw e-mailadres klopt niet. Kijk het even na.'}
      else if(!geldigTel(v('huTel'))){t='Uw telefoonnummer klopt niet. Kijk het even na.'}
      if(t){var f2=q('#huurFout3');f2.textContent=t;f2.hidden=false;return}
      verstuurHuur(this);
    });
    function geldigMail(m){return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)}
    function geldigTel(x){var c=x.replace(/\D/g,'');return c.length>=9&&c.length<=15}
    function persoon(vn,an,tel,mail){return {voornaam:vn,achternaam:an,naam:(vn+' '+an).trim(),email:mail||null,telefoon:tel||null}}
    function partij(pre,wie){
      var lijst=[];
      if(rol===wie)lijst.push(persoon(v('huVoornaam'),v('huNaam'),v('huTel'),v('huMail')));
      else if(!q('#'+pre+'Later').checked)lijst.push(persoon(v(pre+'Voornaam'),v(pre+'Naam'),v(pre+'Tel'),v(pre+'Mail')));
      qa('#'+pre+'Extra .hu-persoon').forEach(function(x){var g=function(k){return q('[data-v='+k+']',x).value.trim()};lijst.push(persoon(g('voornaam'),g('naam'),g('tel'),g('mail')))});
      return lijst;
    }
    function verstuurHuur(kn){
      var tekstKn=kn.textContent; kn.disabled=true;
      laadAllesOp(kn).then(function(intrede){verstuurAanvraag(kn,tekstKn,intrede)});
    }
    function verstuurAanvraag(kn,tekstKn,intrede){
      var o=pand.selectedOptions[0], f=q('#huurFout3');
      var herkomst='Binnengekomen via rechtstreeks, startpagina '+location.pathname;
      try{
        var landing=sessionStorage.getItem('ipb_landing')||location.pathname, ref=sessionStorage.getItem('ipb_referrer')||'rechtstreeks', camp=sessionStorage.getItem('ipb_campagne');
        var bron=ref==='rechtstreeks'?'rechtstreeks':(ref.indexOf('google')>=0?'Google':ref.replace(/^https?:\/\//,'').split('/')[0]);
        herkomst='Binnengekomen via '+bron+', startpagina '+landing+(camp?' ('+camp+')':'');
      }catch(e){}
      var supp=[]; if(q('#suRegVol').checked)supp.push('Registratie huurcontract + plaatsbeschrijving (€ 49)'); if(q('#suRegPb').checked)supp.push('Registratie enkel plaatsbeschrijving (€ 35)'); if(q('#suSpoed').checked)supp.push('Spoedverslag binnen 24 uur (€ 50)');
      var vh=partij('hv','verhuurder'), hh=partij('hh','huurder');
      function lijn(titel,lijst,later){var r=lijst.map(function(x,i){return titel+' '+(i+1)+': '+[x.naam,x.email,x.telefoon].filter(Boolean).join(', ')}); if(later)r.push(titel+': gegevens volgen'); return r}
      var rolNaam={verhuurder:'Verhuurder / eigenaar',huurder:'Huurder',kantoor:'Kantoor of andere'}[rol];
      var notitie=[herkomst,
        'Algemene voorwaarden v1.0 + privacyverklaring aanvaard op '+new Date().toLocaleString('nl-BE'),
        'Rol: '+rolNaam, 'Opdracht: '+soortNaam(), 'Type pand: '+pandNaam(o),
        o.dataset.in?'Tarief: € '+o.dataset[richting]+' per partij':'Tarief op aanvraag',
        meubAan()&&'Bemeubeld: Bemeubeld', meubAan()&&'Inventaris meubilair: ja'+(o.dataset.meub?' (€ '+o.dataset.meub+' p.p.)':''),
        supp.length&&'Supplementen: '+supp.join(' · ')
      ].concat(intrede.regels,lijn('Verhuurder',vh,rol!=='verhuurder'&&q('#hvLater').checked),lijn('Huurder',hh,rol!=='huurder'&&q('#hhLater').checked),[
        rol==='kantoor'&&v('huKantoor')&&'Bedrijf: '+v('huKantoor'),
        v('huBericht')&&'Bericht: '+v('huBericht')]).filter(Boolean).join('\n');
      var lead={bedrijf_id:SB.bedrijfId,naam:(v('huVoornaam')+' '+v('huNaam')).trim(),email:v('huMail'),telefoon:v('huTel'),
        adres:v('huStraat')+' '+v('huNr')+(v('huBus')?' bus '+v('huBus'):'')+', '+v('huPc')+' '+v('huGem'),
        gewenste_datum:null,bron:'intake',status:'nieuw',gelezen:false,notities:notitie};
      var gesplitst={straat:v('huStraat'),huisnummer:v('huNr'),busnummer:v('huBus')||null,postcode:v('huPc'),gemeente:v('huGem')};
      var namen={voornaam:v('huVoornaam'),achternaam:v('huNaam')};
      if(rol==='kantoor'&&v('huKantoor'))namen.bedrijf=v('huKantoor');
      if(hh.length)namen.huurders=hh; if(vh.length)namen.verhuurders=vh;
      function samenvoeg(){var r={};[].forEach.call(arguments,function(x){for(var k in x)r[k]=x[k]});return r}
      function stuur(data){return fetch(SB.url+'/rest/v1/leads',{method:'POST',headers:sbKop({Prefer:'return=minimal'}),body:JSON.stringify(data)})}
      // kent de databank een kolom nog niet, dan zonder: alles staat ook leesbaar in de notitie
      function stuurVeilig(){
        return stuur(samenvoeg(lead,gesplitst,namen)).then(function(r){
          if(r.ok)return r;
          return r.text().then(function(tx){ if(!/column|schema cache/i.test(tx))throw new Error(tx); return stuur(samenvoeg(lead,gesplitst)).then(function(r2){ if(r2.ok)return r2; return stuur(lead).then(function(r3){if(!r3.ok)throw new Error('niet bewaard');return r3})})});
        });
      }
      function klaar(vast,voorkeur){
        q('#huurKlaar h3').textContent=vast?'Uw afspraak staat vast.':'Uw aanvraag is binnen.';
        q('#huurDank').textContent='Bedankt, '+v('huVoornaam')+'. '+(vast?'We komen langs op '+momentTekst()+'. U krijgt meteen een bevestiging per e-mail.':(voorkeur?'Uw voorkeur voor '+momentTekst()+' bevestigen we binnen 1 werkdag.':'U hoort binnen 1 werkdag van ons.'))+(intrede.mislukt?' Het opladen van uw intredende plaatsbeschrijving lukte niet. Mail ze naar info@inplaatsbeschrijvingen.be.':(intrede.regels.length?' We kregen ook uw intredende plaatsbeschrijving goed binnen.':''));
        samen(q('#huurSamen2'),true); toon(kl);
        if(window.ipbMeet)window.ipbMeet('generate_lead',{formulier:'kaart',opdracht:soortNaam(),type_pand:pandNaam(o),afspraak:vast?'ja':'nee'});
        K.sleutel='';K.data=null;
      }
      function mis(){f.textContent='Het versturen lukte niet. Bel of mail ons gerust, dan regelen we het meteen.';f.hidden=false;kn.disabled=false;kn.textContent=tekstKn}
      kn.disabled=true; kn.textContent='Bezig met versturen';
      if(!heeftMoment()){stuurVeilig().then(function(){kn.disabled=false;kn.textContent=tekstKn;klaar(false,false)}).catch(mis);return}
      agenda({actie:'boek',start:K.dag+'T'+K.uur,lead:samenvoeg(lead,gesplitst,namen),pandtype:pandNaam(o),soort:soortNaam(),meubilair:meubAan()}).then(function(a){
        var j=a.j||{};
        if(a.status===409||j.status==='bezet'){
          kn.disabled=false;kn.textContent=tekstKn;K.sleutel='';K.data=null;K.uur=null;
          toon(s1);laadKalender();K.melding='Dit moment is net door iemand anders vastgelegd. Kies een ander moment.';tekenKalender();return;
        }
        if(a.status===200&&j.status==='ok'&&j.id){kn.disabled=false;kn.textContent=tekstKn;klaar(true,false);return}
        throw new Error('niet vastgelegd');
      }).catch(function(){
        // vastleggen lukte technisch niet: de aanvraag gaat door met het gekozen moment als voorkeur
        lead.notities+='\nGekozen moment (nog te bevestigen): '+momentTekst(); lead.gewenste_datum=K.dag;
        stuurVeilig().then(function(){kn.disabled=false;kn.textContent=tekstKn;klaar(false,true)}).catch(mis);
      });
    }
    q('#huurOpnieuw').addEventListener('click',function(){qa('input[type=text],textarea',q('[data-paneel=huur]')).forEach(function(e){e.value=''});qa('input[type=checkbox]',q('[data-paneel=huur]')).forEach(function(e){e.checked=false});rol='verhuurder';bestanden=[];bestandFout('');tekenBestanden();qa('.hu-extra').forEach(function(e){e.innerHTML=''});qa('[data-plus-partij]').forEach(function(k){k.hidden=false});toon(s1);K.dag=null;K.uur=null;K.melding='';laadKalender()});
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
  function wkBegin(){wk={fase:'aanvang',datum:'',openbaar:false,akkoord:false,bezig:false,werf:wkLeegAdres(),stap:1,open:0,klaar:false,fout:'',voornaam:'',naam:'',bedrijf:'',tel:'',mail:'',bericht:'',panden:[wkNieuwPand()]}}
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
      +'<label class="hu-vink akkoord"><input type="checkbox" data-vink="akkoord"'+(wk.akkoord?' checked':'')+'><span>Ik ga akkoord met de <a href="/voorwaarden/" target="_blank" rel="noopener">algemene voorwaarden</a> en de <a href="/privacy/" target="_blank" rel="noopener">privacyverklaring</a>.</span></label>'
      +wkNav(3,wk.bezig?'Bezig met versturen':'Verstuur mijn aanvraag','data-verstuur'+(wk.bezig?' disabled':''))
      +'<p class="klein">U krijgt binnen 1 werkdag een bevestiging. U betaalt nu nog niets.</p>';
  }
  function wkKlaar(){
    return '<div class="wk-klaar"><i><svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg></i><h3>Uw aanvraag is binnen.</h3><p>Bedankt'+(wk.voornaam.trim()?', '+wkEsc(wk.voornaam.trim()):'')+'. U hoort binnen 1 werkdag van ons. Daarna spreken wij met de eigenaars af.</p></div><button type="button" class="knop licht vol" data-opnieuw>Nieuwe aanvraag</button>';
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
    if(WK.contact[wk.fase])wk.panden.forEach(function(p,i){if(!fout&&p.ligging!=='werfadres'&&p.eigenaar!=='geen'&&!p.etel.trim()&&!p.email.trim())fout='Vul bij pand '+(i+1)+' een telefoonnummer of e-mailadres van de eigenaar in, of vink aan dat u die gegevens niet hebt.'});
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
      var ml=wk.mail.trim(), tl=wk.tel.replace(/\D/g,'');
      if(!wk.voornaam.trim()||!wk.naam.trim())wk.fout='Vul uw voornaam en naam in.';
      else if(!wk.tel.trim()||!ml)wk.fout='Vul uw telefoonnummer en uw e-mailadres in.';
      else if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(ml))wk.fout='Uw e-mailadres klopt niet. Kijk het even na.';
      else if(tl.length<9||tl.length>15)wk.fout='Uw telefoonnummer klopt niet. Kijk het even na.';
      else if(!wk.akkoord)wk.fout='Vink aan dat u akkoord gaat met de algemene voorwaarden en de privacyverklaring.';
      else {wk.fout='';wk.bezig=true;wkTeken();wkVerstuur();return}
      wkTeken(); return}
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
    if(d.vink==='akkoord'){wk.akkoord=el.checked;var ft=q('.wk-fout',wkApp);if(ft){ft.remove();wk.fout=''}return}
    if(d.vink){ if(p)p[d.vink]=el.checked; else wk[d.vink]=el.checked; wkTeken();return }
    if(d.kies==='type'&&p){p.type=el.value; var t=wkT(p); p.lagen=t&&t.basis?t.basis:1; wk.fout=''; wkTeken()}
  });
  // ===== Werken: de aanvraag gaat als lead naar StatePro, met de panden en de offerte in leads.werken =====
  // Zelfde vorm als het vroegere aanvraagformulier (een dossier per pand), aangevuld met volumekorting en btw.
  function wkAanvraag(){
    var f=wk.fase, tot=wkTotaal(), n=wk.panden.length, factor=tot.korting?(100-WK.volume.procent)/100:1;
    var openbaarOp=wk.openbaar?Math.max(0,wk.panden.map(function(p){return p.ligging}).indexOf('werfadres')):-1;
    var panden=wk.panden.map(function(p,i){
      var t=wkT(p), r=wkPand(p), buur=p.ligging==='naburig', lagen=t.vast?t.vast:(wkMetLagen(t)?p.lagen:t.basis), extraL=t.groep&&t.groep!=='garage'&&lagen>t.basis?lagen-t.basis:0;
      var zoek=buur&&p.eigenaar==='geen', heeftE=buur&&!zoek&&(p.evoornaam.trim()||p.enaam.trim()||p.email.trim()||p.etel.trim());
      var bruto=r.bedrag===null?null:r.bedrag+(i===openbaarOp?WK.openbaar[f]:0);
      return {nr:i+1,ligging:p.ligging,scope:p.ligging==='werfadres'?'volledig':p.scope,type:t.id,type_label:t.label,
        bouwlagen:t.groep?lagen:null,extra_bouwlagen:extraL,
        straat:buur?p.straat.trim():null,huisnummer:buur?p.nr.trim():null,busnummer:buur?(p.bus.trim()||null):null,postcode:buur?p.pc.trim():null,gemeente:buur?p.gem.trim():null,
        eigenaar:heeftE?{voornaam:p.evoornaam.trim()||null,naam:p.enaam.trim()||null,email:p.email.trim()||null,telefoon:p.etel.trim()||null}:null,
        geen_contact:zoek,prijs_zonder_korting:bruto,prijs:bruto===null?null:Math.round(bruto*factor*100)/100,op_aanvraag:r.bedrag===null,
        supplementen:{openbaar_domein:i===openbaarOp,inkomhal:wkGebouw(t)&&p.gemeen,gang_verdiepingen:wkGebouw(t)&&p.gemeen?p.gemLagen:0,traphal_verdiepingen:wkGebouw(t)&&p.gemeen?p.gemLagen:0}};
    });
    // afronding van de korting per pand: het laatste pand met een prijs vangt het verschil op, zodat de som van de panden het totaal is
    var somP=0, laatste=null; panden.forEach(function(x){if(x.prijs!==null){somP+=x.prijs;laatste=x}});
    if(laatste)laatste.prijs=Math.round((laatste.prijs+tot.som-somP)*100)/100;
    return {prijslijst:'2026-12',btw:'21%',fase:f,panden:panden,regels:[],extra:{},
      subtotaal:tot.bruto,korting:tot.korting?{procent:WK.volume.procent,bedrag:tot.korting,reden:'volumekorting vanaf '+WK.volume.vanaf+' panden'}:null,
      totaal:tot.som,btw_procent:21,btw_bedrag:tot.btw,totaal_incl:tot.incl,opAanvraag:tot.opAanvraag};
  }
  function wkVerstuur(){
    var w=wkAanvraag(), a=wk.werf, werf=(a.straat.trim()+' '+a.nr.trim()+(a.bus.trim()?' bus '+a.bus.trim():'')+', '+a.pc.trim()+' '+a.gem.trim());
    var herkomst='Binnengekomen via rechtstreeks, startpagina '+location.pathname;
    try{
      var landing=sessionStorage.getItem('ipb_landing')||location.pathname, ref=sessionStorage.getItem('ipb_referrer')||'rechtstreeks', camp=sessionStorage.getItem('ipb_campagne');
      var bron=ref==='rechtstreeks'?'rechtstreeks':(ref.indexOf('google')>=0?'Google':ref.replace(/^https?:\/\//,'').split('/')[0]);
      herkomst='Binnengekomen via '+bron+', startpagina '+landing+(camp?' ('+camp+')':'');
    }catch(e){}
    var regels=[herkomst,'Algemene voorwaarden v1.0 + privacyverklaring aanvaard op '+new Date().toLocaleString('nl-BE'),
      'Opdracht: Plaatsbeschrijving '+(w.fase==='einde'?'einde':'aanvang')+' werken'];
    if(wk.datum)regels.push((w.fase==='einde'?'Einde van de werken':'Start van de werken')+': '+new Date(wk.datum+'T12:00:00').toLocaleDateString('nl-BE'));
    w.panden.forEach(function(p){
      var d=[p.type_label,p.ligging==='werfadres'?'werfadres':'naburig pand',p.scope==='volledig'?'volledig':'enkel aanpalende ruimtes'], sp=p.supplementen;
      if(p.extra_bouwlagen)d.push(p.bouwlagen+' verdiepingen');
      if(p.geen_contact)d.push('contactgegevens op te zoeken');
      if(sp.openbaar_domein)d.push('openbaar domein');
      if(sp.inkomhal)d.push('gemeenschappelijke delen: inkomhal'+(sp.gang_verdiepingen?', gang en traphal op '+sp.gang_verdiepingen+' '+wkMv(sp.gang_verdiepingen):''));
      var adres=p.ligging==='werfadres'?werf:p.straat+' '+p.huisnummer+(p.busnummer?' bus '+p.busnummer:'')+', '+p.postcode+' '+p.gemeente;
      regels.push('Pand '+p.nr+': '+d.join(', ')+'; '+adres+'; '+(p.op_aanvraag?'tarief op aanvraag':wkEuro2(p.prijs_zonder_korting)));
      if(p.eigenaar)regels.push('Eigenaar pand '+p.nr+': '+[[p.eigenaar.voornaam,p.eigenaar.naam].filter(Boolean).join(' '),p.eigenaar.email,p.eigenaar.telefoon].filter(Boolean).join(', '));
    });
    if(w.korting)regels.push('Subtotaal: '+wkEuro2(w.subtotaal),'Volumekorting '+w.korting.procent+'%: - '+wkEuro2(w.korting.bedrag));
    regels.push('Tarief werken: '+wkEuro2(w.totaal)+' excl. btw, '+wkEuro2(w.btw_bedrag)+' btw (21%), '+wkEuro2(w.totaal_incl)+' incl. btw'+(w.opAanvraag?', plus de panden op aanvraag':''));
    if(wk.bedrijf.trim())regels.push('Bedrijf: '+wk.bedrijf.trim());
    if(wk.bericht.trim())regels.push('Bericht: '+wk.bericht.trim());
    var lead={bedrijf_id:SB.bedrijfId,naam:(wk.voornaam.trim()+' '+wk.naam.trim()),email:wk.mail.trim(),telefoon:wk.tel.trim(),adres:werf,gewenste_datum:null,bron:'intake',status:'nieuw',gelezen:false,notities:regels.join('\n')};
    var gesplitst={straat:a.straat.trim(),huisnummer:a.nr.trim(),busnummer:a.bus.trim()||null,postcode:a.pc.trim(),gemeente:a.gem.trim()};
    var namen={voornaam:wk.voornaam.trim(),achternaam:wk.naam.trim()}; if(wk.bedrijf.trim())namen.bedrijf=wk.bedrijf.trim();
    var extra={type_opdracht:w.fase==='einde'?'einde_werken':'aanvang_werken',aantal_panden:w.panden.length,deadline:w.fase==='aanvang'&&wk.datum?wk.datum:null,geschatte_prijs:w.totaal,werken:w};
    function voeg(){var r={};[].forEach.call(arguments,function(x){for(var k in x)r[k]=x[k]});return r}
    function stuur(data){return fetch(SB.url+'/rest/v1/leads',{method:'POST',headers:sbKop({Prefer:'return=minimal'}),body:JSON.stringify(data)})}
    // kent de databank een kolom nog niet, dan zonder: alles staat ook leesbaar in de notitie
    var pogingen=[voeg(lead,gesplitst,namen,extra),voeg(lead,gesplitst),lead];
    function probeer(i){return stuur(pogingen[i]).then(function(r){ if(r.ok)return r; return r.text().then(function(tx){ if(i<pogingen.length-1&&/column|schema cache/i.test(tx))return probeer(i+1); throw new Error(tx)})})}
    probeer(0).then(function(){
      wk.bezig=false;wk.klaar=true;wkTeken();wkInBeeld();
      if(window.ipbMeet)window.ipbMeet('generate_lead',{formulier:'kaart',opdracht:w.fase==='einde'?'einde werken':'aanvang werken',type_pand:'werken',panden:w.panden.length});
    }).catch(function(){wk.bezig=false;wk.fout='Het versturen lukte niet. Bel of mail ons gerust, dan regelen we het meteen.';wkTeken()});
  }
  // ===== Kantoor: een korte vraag naar de tarieven voor kantoren, als aanvraag in StatePro =====
  (function(){
    var pn=q('[data-paneel=kantoor]'), kn=q('button.knop',pn), fout=document.createElement('p'); fout.className='wk-fout'; fout.hidden=true; kn.parentNode.insertBefore(fout,kn);
    pn.addEventListener('input',function(){fout.hidden=true});
    kn.addEventListener('click',function(){
      var naam=q('#kn').value.trim(), mail=q('#km').value.trim(), t='';
      if(!naam)t='Vul de naam van uw kantoor in.'; else if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(mail))t='Vul een geldig e-mailadres in.';
      if(t){fout.textContent=t;fout.hidden=false;return}
      var tekst=kn.textContent; kn.disabled=true; kn.textContent='Bezig met versturen';
      var lead={bedrijf_id:SB.bedrijfId,naam:naam,email:mail,bron:'intake',status:'nieuw',gelezen:false,notities:'Binnengekomen via de website, startpagina '+location.pathname+'\nRol: Immokantoor\nVraag: de tarieven voor kantoren'};
      function stuur(d){return fetch(SB.url+'/rest/v1/leads',{method:'POST',headers:sbKop({Prefer:'return=minimal'}),body:JSON.stringify(d)})}
      var metBedrijf={};for(var k in lead)metBedrijf[k]=lead[k];metBedrijf.bedrijf=naam;
      stuur(metBedrijf).then(function(r){return r.ok?r:stuur(lead)}).then(function(r){
        if(!r.ok)throw new Error('niet bewaard');
        pn.innerHTML='<div class="wk-klaar"><i><svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></i><h3>Uw vraag is binnen.</h3><p>Bedankt. U krijgt binnen 1 werkdag onze tarieven voor kantoren.</p></div>';
        if(window.ipbMeet)window.ipbMeet('generate_lead',{formulier:'kaart',opdracht:'kantoor'});
      }).catch(function(){kn.disabled=false;kn.textContent=tekst;fout.textContent='Het versturen lukte niet. Bel of mail ons gerust.';fout.hidden=false});
    });
  })();
  function werkWerken(){wkTeken()}
  wkTeken();
  werkHuur();werkWerken();
  // tabblad uit het adres (?tab=werken) en vanuit het hulpje
  var tab=(new URLSearchParams(location.search)).get('tab');
  if(['huur','werken','kantoor'].indexOf(tab)>=0)toonTab(tab);
  window.nsHulpKeuze=function(w){toonTab(w);q('#boek').scrollIntoView({behavior:'smooth',block:'center'});return true};
})();
