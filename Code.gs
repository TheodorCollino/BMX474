/**
 * BMX474 – serverová část pro Google Apps Script.
 *
 * Aplikace samotná běží na GitHub Pages (index.html). Tento skript jen
 * přijímá a vrací data a ukládá tréninky do tabulky Google na tvém Disku:
 *      list "Tréninky"  = jeden řádek = jeden trénink,
 *      list "Nastavení" = jméno, týdenní cíl, vzhled, seznam sportů.
 *
 * Tabulku můžeš upravovat i ručně (třeba opravit minuty). Nový řádek
 * bez ID dostane ID automaticky při dalším otevření aplikace.
 *
 * Pokud je skript vytvořený z tabulky (Rozšíření → Apps Script), použije
 * tu tabulku. Jinak si při prvním spuštění sám založí novou tabulku
 * "BMX474 – tréninky" na tvém Disku.
 */

var LIST_TRENINKY = 'Tréninky';
var LIST_NASTAVENI = 'Nastavení';
var HLAVICKA = ['Datum', 'Sport', 'Minuty', 'Km', 'Náročnost', 'Pocit (1–5)', 'Poznámka', 'ID', 'Vytvořeno'];
var NAROCNOST = { 1: 'Lehký', 2: 'Střední', 3: 'Těžký' };

var ADRESA_APLIKACE = 'https://theodorcollino.github.io/BMX474/';
// Sem vlož adresu webové aplikace z nasazení (končí na /exec), pokud ji funkce
// odkazProTelefon nenajde sama. Příklad: 'https://script.google.com/macros/s/AKfy.../exec'
var ADRESA_SKRIPTU = '';

/**
 * SPUSŤ JEDNOU V EDITORU (až po prvním nasazení):
 * nahoře vyber funkci "odkazProTelefon" a klikni Spustit.
 * V protokolu dole se objeví odkaz – otevři ho v telefonu.
 */
function odkazProTelefon() {
  var url = ADRESA_SKRIPTU || ScriptApp.getService().getUrl() || '';
  if (!/\/exec$/.test(url)) {
    throw new Error('Nenašel jsem adresu nasazení. Nasaď skript (Nasadit → Nové nasazení → Webová aplikace), ' +
      'zkopíruj adresu končící /exec, vlož ji nahoře do ADRESA_SKRIPTU a spusť znovu.');
  }
  var odkaz = ADRESA_APLIKACE + '#pripojit=' + encodeURIComponent(url) + '~' + tajnyKod_();
  Logger.log('Tento odkaz otevři v telefonu (nikomu ho neposílej):\n' + odkaz);
  tabulka_(); // založí tabulku, pokud ještě není
  return odkaz;
}

/** Nový tajný kód: staré odkazy přestanou fungovat. */
function zmenitTajnyKod() {
  PropertiesService.getScriptProperties().deleteProperty('TAJNY_KOD');
  return odkazProTelefon();
}

function tajnyKod_() {
  var props = PropertiesService.getScriptProperties();
  var kod = props.getProperty('TAJNY_KOD');
  if (!kod) {
    kod = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
    props.setProperty('TAJNY_KOD', kod);
  }
  return kod;
}

/* ---------- Komunikace s aplikací ----------
   Aplikace posílá POST s textem {"kod": "...", "akce": "getData", "data": ...}.
   Bez správného tajného kódu skript nic nevrátí. */
var AKCE = {
  getData: function () { return getData_(); },
  upsertEntry: function (d) { return upsertEntry_(d); },
  deleteEntry: function (d) { return deleteEntry_(d); },
  saveSettings: function (d) { return saveSettings_(d); },
  replaceAll: function (d) { return replaceAll_(d); }
};

