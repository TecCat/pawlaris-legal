/*
 * Pawlaris web allergen check (petnutri-prototype #265, Phase 1).
 * Shared by /check/ (en) and /zh/check/ (zh-Hant); the language comes from <html lang>.
 *
 * Rules (do not loosen):
 * - Show only allergen hits and danger/caution ingredients. No score, no explanations.
 * - No hits never means "safe": the no-hit state is neutral and says the full check is in the app.
 * - Any error (network, 4xx, 5xx, unexpected JSON) shows an error state, never the no-hit state.
 * - Search text is never logged, stored, or written to the URL. localStorage holds only pet type + allergens.
 * - ?src= is matched against a strict allowlist and kept in page memory only (no sessionStorage/cookie).
 * - All data from the API is rendered with textContent.
 */
(function () {
  "use strict";

  // ===== Owner-configurable constants =======================================
  // Android waitlist form (Tally).
  // While it still contains "REPLACE_ME", the waitlist button is hidden and an email fallback is shown.
  var WAITLIST_URL = "https://tally.so/r/OQz6vK";
  // App Store Connect campaign link (App Analytics → Campaigns): provider token + campaign name.
  // If APP_STORE_PT is emptied, the plain App Store link (no campaign attribution) is used.
  var APP_STORE_PT = "128935554";
  var APP_STORE_CT = "AndroidDiscovery";
  // Strict allowlist for ?src= mapped to App Store Connect campaign tokens (prevents forwarding arbitrary URL text).
  var ALLOWED_SRCS = {
    ig: "web_ig",
    ig_bio: "web_ig_bio",
    ig_datadrive: "web_ig_datadrive",
    merchant: "web_merchant",
    android_test: "web_android_test"
  };
  // ==========================================================================

  var API_BASE = "https://petnutri-api-20672257655.asia-east1.run.app/api/v1";
  var APP_STORE_BASE = "https://apps.apple.com/app/pawlaris-pet-food-scanner/id6791094403";
  var STORAGE_KEY = "pawlaris.check.v1";
  var MAX_ALLERGENS = 10;       // backend AllergenCheckRequest: max 10 allergens
  var MAX_INGREDIENTS = 150;    // backend: max 150 ingredients
  var MAX_INGREDIENT_CHARS = 300; // backend: max 300 chars per ingredient
  var TIMEOUT_MS = 20000;

  // Copied from petnutri-prototype ios/Pawlaris/Resources/allergen_options.json (allergen_master v1.0).
  var ALLERGENS = [
    { en: "beef", zh: "牛肉", dog: 34, cat: 18 },
    { en: "dairy", zh: "乳製品", dog: 17, cat: 4 },
    { en: "chicken", zh: "雞肉", dog: 15, cat: 5 },
    { en: "wheat", zh: "小麥", dog: 13, cat: 4 },
    { en: "soy", zh: "大豆", dog: 6, cat: null },
    { en: "lamb", zh: "羊肉", dog: 5, cat: 3 },
    { en: "corn", zh: "玉米", dog: 4, cat: 4 },
    { en: "egg", zh: "雞蛋", dog: 4, cat: null },
    { en: "pork", zh: "豬肉", dog: 2, cat: null },
    { en: "fish", zh: "魚", dog: 2, cat: 17 },
    { en: "rice", zh: "米", dog: 2, cat: null },
    { en: "turkey", zh: "火雞", dog: null, cat: null },
    { en: "duck", zh: "鴨肉", dog: null, cat: null }
  ];

  var STRINGS = {
    en: {
      limit: "You can pick up to " + MAX_ALLERGENS + " allergens.",
      searching: "Searching…",
      checking: "Checking ingredients…",
      emptyQuery: "Type a product or brand name.",
      notFoundTitle: "Not found yet",
      notFoundBody: "Only products someone has already scanned in the Pawlaris app can be searched here. Try another spelling or the brand name, or try again later.",
      resultsCount: function (n) { return n === 1 ? "1 product found. Pick one to check." : n + " products found. Pick one to check."; },
      petBadge: { cat: "Cat", dog: "Dog", both: "Cat & dog" },
      noIngredientsTitle: "No ingredient list on file",
      noIngredientsBody: "We can't check this product here. Scan its label in the Pawlaris app instead.",
      errorTitle: "Couldn't check right now",
      errorBody: "Something went wrong on our side or with the connection. Nothing was checked, so please don't read this as a result.",
      retry: "Try again",
      checkedFor: function (pet) { return "Checked for your " + (pet === "cat" ? "cat" : "dog"); },
      hitsTitle: "Allergen alert",
      hitLine: function (allergen, ingredient) { return "Contains " + allergen + ": found in “" + ingredient + "”"; },
      noHitsTitle: "None of your selected allergens were found",
      noHitsBody: "We only checked the ingredient list we have on file, which may be incomplete or differ from your bag, and only the ingredients we recognised. This is not a full check: always read the label on the package. The score, nutrition and the other checks are only in the app.",
      noAllergensNote: "You haven't picked any allergens, so only flagged ingredients were checked.",
      dangerTitle: "Ingredients to avoid",
      cautionTitle: "Ingredients to watch",
      unchecked: function (n) { return n === 1 ? "1 ingredient not checked (not in our ingredient database yet)." : n + " ingredients not checked (not in our ingredient database yet)."; },
      partialNote: "Based on the ingredient list we have on file, which may be incomplete or differ from your bag. An allergen not listed here may still be in the food: always read the label on the package.",
      lockedNote: "The score and plain-language explanations are in the Pawlaris app.",
      backToList: "‹ Back to results",
      source: function (d) { return "Ingredient data from a label scanned in the Pawlaris app" + (d ? " (updated " + d + ")." : "."); },
      nothingCheckedTitle: "We couldn't check this product's ingredients",
      nothingCheckedBody: "None of its ingredients are in our ingredient database yet, so nothing was checked. Scan the label in the Pawlaris app for a full analysis.",
      referenceDisclaimer: "The information provided by this work is for supplementary reference only and does not replace a veterinarian's diagnosis, treatment or professional advice. The health and nutritional needs of cats and dogs vary with each animal; if you have health concerns or need to adjust diet or care, please consult a qualified veterinarian.",
      waitlistFallback: "Email pawlaris@sentiralabs.app and we'll tell you when it launches."
    },
    zh: {
      limit: "最多可選 " + MAX_ALLERGENS + " 個過敏原。",
      searching: "搜尋中…",
      checking: "正在比對成分…",
      emptyQuery: "請輸入商品或品牌名稱。",
      notFoundTitle: "還查不到這個商品",
      notFoundBody: "這裡只查得到有人在 Pawlaris App 掃描過的商品。可以換個寫法、改搜品牌名稱，或稍後再試。",
      resultsCount: function (n) { return "找到 " + n + " 個商品，點一個開始比對。"; },
      petBadge: { cat: "貓", dog: "狗", both: "貓狗" },
      noIngredientsTitle: "這個商品沒有成分資料",
      noIngredientsBody: "網頁版無法比對這個商品，請用 Pawlaris App 掃描成分表。",
      errorTitle: "暫時無法比對",
      errorBody: "伺服器或網路出了問題，這次沒有完成比對，請不要把它當成結果。",
      retry: "再試一次",
      checkedFor: function (pet) { return "依你家" + (pet === "cat" ? "貓咪" : "狗狗") + "比對"; },
      hitsTitle: "過敏原警示",
      hitLine: function (allergen, ingredient) { return "含有" + allergen + "：出現在「" + ingredient + "」"; },
      noHitsTitle: "沒有比對到你選的過敏原",
      noHitsBody: "我們只比對了資料庫裡這款商品的成分清單，它可能不完整、或和你手上的包裝不同，而且只涵蓋我們認得的成分。這不是完整檢查，請務必再看一次包裝上的成分表。分數、營養與其他檢查只在 App 裡提供。",
      noAllergensNote: "你還沒選過敏原，這次只比對了需要注意的成分。",
      dangerTitle: "建議避免的成分",
      cautionTitle: "需要留意的成分",
      unchecked: function (n) { return n + " 個成分未檢查（還不在我們的成分資料庫裡）。"; },
      partialNote: "以上依據資料庫裡這款商品的成分清單，它可能不完整、或和你手上的包裝不同。沒列在這裡的過敏原仍可能存在，請務必再看一次包裝上的成分表。",
      lockedNote: "分數與白話解釋請在 Pawlaris App 查看。",
      backToList: "‹ 回到搜尋結果",
      source: function (d) { return "成分資料來自 Pawlaris App 用戶掃描的成分表" + (d ? "（" + d + " 更新）。" : "。"); },
      nothingCheckedTitle: "無法比對這個商品的成分",
      nothingCheckedBody: "它的成分都還不在我們的成分資料庫裡，這次沒有比對任何成分。完整分析請用 Pawlaris App 掃描成分表。",
      referenceDisclaimer: "本作品提供之資訊僅供輔助參考，不能取代獸醫師之診斷、治療或專業建議。貓犬之健康與營養需求可能因個體狀況而異，如有健康疑慮或需要調整飲食與照護方式，請諮詢合格獸醫師。",
      waitlistFallback: "想在上市時收到通知，請來信 pawlaris@sentiralabs.app。"
    }
  };

  var lang = (document.documentElement.lang || "en").toLowerCase().indexOf("zh") === 0 ? "zh" : "en";
  var T = STRINGS[lang];

  function $(id) { return document.getElementById(id); }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

  function allergenLabel(canonical) {
    var key = String(canonical || "").trim().toLowerCase();
    for (var i = 0; i < ALLERGENS.length; i++) {
      if (ALLERGENS[i].en === key) return lang === "zh" ? ALLERGENS[i].zh : cap(ALLERGENS[i].en);
    }
    return cap(String(canonical || ""));
  }

  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

  // ----- State (only pet type + allergens persist) -------------------------
  var state = { pet_type: "cat", allergens: [] };

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (saved && (saved.pet_type === "cat" || saved.pet_type === "dog")) state.pet_type = saved.pet_type;
      if (saved && Array.isArray(saved.allergens)) {
        var known = ALLERGENS.map(function (a) { return a.en; });
        state.allergens = saved.allergens.filter(function (a, i, arr) {
          return known.indexOf(a) !== -1 && arr.indexOf(a) === i;
        }).slice(0, MAX_ALLERGENS);
      }
    } catch (e) { /* storage blocked or corrupt: use defaults */ }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ pet_type: state.pet_type, allergens: state.allergens }));
    } catch (e) { /* private mode etc.: keep in memory only */ }
  }

  // ----- Platform + CTA ----------------------------------------------------
  function readSrc() {
    var s = location.search || "";
    var raw = null;
    if (typeof URLSearchParams === "function") {
      raw = new URLSearchParams(s).get("src");
    } else {
      var m = /[?&]src=([^&]*)/.exec(s);
      if (m) {
        try { raw = decodeURIComponent(m[1]); } catch (e) { raw = null; }
      }
    }
    if (typeof raw !== "string") return null;
    var key = raw.trim().toLowerCase();
    return Object.prototype.hasOwnProperty.call(ALLOWED_SRCS, key) ? key : null;
  }

  var currentSrc = readSrc();

  function platform() {
    var ua = navigator.userAgent || "";
    if (/android/i.test(ua)) return "android";
    if (/iPhone|iPad|iPod/.test(ua)) return "ios";
    // iPadOS 13+ reports a Mac user agent; touch support tells them apart.
    if (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) return "ios";
    return "other";
  }

  function appStoreCampaign() {
    return currentSrc ? ALLOWED_SRCS[currentSrc] : APP_STORE_CT;
  }

  function appStoreUrl() {
    if (!APP_STORE_PT) return APP_STORE_BASE;
    return APP_STORE_BASE + "?pt=" + encodeURIComponent(APP_STORE_PT) + "&ct=" + encodeURIComponent(appStoreCampaign()) + "&mt=8";
  }

  function setupLangLink() {
    if (!currentSrc) return;
    var link = document.querySelector("header.top a.lang");
    if (!link) return;
    var href = link.getAttribute("href") || "";
    if (!href) return;
    var hashIdx = href.indexOf("#");
    var hash = hashIdx !== -1 ? href.slice(hashIdx) : "";
    var base = hashIdx !== -1 ? href.slice(0, hashIdx) : href;
    var sep = base.indexOf("?") === -1 ? "?" : "&";
    link.setAttribute("href", base + sep + "src=" + encodeURIComponent(currentSrc) + hash);
  }

  function onAppStoreClick(ev) {
    var target = ev.target;
    while (target && target !== document) {
      if (target.nodeType === 1 && target.hasAttribute("data-appstore")) {
        if (typeof CustomEvent === "function") {
          window.dispatchEvent(new CustomEvent("web_to_app_click", {
            detail: { src: currentSrc, ct: appStoreCampaign() }
          }));
        }
        return;
      }
      target = target.parentNode;
    }
  }

  function waitlistReady() { return WAITLIST_URL.indexOf("REPLACE_ME") === -1; }

  function setupCtas() {
    var p = platform();
    document.documentElement.setAttribute("data-platform", p);
    var links = document.querySelectorAll("[data-appstore]");
    for (var i = 0; i < links.length; i++) links[i].href = appStoreUrl();
    var wl = document.querySelectorAll("[data-waitlist]");
    for (var j = 0; j < wl.length; j++) {
      if (waitlistReady()) {
        wl[j].href = WAITLIST_URL;
      } else {
        var note = el("p", "cta-fallback", T.waitlistFallback);
        var desc = wl[j].parentNode.querySelector("[data-waitlist-desc]");
        if (desc) desc.parentNode.removeChild(desc);
        wl[j].parentNode.replaceChild(note, wl[j]);
      }
    }
  }

  // Clone of the CTA block, shown under not-found / no-hits / results states.
  function ctaClone() {
    var tpl = $("cta-block");
    var copy = tpl.cloneNode(true);
    copy.removeAttribute("id");
    copy.hidden = false;
    return copy;
  }

  // ----- Pet + allergen UI -------------------------------------------------
  function renderPet() {
    var buttons = document.querySelectorAll("[data-pet]");
    for (var i = 0; i < buttons.length; i++) {
      var on = buttons[i].getAttribute("data-pet") === state.pet_type;
      buttons[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function sortedAllergens() {
    var species = state.pet_type;
    return ALLERGENS.map(function (a, i) { return { a: a, i: i }; }).sort(function (l, r) {
      var lv = l.a[species], rv = r.a[species];
      if (lv != null && rv != null) return lv === rv ? l.i - r.i : rv - lv;
      if (lv != null) return -1;
      if (rv != null) return 1;
      return l.i - r.i;
    }).map(function (x) { return x.a; });
  }

  function renderAllergens() {
    var box = $("allergen-list");
    clear(box);
    var full = state.allergens.length >= MAX_ALLERGENS;
    sortedAllergens().forEach(function (a) {
      var label = el("label", "chip");
      var input = document.createElement("input");
      input.type = "checkbox";
      input.value = a.en;
      input.checked = state.allergens.indexOf(a.en) !== -1;
      input.disabled = full && !input.checked;
      input.addEventListener("change", onAllergenChange);
      label.appendChild(input);
      label.appendChild(el("span", null, lang === "zh" ? a.zh : cap(a.en)));
      box.appendChild(label);
    });
    $("allergen-limit").textContent = full ? T.limit : "";
  }

  function onAllergenChange(ev) {
    var v = ev.target.value;
    var idx = state.allergens.indexOf(v);
    if (ev.target.checked && idx === -1) {
      if (state.allergens.length >= MAX_ALLERGENS) { ev.target.checked = false; return; }
      state.allergens.push(v);
    } else if (!ev.target.checked && idx !== -1) {
      state.allergens.splice(idx, 1);
    }
    saveState();
    renderAllergens();
    var again = document.querySelector('#allergen-list input[value="' + v + '"]');
    if (again) again.focus();
    rerunIfShowingResult();
  }

  function onPetClick(ev) {
    var pet = ev.currentTarget.getAttribute("data-pet");
    if (pet !== "cat" && pet !== "dog" || pet === state.pet_type) return;
    state.pet_type = pet;
    saveState();
    renderPet();
    renderAllergens();
    rerunIfShowingResult();
  }

  // ----- Networking --------------------------------------------------------
  var MOCK = mockMode();

  function mockMode() {
    var h = location.hostname;
    if (h !== "localhost" && h !== "127.0.0.1") return null;
    var m = /[?&]mock=([a-z]+)/.exec(location.search);
    return m ? m[1] : null;
  }

  function fetchJson(url, options) {
    if (MOCK) return mockFetch(url, options);
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, TIMEOUT_MS) : null;
    var opts = options || {};
    if (ctrl) opts.signal = ctrl.signal;
    opts.credentials = "omit";
    opts.cache = "no-store";
    return fetch(url, opts).then(function (res) {
      if (timer) clearTimeout(timer);
      if (!res.ok) throw new Error("http " + res.status);
      return res.json();
    }, function (err) {
      if (timer) clearTimeout(timer);
      throw err;
    });
  }

  function searchProducts(q) {
    return fetchJson(API_BASE + "/products/search?q=" + encodeURIComponent(q) + "&limit=20").then(function (data) {
      if (!Array.isArray(data)) throw new Error("bad search response");
      return data.filter(function (p) { return p && typeof p.name === "string" && p.id != null; });
    });
  }

  function isStrArray(x) { return Array.isArray(x) && x.every(function (s) { return typeof s === "string"; }); }
  function isFlagArray(x) {
    return Array.isArray(x) && x.every(function (f) { return f && typeof f.ingredient === "string"; });
  }

  function allergenCheck(ingredients) {
    var body = JSON.stringify({ pet_type: state.pet_type, ingredients: ingredients, allergens: state.allergens.slice(0, MAX_ALLERGENS) });
    return fetchJson(API_BASE + "/allergen-check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body
    }).then(function (data) {
      var ok = data && Array.isArray(data.allergen_hits) &&
        data.allergen_hits.every(function (h) { return h && typeof h.allergen === "string" && typeof h.ingredient === "string"; }) &&
        isFlagArray(data.danger_ingredients) && isFlagArray(data.caution_ingredients) &&
        isStrArray(data.unrecognized_ingredients);
      if (!ok) throw new Error("bad check response");
      return data;
    });
  }

  // ----- Rendering states --------------------------------------------------
  var lastResults = [];
  var currentProduct = null;
  var requestSeq = 0;

  function out() { return $("output"); }

  function showStatus(text) {
    var o = out(); clear(o);
    o.appendChild(el("p", "status", text));
  }

  function showNotFound() {
    var o = out(); clear(o);
    var box = el("div", "card notice");
    box.appendChild(el("h3", null, T.notFoundTitle));
    box.appendChild(el("p", null, T.notFoundBody));
    o.appendChild(box);
    o.appendChild(ctaClone());
  }

  function showError(retry) {
    var o = out(); clear(o);
    var box = el("div", "card error");
    box.setAttribute("role", "alert");
    box.appendChild(el("h3", null, T.errorTitle));
    box.appendChild(el("p", null, T.errorBody));
    var btn = el("button", "btn secondary", T.retry);
    btn.type = "button";
    btn.addEventListener("click", retry);
    box.appendChild(btn);
    o.appendChild(box);
  }

  function showList(products) {
    var o = out(); clear(o);
    o.appendChild(el("p", "status", T.resultsCount(products.length)));
    var ul = el("ul", "products");
    products.forEach(function (p) {
      var li = document.createElement("li");
      var b = el("button", "product");
      b.type = "button";
      b.appendChild(el("span", "p-name", p.name));
      var meta = el("span", "p-meta");
      if (p.brand) meta.appendChild(el("span", null, p.brand));
      if (p.pet_type && T.petBadge[p.pet_type]) meta.appendChild(el("span", "badge", T.petBadge[p.pet_type]));
      b.appendChild(meta);
      b.addEventListener("click", function () { selectProduct(p); });
      li.appendChild(b);
      ul.appendChild(li);
    });
    o.appendChild(ul);
  }

  function productHeader(p) {
    var head = el("div", "picked");
    if (lastResults.length > 1) {
      var back = el("button", "link-btn", T.backToList);
      back.type = "button";
      back.addEventListener("click", function () { currentProduct = null; requestSeq++; showList(lastResults); });
      head.appendChild(back);
    }
    head.appendChild(el("h3", "p-title", p.name));
    if (p.brand) head.appendChild(el("p", "p-brand", p.brand));
    return head;
  }

  function prepareIngredients(list) {
    var clean = (Array.isArray(list) ? list : [])
      .filter(function (s) { return typeof s === "string"; })
      .map(function (s) { return s.trim().slice(0, MAX_INGREDIENT_CHARS); })
      .filter(function (s) { return s.length > 0; });
    return { send: clean.slice(0, MAX_INGREDIENTS), dropped: Math.max(0, clean.length - MAX_INGREDIENTS) };
  }

  function selectProduct(p) {
    currentProduct = p;
    var prep = prepareIngredients(p.ingredients);
    var o = out();
    if (prep.send.length === 0) {
      clear(o);
      o.appendChild(productHeader(p));
      var box = el("div", "card notice");
      box.appendChild(el("h3", null, T.noIngredientsTitle));
      box.appendChild(el("p", null, T.noIngredientsBody));
      o.appendChild(box);
      o.appendChild(ctaClone());
      return;
    }
    var seq = ++requestSeq;
    clear(o);
    o.appendChild(productHeader(p));
    o.appendChild(el("p", "status", T.checking));
    allergenCheck(prep.send).then(function (data) {
      if (seq !== requestSeq) return;
      showResult(p, data, prep.dropped, prep.send.length);
    }, function () {
      if (seq !== requestSeq) return;
      showError(function () { selectProduct(p); });
    });
  }

  function rerunIfShowingResult() {
    if (currentProduct) selectProduct(currentProduct);
  }

  function flaggedName(f) {
    var n = lang === "zh" ? f.name_zh : f.name_en;
    return (typeof n === "string" && n) ? n : f.ingredient;
  }

  function flagList(title, items, cls) {
    var box = el("div", "card " + cls);
    box.appendChild(el("h4", null, title));
    var ul = document.createElement("ul");
    items.forEach(function (f) {
      var name = flaggedName(f);
      // Show the label's own wording only when it adds something (avoid "BHA (…) (BHA)").
      var same = name.toLowerCase().indexOf(f.ingredient.trim().toLowerCase()) !== -1;
      var text = same ? name : name + " (" + f.ingredient + ")";
      ul.appendChild(el("li", null, text));
    });
    box.appendChild(ul);
    return box;
  }

  function scanDate(p) {
    var m = /^(\d{4}-\d{2}-\d{2})/.exec(typeof p.updated_at === "string" ? p.updated_at : "");
    return m ? m[1] : "";
  }

  function showResult(p, data, dropped, sentCount) {
    var o = out(); clear(o);
    o.appendChild(productHeader(p));
    o.appendChild(el("p", "source", T.source(scanDate(p))));
    o.appendChild(el("p", "checked-for", T.checkedFor(state.pet_type)));
    var unchecked = data.unrecognized_ingredients.length + dropped;
    var nothingFlagged = !data.allergen_hits.length && !data.danger_ingredients.length && !data.caution_ingredients.length;

    if (nothingFlagged && data.unrecognized_ingredients.length >= sentCount) {
      // No ingredient was recognised: an empty result here means "not checked", not "nothing found".
      var nc = el("div", "card notice");
      nc.appendChild(el("h3", null, T.nothingCheckedTitle));
      nc.appendChild(el("p", null, T.nothingCheckedBody));
      o.appendChild(nc);
      o.appendChild(el("p", "reference-disclaimer", T.referenceDisclaimer));
      o.appendChild(ctaClone());
      return;
    }

    if (data.allergen_hits.length > 0) {
      var hit = el("div", "card hit");
      hit.setAttribute("role", "alert");
      hit.appendChild(el("h4", null, T.hitsTitle));
      var ul = document.createElement("ul");
      data.allergen_hits.forEach(function (h) {
        ul.appendChild(el("li", null, T.hitLine(allergenLabel(h.allergen), h.ingredient)));
      });
      hit.appendChild(ul);
      o.appendChild(hit);
    } else if (state.allergens.length > 0) {
      // Neutral on purpose: never "safe" or "suitable".
      var none = el("div", "card neutral");
      if (unchecked > 0) none.appendChild(el("p", "unchecked", T.unchecked(unchecked)));
      none.appendChild(el("h4", null, T.noHitsTitle));
      none.appendChild(el("p", null, T.noHitsBody));
      o.appendChild(none);
    } else {
      var na = el("div", "card neutral");
      if (unchecked > 0) na.appendChild(el("p", "unchecked", T.unchecked(unchecked)));
      na.appendChild(el("p", null, T.noAllergensNote));
      na.appendChild(el("p", null, T.noHitsBody));
      o.appendChild(na);
    }

    if (data.danger_ingredients.length) o.appendChild(flagList(T.dangerTitle, data.danger_ingredients, "danger"));
    if (data.caution_ingredients.length) o.appendChild(flagList(T.cautionTitle, data.caution_ingredients, "caution"));

    if (unchecked > 0 && data.allergen_hits.length > 0) o.appendChild(el("p", "unchecked", T.unchecked(unchecked)));
    // The no-hit card already carries this caveat; the hit state needs it too (other allergens may be missing from the list).
    if (data.allergen_hits.length > 0) o.appendChild(el("p", "unchecked", T.partialNote));
    o.appendChild(el("p", "locked", T.lockedNote));
    o.appendChild(el("p", "reference-disclaimer", T.referenceDisclaimer));
    o.appendChild(ctaClone());
  }

  // ----- Search ------------------------------------------------------------
  function onSearch(ev) {
    ev.preventDefault();
    var input = $("q");
    var q = input.value.trim();
    if (!q) { showStatus(T.emptyQuery); return; }
    q = q.slice(0, 100);
    currentProduct = null;
    var seq = ++requestSeq;
    showStatus(T.searching);
    searchProducts(q).then(function (products) {
      if (seq !== requestSeq) return;
      lastResults = products;
      if (products.length === 0) showNotFound();
      else if (products.length === 1) selectProduct(products[0]);
      else showList(products);
    }, function () {
      if (seq !== requestSeq) return;
      showError(function () { $("search-form").requestSubmit ? $("search-form").requestSubmit() : onSearch({ preventDefault: function () {} }); });
    });
  }

  // ----- Local preview fixtures (localhost + ?mock=… only) -----------------
  function mockFetch(url, options) {
    var isSearch = url.indexOf("/products/search") !== -1;
    var product = {
      id: "mock-1", name: lang === "zh" ? "示範雞肉配方貓糧" : "Sample Chicken Recipe Cat Food", brand: "Sample Brand",
      barcode: null, pet_type: "cat", feeding_type: "dry", weight_g: null, life_stage: "adult",
      guaranteed_analysis: null, created_at: "", updated_at: "2026-12-07T04:51:51.275434+00:00",
      ingredients: ["chicken meal", "brown rice", "chicken fat", "onion powder", "BHA", "xylo-oligo mystery extract", "dried kelp"]
    };
    var second = JSON.parse(JSON.stringify(product));
    second.id = "mock-2"; second.name = lang === "zh" ? "示範鮭魚配方貓糧" : "Sample Salmon Recipe Cat Food";
    return new Promise(function (resolve, reject) {
      setTimeout(function () {
        if (MOCK === "error") { reject(new Error("mock error")); return; }
        if (MOCK === "checkerror" && !isSearch) { reject(new Error("mock 503")); return; }
        if (isSearch) {
          if (MOCK === "notfound") resolve([]);
          else if (MOCK === "long") {
            for (var k = 0; k < 160; k++) product.ingredients.push("filler " + k);
            resolve([product]);
          }
          else if (MOCK === "noingredients") { product.ingredients = null; resolve([product]); }
          else if (MOCK === "list") resolve([product, second]);
          else resolve([product]);
          return;
        }
        // Record what the page sent, for the test script.
        window.__lastCheckBody = options && options.body;
        var sent = JSON.parse(options.body);
        var hits = [];
        if (MOCK !== "nohit") {
          sent.allergens.forEach(function (a) {
            if (a === "chicken") hits.push({ allergen: "chicken", ingredient: "chicken meal" }, { allergen: "chicken", ingredient: "chicken fat" });
          });
        }
        if (MOCK === "unknown") {
          resolve({ allergen_hits: [], danger_ingredients: [], caution_ingredients: [], unrecognized_ingredients: sent.ingredients.slice() });
          return;
        }
        resolve({
          allergen_hits: hits,
          danger_ingredients: MOCK === "nohit" ? [] : [{ ingredient: "onion powder", name_en: "Onion", name_zh: "洋蔥" }],
          caution_ingredients: MOCK === "nohit" ? [] : [{ ingredient: "BHA", name_en: "BHA (butylated hydroxyanisole)", name_zh: "BHA（丁基羥基茴香醚）" }],
          unrecognized_ingredients: ["xylo-oligo mystery extract", "dried kelp"]
        });
      }, 150);
    });
  }

  // ----- Init --------------------------------------------------------------
  function init() {
    loadState();
    setupCtas();
    setupLangLink();
    document.addEventListener("click", onAppStoreClick);
    renderPet();
    renderAllergens();
    var pets = document.querySelectorAll("[data-pet]");
    for (var i = 0; i < pets.length; i++) pets[i].addEventListener("click", onPetClick);
    $("search-form").addEventListener("submit", onSearch);
    $("search-btn").disabled = false;
    // Bottom CTA: same block as the inline one (scan demo + platform CTA).
    var bottom = $("cta-bottom");
    if (bottom) bottom.appendChild(ctaClone());
    // Hide the bottom CTA while the result area already shows one.
    var sync = function () { document.body.classList.toggle("inline-cta", !!out().querySelector(".cta")); };
    if (typeof MutationObserver === "function") new MutationObserver(sync).observe(out(), { childList: true });
    document.documentElement.classList.add("js");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
