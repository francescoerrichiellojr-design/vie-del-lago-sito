// "Dall'apiario": la riga della home si scrive da sola con i dati della bilancia 3Bee dell'arnia Priscilla.
// I numeri arrivano dal gestionale (Supabase, funzione pubblica sito_apiario, solo dati riassunti della
// bilancia). Racconta il mese appena finito e com'è l'arnia adesso. Se i dati non arrivano resta il testo
// scritto nella pagina.
(function(){
  var box = document.querySelector('.dall-apiario');
  if(!box || !window.fetch) return;
  var en = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var URL = 'https://vxctnuerncnltnjtwwom.supabase.co/rest/v1/rpc/sito_apiario';
  var CHIAVE = 'sb_publishable_avUkmgGn5JzrOF9faHgKcg_o8H1-Y1R';   // chiave pubblica: legge solo questa funzione

  var MESI = ['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  function n(v, dec){ return Number(v).toLocaleString(en ? 'en-GB' : 'it-IT', { maximumFractionDigits: dec || 0 }); }
  function kg(v){ return n(Math.abs(v), Math.abs(v) < 10 ? 1 : 0) + ' kg'; }
  function aMese(m){ return (/^[aeiou]/.test(MESI[m]) ? 'Ad ' : 'A ') + MESI[m]; }

  function testo(d){
    var m = +d.mese.slice(5, 7) - 1, inverno = m >= 9 || m <= 2;
    var netto = +d.netto || 0, rac = +d.raccolto || 0, g = Math.max(1, +d.giorni || 1);
    var gpd = Math.round(Math.abs(netto) / g * 1000 / 5) * 5;
    var pi = d.peso_inizio, pf = d.peso_fine, frasi = [];
    // il "da ... a ..." solo se torna con la variazione (nessun melario messo o tolto nel mese)
    var daA = pi != null && pf != null && rac < 10 && Math.abs(pf - pi - netto) < 0.5;
    if(en){
      var M = MONTHS[m];
      if(rac >= 10) frasi.push('In ' + M + ' we took the super off the Priscilla hive: ' + kg(rac) + ' less on the scale, honey and woodwork together.');
      if(netto >= 2) frasi.push((rac >= 10 ? 'Before that the bees had stored ' : 'In ' + M + ' the Priscilla hive stored ') + kg(netto) + ' of nectar' + (daA ? ', going from ' + n(pi, 1) + ' to ' + n(pf, 1) + ' kg.' : '.'));
      else if(netto <= -0.5) frasi.push(rac >= 10 ? 'Over the rest of the month it used ' + kg(netto) + ' of stores, about ' + gpd + ' grams a day.'
        : 'In ' + M + ' the Priscilla hive lost ' + kg(netto) + (daA ? ', from ' + n(pi, 1) + ' to ' + n(pf, 1) + ' kg' : '') + ': about ' + gpd + ' grams a day of stores' + (inverno ? ' burned to keep the cluster warm.' : '.'));
      else if(rac < 10) frasi.push('In ' + M + ' the weight of the Priscilla hive barely moved' + (pf != null ? ', staying around ' + n(pf, 1) + ' kg.' : '.'));
    } else {
      if(rac >= 10) frasi.push(aMese(m) + ' abbiamo tolto il melario dall’arnia Priscilla: ' + kg(rac) + ' in meno sulla bilancia, tra miele e legno.');
      if(netto >= 2) frasi.push((rac >= 10 ? 'Prima le api avevano messo da parte ' : aMese(m) + ' l’arnia Priscilla ha messo da parte ') + kg(netto) + ' di nettare' + (daA ? ', da ' + n(pi, 1) + ' a ' + n(pf, 1) + ' kg.' : '.'));
      else if(netto <= -0.5) frasi.push(rac >= 10 ? 'Nel resto del mese ha consumato ' + kg(netto) + ' di scorte, circa ' + gpd + ' grammi al giorno.'
        : aMese(m) + ' l’arnia Priscilla ha perso ' + kg(netto) + (daA ? ', da ' + n(pi, 1) + ' a ' + n(pf, 1) + ' kg' : '') + ': circa ' + gpd + ' grammi al giorno di scorte' + (inverno ? ' bruciate per scaldare il glomere.' : ' consumate.'));
      else if(rac < 10) frasi.push(aMese(m) + ' il peso dell’arnia Priscilla è rimasto quasi fermo' + (pf != null ? ', intorno ai ' + n(pf, 1) + ' kg.' : '.'));
    }
    var o = d.ora, fresca = o && o.t && Date.now() - Date.parse(o.t) < 2 * 864e5;
    if(d.temp_interna != null){
      if(en) frasi.push('The sensor in the nest averaged ' + n(d.temp_interna, 1) + ' °C' + (fresca && o.temp != null ? '; it now reads ' + n(o.temp, 1) + (o.temp_esterna != null ? ', with ' + n(o.temp_esterna, 1) + ' °C outside.' : '.') : '.'));
      else frasi.push('Il sensore nel nido ha segnato in media ' + n(d.temp_interna, 1) + ' °C' + (fresca && o.temp != null ? '; adesso segna ' + n(o.temp, 1) + (o.temp_esterna != null ? ', con ' + n(o.temp_esterna, 1) + ' °C fuori.' : '.') : '.'));
    }
    return frasi.join(' ');
  }

  fetch(URL, { method: 'POST', headers: { apikey: CHIAVE, 'Content-Type': 'application/json' }, body: '{}' })
    .then(function(r){ return r.ok ? r.json() : null; })
    .then(function(d){
      if(!d || !d.mese || (+d.giorni || 0) < 20) return;         // mese con pochi dati: resta il testo scritto a mano
      var t = testo(d); if(!t) return;
      var ora = new Date(), et = box.querySelector('.etichetta'), p = box.querySelector('.dall-apiario__testo');
      if(et) et.textContent = en ? 'From the apiary · ' + MONTHS[ora.getMonth()] + ' ' + ora.getFullYear() : 'Dall’apiario · ' + MESI[ora.getMonth()] + ' ' + ora.getFullYear();
      if(p) p.textContent = t;
    })
    .catch(function(){});
})();