function doPost(e) {
  var vysledek;
  try {
    var zprava = JSON.parse(e.postData.contents);
    if (!zprava || zprava.kod !== tajnyKod_()) throw new Error('spatny-kod');
    if (!AKCE.hasOwnProperty(zprava.akce)) throw new Error('neznama-akce');
    vysledek = { ok: true, data: AKCE[zprava.akce](zprava.data) };
  } catch (err) {
    vysledek = { ok: false, chyba: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(vysledek)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput('BMX474: server běží. Aplikace je na ' + ADRESA_APLIKACE);
}

/* ---------- Tabulka ---------- */
function tabulka_() {
  var ss = null;
  try { ss = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) {}
  if (ss) return ss;
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SPREADSHEET_ID');
  if (id) {
    try { return SpreadsheetApp.openById(id); } catch (e) { /* tabulka smazaná – založíme novou */ }
  }
  ss = SpreadsheetApp.create('BMX474 – tréninky');
  props.setProperty('SPREADSHEET_ID', ss.getId());
  return ss;
}

function listTreninky_(ss) {
  var sh = ss.getSheetByName(LIST_TRENINKY);
  if (!sh) {
    sh = ss.insertSheet(LIST_TRENINKY, 0);
    sh.getRange(1, 1, 1, HLAVICKA.length).setValues([HLAVICKA]).setFontWeight('bold');
    sh.setFrozenRows(1);
    // Datum, poznámka a ID jako prostý text, ať je Tabulky nepřevádí
    sh.getRange('A:A').setNumberFormat('@');
    sh.getRange('G:H').setNumberFormat('@');
    sh.setColumnWidth(7, 280);
    // smazat výchozí prázdný "List1"
    var prvni = ss.getSheetByName('List1') || ss.getSheetByName('Sheet1');
    if (prvni && prvni.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(prvni);
  }
  return sh;
}

function listNastaveni_(ss) {
  var sh = ss.getSheetByName(LIST_NASTAVENI);
  if (!sh) {
    sh = ss.insertSheet(LIST_NASTAVENI);
    sh.getRange('A:B').setNumberFormat('@');
  }
  return sh;
}

function datum_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  var s = String(v || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  var m = s.match(/^(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})$/); // 27. 11. 2026
  if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  return '';
}

function narocnostNaCislo_(v) {
  var s = String(v || '').toLowerCase();
  if (s.indexOf('leh') === 0 || s === '1') return 1;
  if (s.indexOf('těž') === 0 || s.indexOf('tez') === 0 || s === '3') return 3;
  return 2;
}

function radekNaTrenink_(r) {
  return {
    date: datum_(r[0]),
    sport: String(r[1] || 'Jiné'),
    minutes: Number(r[2]) || 0,
    distance: r[3] === '' ? null : Number(String(r[3]).replace(',', '.')) || null,
    intensity: narocnostNaCislo_(r[4]),
    mood: r[5] === '' ? null : Number(r[5]) || null,
    note: String(r[6] || ''),
    id: String(r[7] || ''),
    created: r[8] ? (Date.parse(r[8]) || Number(r[8]) || 0) : 0
  };
}

function treninkNaRadek_(e) {
  return [
    String(e.date || ''),
    String(e.sport || 'Jiné'),
    Number(e.minutes) || 0,
    e.distance ? Number(e.distance) : '',
    NAROCNOST[e.intensity] || 'Střední',
    e.mood ? Number(e.mood) : '',
    String(e.note || ''),
    String(e.id || ''),
    new Date(Number(e.created) || Date.now()).toISOString()
  ];
}

function zamek_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}

/* ---------- Práce s daty (volá je doPost) ---------- */

function getData_() {
  return zamek_(function () {
    var ss = tabulka_();
    var sh = listTreninky_(ss);
    var entries = [];
    var last = sh.getLastRow();
    if (last > 1) {
      var rows = sh.getRange(2, 1, last - 1, HLAVICKA.length).getValues();
      rows.forEach(function (r, i) {
        if (!r[0] && !r[1] && !r[2]) return; // prázdný řádek
        var e = radekNaTrenink_(r);
        if (!e.id) { // ručně přidaný řádek – doplnit ID
          e.id = 'r' + Date.now().toString(36) + i;
          sh.getRange(i + 2, 8).setValue(e.id);
        }
        entries.push(e);
      });
    }
    var nast = {};
    var shn = listNastaveni_(ss);
    if (shn.getLastRow() > 0) {
      shn.getRange(1, 1, shn.getLastRow(), 2).getValues().forEach(function (r) { nast[String(r[0])] = r[1]; });
    }
    var sporty = nast['Sporty'] ? String(nast['Sporty']).split(',').map(function (s) { return s.trim(); }).filter(String) : null;
    return {
      initialized: shn.getLastRow() > 0,
      sheetUrl: ss.getUrl(),
      profile: {
        name: String(nast['Jméno'] || ''),
        goal: Number(nast['Týdenní cíl (min)']) || 240,
        theme: { 'Podle telefonu': 'auto', 'Světlý': 'light', 'Tmavý': 'dark' }[nast['Vzhled']] || 'auto'
      },
      sports: sporty,
      lastBackup: nast['Poslední záloha'] ? Date.parse(nast['Poslední záloha']) || null : null,
      entries: entries
    };
  });
}

function upsertEntry_(e) {
  if (!e || !e.id) throw new Error('Chybí ID tréninku');
  return zamek_(function () {
    var sh = listTreninky_(tabulka_());
    var radek = treninkNaRadek_(e);
    var najdi = sh.getRange('H:H').createTextFinder(String(e.id)).matchEntireCell(true).findNext();
    if (najdi && najdi.getRow() > 1) {
      sh.getRange(najdi.getRow(), 1, 1, radek.length).setValues([radek]);
    } else {
      sh.appendRow(radek);
    }
    return true;
  });
}

function deleteEntry_(id) {
  return zamek_(function () {
    var sh = listTreninky_(tabulka_());
    var najdi = sh.getRange('H:H').createTextFinder(String(id)).matchEntireCell(true).findNext();
    if (najdi && najdi.getRow() > 1) sh.deleteRow(najdi.getRow());
    return true;
  });
}

function saveSettings_(s) {
  return zamek_(function () { zapisNastaveni_(tabulka_(), s || {}); return true; });
}

function zapisNastaveni_(ss, s) {
  var p = s.profile || {};
  var sh = listNastaveni_(ss);
  var data = [
    ['Jméno', String(p.name || '')],
    ['Týdenní cíl (min)', String(Number(p.goal) || 240)],
    ['Vzhled', { auto: 'Podle telefonu', light: 'Světlý', dark: 'Tmavý' }[p.theme] || 'Podle telefonu'],
    ['Sporty', (s.sports || []).join(', ')],
    ['Poslední záloha', s.lastBackup ? new Date(Number(s.lastBackup)).toISOString() : '']
  ];
  sh.clearContents();
  sh.getRange(1, 1, data.length, 2).setValues(data);
}

/** Přepíše vše (používá se při obnově ze zálohy a při smazání všeho). */
function replaceAll_(state) {
  state = state || {};
  return zamek_(function () {
    var ss = tabulka_();
    var sh = listTreninky_(ss);
    if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, HLAVICKA.length).clearContent();
    var rows = (state.entries || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }).map(treninkNaRadek_);
    if (rows.length) sh.getRange(2, 1, rows.length, HLAVICKA.length).setValues(rows);
    zapisNastaveni_(ss, state);
    return true;
  });
}
