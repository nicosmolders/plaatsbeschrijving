/* Bezoekersstatistieken met Google Analytics, enkel na toestemming.
   Zonder "Aanvaarden" laadt deze pagina niets van Google en plaatst ze geen cookies.
   De keuze staat in localStorage ('ipb_cookies' = 'ja' of 'nee') en is altijd te wijzigen
   via de link "Cookies" onderaan elke pagina. */
(function () {
  var ID = 'G-66860Q1V7E';
  var SLEUTEL = 'ipb_cookies';
  var geladen = false;

  function lees() { try { return localStorage.getItem(SLEUTEL); } catch (e) { return null; } }
  function bewaar(v) { try { localStorage.setItem(SLEUTEL, v); } catch (e) { /* privévenster */ } }

  function laadGA() {
    if (geladen) return;
    // Enkel op de echte website meten, niet op previews of lokaal.
    if (!/(^|\.)inplaatsbeschrijvingen\.be$/.test(location.hostname)) return;
    geladen = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    window.gtag('js', new Date());
    // Geen advertentiefuncties; cookies maximaal 13 maanden.
    window.gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 34128000 });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }

  // Verwijdert de Analytics-cookies als iemand zijn toestemming intrekt.
  function wisCookies() {
    var domein = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function (c) {
      var naam = c.split('=')[0].trim();
      if (/^_ga/.test(naam)) {
        ['', '; domain=' + domein, '; domain=.' + domein].forEach(function (d) {
          document.cookie = naam + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
        });
      }
    });
  }

  // Voor formulieren: telt een verstuurde aanvraag, enkel als Analytics geladen is.
  window.ipbMeet = function (naam, gegevens) {
    try { if (geladen && window.gtag) window.gtag('event', naam, gegevens || {}); } catch (e) { /* stil */ }
  };

  // Balk onderaan: geen donkere laag, de pagina (en de kalender) blijft zichtbaar en bruikbaar.
  var css = '.ck-achter{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;display:flex;justify-content:center;padding:0 16px calc(16px + env(safe-area-inset-bottom,0px));pointer-events:none;font:15px/1.55 Inter,system-ui,sans-serif}'
    + '.ck-venster{pointer-events:auto;outline:none;background:#fff;color:#4d5560;border:1px solid #e8eaec;border-radius:16px;box-shadow:0 12px 40px rgba(11,49,70,.18);width:100%;max-width:980px;max-height:calc(100vh - 32px);display:flex;flex-direction:column;overflow:hidden}'
    + '.ck-hoofd{display:flex;align-items:center;gap:20px;padding:16px 20px}'
    + '.ck-inhoud{flex:1;min-width:0;overflow-y:auto}'
    + '.ck-titel{font-size:15px;font-weight:700;color:#14181c;margin:0 0 2px}'
    + '.ck-inhoud p{margin:0;font-size:14px}.ck-inhoud a{color:#14181c;text-decoration:underline}'
    + '.ck-keuzes{border:1px solid #e8eaec;border-radius:12px;margin:0 20px 16px;overflow:hidden}.ck-keuzes[hidden]{display:none}'
    + '.ck-rij{display:flex;gap:14px;align-items:center;justify-content:space-between;padding:12px 16px;border-top:1px solid #e8eaec;margin:0;cursor:pointer;font-weight:400}.ck-schak{position:relative;display:block;flex-shrink:0}.ck-rij:first-child{border-top:0;cursor:default}'
    + '.ck-rij b{display:block;color:#14181c;font-size:14.5px}.ck-rij small{display:block;font-size:13px;font-weight:400;color:#7d8792;line-height:1.45}'
    + '.ck-rij input{position:absolute;opacity:0;width:1px;height:1px}.ck-rij i{display:block;width:40px;height:22px;border-radius:99px;background:#cfd6dd;position:relative;flex-shrink:0;transition:background .15s ease}'
    + '.ck-rij i:after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.2);transition:transform .15s ease}'
    + '.ck-rij input:checked+i{background:#006ead}.ck-rij input:checked+i:after{transform:translateX(18px)}.ck-rij input:disabled+i{opacity:.55}.ck-rij input:focus-visible+i{outline:2px solid #006ead;outline-offset:2px}'
    + '.ck-voet{display:flex;align-items:center;gap:10px;flex-shrink:0}'
    + '.ck-voet button{display:inline-flex;align-items:center;justify-content:center;gap:6px;font:inherit;font-weight:600;font-size:14px;padding:10px 18px;border-radius:99px;cursor:pointer;border:1.5px solid #006ead;background:#fff;color:#006ead;white-space:nowrap;transition:background .15s ease,border-color .15s ease}'
    + '.ck-voet button:hover{background:#eaf6ff}.ck-voet .ck-ja{background:#75ccff;border-color:#75ccff;color:#0b3146}.ck-voet .ck-ja:hover{background:#5ec1fb;border-color:#5ec1fb}'
    + '.ck-voet .ck-zelf{border-color:transparent;padding-left:8px;padding-right:8px}'
    + '@media (max-width:760px){.ck-achter{padding:0 10px calc(10px + env(safe-area-inset-bottom,0px))}.ck-hoofd{flex-direction:column;align-items:stretch;gap:12px;padding:14px 16px}.ck-keuzes{margin:0 16px 14px}'
    + '.ck-voet{flex-wrap:wrap}.ck-voet .ck-nee,.ck-voet .ck-ja{flex:1}.ck-voet .ck-zelf{order:3;width:100%}}';

  var TANDWIEL = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
  var PIJL = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>';

  function sluit(achter) { achter.remove(); }

  function toonBalk() {
    if (document.querySelector('.ck-achter')) return;
    if (!document.getElementById('ck-stijl')) {
      var st = document.createElement('style');
      st.id = 'ck-stijl';
      st.textContent = css;
      document.head.appendChild(st);
    }
    var achter = document.createElement('div');
    achter.className = 'ck-achter';
    achter.innerHTML = '<div class="ck-venster" role="region" aria-labelledby="ck-titel">'
      + '<div class="ck-hoofd">'
      +   '<div class="ck-inhoud">'
      +     '<div class="ck-titel" id="ck-titel">Cookies</div>'
      +     '<p>We meten het gebruik van de site met analytische cookies, enkel met uw toestemming. Meer in onze <a href="/privacy/#cookies">privacyverklaring</a>. U kan uw keuze altijd wijzigen via \'Cookies\' onderaan de pagina.</p>'
      +   '</div>'
      +   '<div class="ck-voet">'
      +     '<button type="button" class="ck-zelf">Zelf instellen ' + TANDWIEL + '</button>'
      +     '<button type="button" class="ck-nee">Weigeren</button><button type="button" class="ck-ja">Accepteren</button>'
      +   '</div>'
      + '</div>'
      + '<div class="ck-keuzes" hidden>'
      +   '<div class="ck-rij"><span><b>Noodzakelijk</b><small>Vereist voor de werking van de website en het bewaren van uw voorkeuren. Altijd actief.</small></span><span class="ck-schak"><input type="checkbox" checked disabled><i></i></span></div>'
      +   '<label class="ck-rij"><span><b>Analytisch</b><small>Google Analytics. Meet het gebruik van de website. Niet gebruikt voor advertenties.</small></span><span class="ck-schak"><input type="checkbox" class="ck-stat"><i></i></span></label>'
      + '</div>'
      + '</div>';
    var keuzes = achter.querySelector('.ck-keuzes'), zelf = achter.querySelector('.ck-zelf');
    function kies(ja) { bewaar(ja ? 'ja' : 'nee'); sluit(achter); if (ja) laadGA(); else wisCookies(); }
    achter.querySelector('.ck-ja').addEventListener('click', function () { kies(true); });
    achter.querySelector('.ck-nee').addEventListener('click', function () { kies(false); });
    zelf.addEventListener('click', function () {
      if (keuzes.hidden) {
        keuzes.hidden = false;
        zelf.textContent = 'Keuze bewaren';
        return;
      }
      kies(achter.querySelector('.ck-stat').checked);
    });
    document.body.appendChild(achter);
  }

  function voegLinkToe() {
    var plek = document.querySelector('.voet-rechts');
    if (!plek || plek.querySelector('.ck-link')) return;
    var a = document.createElement('a');
    a.href = '#';
    a.className = 'ck-link';
    a.textContent = 'Cookies';
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if (lees() === 'ja') { bewaar('nee'); wisCookies(); }
      try { localStorage.removeItem(SLEUTEL); } catch (er) { /* stil */ }
      if (geladen) { location.reload(); return; }
      toonBalk();
    });
    plek.appendChild(a);
  }

  // Bellen, WhatsApp en mail tellen als contact (enkel als Analytics geladen is).
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var h = a.getAttribute('href') || '', soort = null;
    if (/^tel:/i.test(h)) soort = 'bellen';
    else if (/wa\.me\/|whatsapp\.com/i.test(h)) soort = 'whatsapp';
    else if (/^mailto:/i.test(h)) soort = 'mail';
    if (soort) window.ipbMeet('contact_klik', { kanaal: soort, pagina: location.pathname });
  }, true);

  function start() {
    var keuze = lees();
    var leespagina = /^\/(privacy|voorwaarden)\//.test(location.pathname);
    if (keuze === 'ja') laadGA();
    else if (keuze !== 'nee' && !leespagina) toonBalk();
    voegLinkToe();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
