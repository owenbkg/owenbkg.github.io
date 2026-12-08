// Shows approximate prices in the visitor's local currency, guessed from the
// browser's timezone. Prices are still charged in HKD. Nothing is sent anywhere.
// Test any timezone by adding ?tz=Europe/Zurich (etc.) to the page URL.
(function () {
  // HKD -> currency, ECB reference rates via frankfurter.dev, 8 Dec 2026.
  // Update these by hand now and then.
  var RATES_DATE = "8 Dec 2026";
  var RATES = {
    USD: 0.12769, EUR: 0.11773, GBP: 0.098294, CHF: 0.10923, CNY: 0.85215,
    SGD: 0.16515, JPY: 20.515, KRW: 168.42, AUD: 0.19412, NZD: 0.23631,
    CAD: 0.18212, INR: 11.8167, MYR: 0.52897, PHP: 8.1965, THB: 4.3237,
    IDR: 2349.33, SEK: 1.3223, NOK: 1.2592, DKK: 0.87991, PLN: 0.52371,
    CZK: 2.8827, HUF: 43.419, RON: 0.62989, TRY: 6.5169, ISK: 16.1292,
    ILS: 0.41744, MXN: 2.5405, BRL: 0.73598, ZAR: 2.2248
  };

  var EURO = ["Amsterdam", "Athens", "Berlin", "Bratislava", "Brussels", "Dublin",
    "Helsinki", "Lisbon", "Ljubljana", "Luxembourg", "Madrid", "Malta", "Monaco",
    "Paris", "Riga", "Rome", "Tallinn", "Vienna", "Vilnius", "Zagreb", "Busingen",
    "Andorra", "San_Marino", "Vatican", "Podgorica"];

  var ZONES = {
    "Europe/Zurich": "CHF", "Europe/Vaduz": "CHF", "Europe/London": "GBP",
    "Europe/Stockholm": "SEK", "Europe/Oslo": "NOK", "Europe/Copenhagen": "DKK",
    "Europe/Warsaw": "PLN", "Europe/Prague": "CZK", "Europe/Budapest": "HUF",
    "Europe/Bucharest": "RON", "Europe/Istanbul": "TRY", "Atlantic/Reykjavik": "ISK",
    "Atlantic/Canary": "EUR", "Atlantic/Madeira": "EUR", "Asia/Nicosia": "EUR",
    "Asia/Jerusalem": "ILS", "Asia/Tel_Aviv": "ILS",
    "Asia/Shanghai": "CNY", "Asia/Chongqing": "CNY", "Asia/Harbin": "CNY", "Asia/Urumqi": "CNY",
    "Asia/Singapore": "SGD", "Asia/Tokyo": "JPY", "Asia/Seoul": "KRW",
    "Asia/Kolkata": "INR", "Asia/Calcutta": "INR", "Asia/Kuala_Lumpur": "MYR",
    "Asia/Manila": "PHP", "Asia/Bangkok": "THB", "Asia/Jakarta": "IDR",
    "Pacific/Auckland": "NZD", "Pacific/Honolulu": "USD",
    "America/Mexico_City": "MXN", "America/Sao_Paulo": "BRL",
    "Africa/Johannesburg": "ZAR"
  };

  var US = /^America\/(New_York|Detroit|Chicago|Denver|Phoenix|Los_Angeles|Anchorage|Boise|Juneau|Indiana\/|Kentucky\/|North_Dakota\/)/;
  var CANADA = /^America\/(Toronto|Montreal|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Moncton)/;

  function currencyFor(tz) {
    if (!tz) return null;
    if (ZONES[tz]) return ZONES[tz];
    var parts = tz.split("/");
    if (parts[0] === "Europe" && EURO.indexOf(parts[1]) !== -1) return "EUR";
    if (US.test(tz)) return "USD";
    if (CANADA.test(tz)) return "CAD";
    if (parts[0] === "Australia") return "AUD";
    return null; // Hong Kong, Macau and anywhere unmapped: HKD only
  }

  var tz = new URLSearchParams(location.search).get("tz");
  if (!tz) {
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return; }
  }
  var cur = currencyFor(tz);
  if (!cur || !RATES[cur]) return;

  var fmt;
  try {
    // en-HK spells out symbols that clash with HK$ (US$, CA$, NZ$, JP¥).
    fmt = new Intl.NumberFormat("en-HK", { style: "currency", currency: cur, maximumFractionDigits: 0 });
  } catch (e) { return; }

  document.querySelectorAll("[data-hkd]").forEach(function (el) {
    var amount = Math.round(Number(el.getAttribute("data-hkd")) * RATES[cur]);
    var span = document.createElement("span");
    span.className = "approx";
    span.textContent = el.tagName === "TD" ? "≈ " + fmt.format(amount) : " (≈ " + fmt.format(amount) + ")";
    el.appendChild(span);
  });

  var note = document.getElementById("fx-note");
  if (note) {
    note.textContent = "Prices are charged in Hong Kong dollars. " + cur +
      " amounts are approximate, using exchange rates from " + RATES_DATE + ".";
    note.hidden = false;
  }
})();
