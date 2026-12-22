/* Madar restaurant — simple: menu, table/delivery orders, today's total. */
(function () {
  "use strict";
  var KEY = "madar_restaurant_v1", LANG_KEY = "madar_lang";
  var lang = localStorage.getItem(LANG_KEY) || "ar";
  var T = {
    ar: {
      demoBar: "نسخة تجريبية — المنيو والطلبات بيانات تجريبية ومحفوظة في متصفحك فقط",
      brandSub: "مطعم",
      nav_menu: "المنيو", nav_orders: "الطلبات", nav_day: "اليوم",
      s_menu: "المنيو", s_orders: "طلبات", s_day: "اليوم",
      menuTitle: "المنيو", menuSub: "اختار الأصناف والسلة على الجنب",
      ordersTitle: "الطلبات", ordersSub: "طلبات مفتوحة ومكتملة",
      dayTitle: "ملخص اليوم", daySub: "الطلبات والإيراد النهاردة",
      cat_grill: "مشويات", cat_side: "أطباق جانبية", cat_drink: "مشروبات", cat_sweet: "حلويات",
      cart: "السلة", empty: "السلة فاضية. اضغط على صنف.", total: "الإجمالي",
      type: "نوع الطلب", table: "طاولة", delivery: "دليفري", chooseTable: "رقم الطاولة",
      customer: "اسم العميل", phone: "التليفون", address: "العنوان", note: "ملاحظات",
      send: "أرسل الطلب", sent: "الطلب اتسجل", clear: "فضّي السلة",
      open: "مفتوح", done: "خلص", finish: "اقفل الطلب", noOpen: "مفيش طلبات مفتوحة.",
      no: "رقم", items: "أصناف", orders: "طلبات", revenue: "إيراد اليوم", avg: "متوسط الطلب",
      tableOrders: "طلبات طاولات", deliveryOrders: "طلبات دليفري",
      reset: "رجّع البيانات التجريبية", confirmReset: "هترجع البيانات من الأول؟",
      foot: "نسخة تجريبية من مَدار. البيانات في المتصفح ده بس.", required: "اختار صنف الأول",
      minutesAgo: "من {n} دقيقة", justNow: "دلوقتي"
    },
    en: {
      demoBar: "Demo — menu and orders are sample data, stored in your browser only",
      brandSub: "Restaurant",
      nav_menu: "Menu", nav_orders: "Orders", nav_day: "Today",
      s_menu: "Menu", s_orders: "Orders", s_day: "Today",
      menuTitle: "Menu", menuSub: "Tap items; the cart sits beside it",
      ordersTitle: "Orders", ordersSub: "Open and completed orders",
      dayTitle: "Today", daySub: "Orders and revenue today",
      cat_grill: "Grill", cat_side: "Sides", cat_drink: "Drinks", cat_sweet: "Desserts",
      cart: "Cart", empty: "Cart is empty. Tap an item.", total: "Total",
      type: "Order type", table: "Table", delivery: "Delivery", chooseTable: "Table number",
      customer: "Customer name", phone: "Phone", address: "Address", note: "Notes",
      send: "Send order", sent: "Order recorded", clear: "Clear cart",
      open: "Open", done: "Done", finish: "Close order", noOpen: "No open orders.",
      no: "No.", items: "items", orders: "orders", revenue: "Today's revenue", avg: "Average order",
      tableOrders: "Table orders", deliveryOrders: "Delivery orders",
      reset: "Reset demo data", confirmReset: "Reset the demo data?",
      foot: "A Madar demo. Data stays in this browser.", required: "Pick an item first",
      minutesAgo: "{n} min ago", justNow: "just now"
    }
  };
  function t(k, v) { var s = (T[lang] && T[lang][k]) || T.ar[k] || k; if (v) Object.keys(v).forEach(function (x) { s = s.replace("{" + x + "}", v[x]); }); return s; }
  function pick(o, f) { return !o ? "" : (lang === "en" ? (o[f + "_en"] || o[f + "_ar"] || "") : (o[f + "_ar"] || o[f + "_en"] || "")); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function uid(p) { return p + Math.random().toString(36).slice(2, 7); }
  function money(n) { var s = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(n || 0)); return lang === "en" ? "EGP " + s : s + " ج.م"; }
  function mins(ms) { return Math.max(0, Math.round((Date.now() - ms) / 60000)); }

  var state;
  function load() { try { var r = localStorage.getItem(KEY); if (r) return JSON.parse(r); } catch (e) {} return JSON.parse(JSON.stringify(window.SEED)); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  state = load();
  function mi(id) { return state.menu.filter(function (m) { return m.id === id; })[0]; }
  function orderTotal(o) { return o.items.reduce(function (a, l) { return a + l.qty * l.price; }, 0); }
  function sameDay(ms) { return new Date(ms).toISOString().slice(0, 10) === new Date().toISOString().slice(0, 10); }

  var IC = {
    menu: '<svg viewBox="0 0 24 24"><path d="M5 4h14v16l-2.3-1.6-2.3 1.6-2.4-1.6-2.3 1.6L7.3 19 5 20.5z"/><path d="M8.5 9h7M8.5 13h7M8.5 17h4"/></svg>',
    orders: '<svg viewBox="0 0 24 24"><path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/></svg>',
    day: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5l3 2"/></svg>'
  };
  var NAV = ["menu", "orders", "day"];
  function paintChrome(route) {
    document.documentElement.lang = lang; document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
    document.getElementById("demoBar").textContent = t("demoBar");
    document.getElementById("brandName").textContent = lang === "en" ? "Madar" : "مَدار";
    document.getElementById("brandSub").textContent = t("brandSub");
    document.getElementById("langBtn").textContent = lang === "en" ? "عربي" : "EN";
    document.getElementById("coName").textContent = lang === "en" ? state.place_en : state.place_ar;
    document.getElementById("side").innerHTML = NAV.map(function (k) { return '<a href="#/' + k + '"' + (k === route ? ' aria-current="page"' : "") + ">" + IC[k] + "<span>" + t("nav_" + k) + "</span></a>"; }).join("");
    document.getElementById("tabbar").innerHTML = NAV.map(function (k) { return '<a href="#/' + k + '"' + (k === route ? ' aria-current="page"' : "") + ">" + IC[k] + "<span>" + t("s_" + k) + "</span></a>"; }).join("");
  }
  function head(title, sub, actions) { return '<div class="phead"><div><h1>' + title + '</h1><p class="sub">' + sub + "</p></div>" + (actions ? '<div class="btn-row">' + actions + "</div>" : "") + "</div>"; }

  var cart = {}, orderType = "table", tableNo = "1";
  function cartLines() { return Object.keys(cart).filter(function (id) { return cart[id] > 0; }).map(function (id) { return { m: mi(id), qty: cart[id] }; }); }
  function cartTotal() { return cartLines().reduce(function (a, l) { return a + l.m.price * l.qty; }, 0); }

  function viewMenu() {
    var cats = ["grill", "side", "drink", "sweet"];
    var lines = cartLines(), total = cartTotal();
    var html = head(t("menuTitle"), t("menuSub"));
    html += '<div class="grid g2" style="align-items:start"><div>';
    cats.forEach(function (c) {
      var items = state.menu.filter(function (m) { return m.cat === c; });
      html += '<h2 class="small" style="color:#7a5a45;margin:12px 0 6px">' + t("cat_" + c) + '</h2><div class="grid" style="grid-template-columns:1fr 1fr;gap:8px">' +
        items.map(function (m) {
          return '<button class="btn" type="button" data-action="add" data-id="' + m.id + '" style="flex-direction:column;align-items:flex-start;gap:2px;padding:10px;border:1px solid #e8d9c4;background:#fff;text-align:start">' +
            '<b style="font-size:.86rem">' + esc(pick(m, "name")) + '</b><span class="small mono" style="color:#8a6a4f">' + money(m.price) + "</span></button>";
        }).join("") + "</div>";
    });
    html += "</div>";
    html += '<div class="card"><h3>' + t("cart") + " (" + lines.reduce(function (a, l) { return a + l.qty; }, 0) + ")</h3>";
    if (!lines.length) html += '<p class="small muted">' + t("empty") + "</p>";
    else html += '<div class="rows" style="margin-bottom:10px">' + lines.map(function (l) {
      return '<div class="row-card" style="padding:8px 10px"><div class="who"><b>' + esc(pick(l.m, "name")) + '</b><span>' + money(l.m.price) + " × " + l.qty + '</span></div><div class="end"><button class="btn btn-sm btn-ghost" data-action="dec" data-id="' + l.m.id + '">−</button><b class="mono">' + l.qty + '</b><button class="btn btn-sm btn-ghost" data-action="add" data-id="' + l.m.id + '">+</button></div></div>';
    }).join("") + "</div>";
    html += '<div class="totals"><div class="grand"><span>' + t("total") + '</span><b class="mono">' + money(total) + "</b></div></div>";
    html += '<div class="f2" style="margin-top:10px"><label class="field"><span>' + t("type") + '</span><select id="ordType"><option value="table"' + (orderType === "table" ? " selected" : "") + ">" + t("table") + '</option><option value="delivery"' + (orderType === "delivery" ? " selected" : "") + ">" + t("delivery") + "</option></select></label>" +
      (orderType === "table"
        ? '<label class="field"><span>' + t("chooseTable") + '</span><select id="ordTable">' + [1, 2, 3, 4, 5, 6].map(function (n) { return '<option value="' + n + '"' + (String(n) === tableNo ? " selected" : "") + ">" + n + "</option>"; }).join("") + "</select></label>"
        : '<label class="field"><span>' + t("phone") + '</span><input id="ordPhone" inputmode="tel"></label>') + "</div>";
    if (orderType === "delivery") html += '<label class="field"><span>' + t("customer") + '</span><input id="ordName"></label><label class="field"><span>' + t("address") + '</span><input id="ordAddr"></label>';
    html += '<button class="btn btn-primary btn-block" data-action="send" ' + (lines.length ? "" : "disabled") + ">" + t("send") + "</button></div></div>";
    html += '<p class="foot-note">' + t("foot") + ' · <button type="button" data-action="reset">' + t("reset") + "</button></p>";
    return html;
  }

  function orderCard(o) {
    return '<div class="row-card"><div class="who"><b>' + esc(o.no) + " · " + (o.type === "table" ? t("table") + " " + o.table : t("delivery") + " · " + esc(pick(o, "customer"))) + "</b>" +
      "<span>" + o.items.map(function (l) { var m = mi(l.itemId); return l.qty + "× " + esc(m ? pick(m, "name") : ""); }).join(" · ") + "</span></div>" +
      '<div class="end"><span class="pill ' + (o.status === "open" ? "p-amber" : "p-green") + '">' + t(o.status) + '</span><b class="amt mono">' + money(orderTotal(o)) + "</b>" +
      (o.status === "open" ? '<button class="btn btn-sm btn-primary" data-action="finish" data-id="' + o.id + '">' + t("finish") + "</button>" : "") + "</div></div>";
  }

  function viewOrders() {
    var open = state.orders.filter(function (o) { return o.status === "open"; }).sort(function (a, b) { return b.at - a.at; });
    var done = state.orders.filter(function (o) { return o.status === "done"; }).sort(function (a, b) { return b.at - a.at; });
    var html = head(t("ordersTitle"), t("ordersSub"));
    html += '<div class="section"><h2>' + t("open") + '</h2>' + (open.length ? '<div class="rows">' + open.map(orderCard).join("") + "</div>" : '<div class="empty">' + t("noOpen") + "</div>") + "</div>";
    html += '<div class="section"><h2>' + t("done") + '</h2><div class="rows">' + done.map(orderCard).join("") + "</div></div>";
    return html;
  }

  function viewDay() {
    var today = state.orders.filter(function (o) { return sameDay(o.at) && o.status === "done"; });
    var rev = today.reduce(function (a, o) { return a + orderTotal(o); }, 0);
    var tables = today.filter(function (o) { return o.type === "table"; });
    var deliv = today.filter(function (o) { return o.type === "delivery"; });
    var html = head(t("dayTitle"), t("daySub"));
    html += '<div class="grid g4">' +
      '<div class="kpi ink"><div class="lab">' + t("revenue") + '</div><div class="val mono">' + money(rev) + '</div><div class="note">' + today.length + " " + t("orders") + "</div></div>" +
      '<div class="kpi good"><div class="lab">' + t("tableOrders") + '</div><div class="val mono">' + tables.length + "</div></div>" +
      '<div class="kpi"><div class="lab">' + t("deliveryOrders") + '</div><div class="val mono">' + deliv.length + "</div></div>" +
      '<div class="kpi"><div class="lab">' + t("avg") + '</div><div class="val mono">' + money(today.length ? rev / today.length : 0) + "</div></div></div>";
    html += '<div class="section"><h2>' + t("done") + '</h2><div class="rows">' + today.map(orderCard).join("") + "</div></div>";
    return html;
  }

  var routes = { menu: viewMenu, orders: viewOrders, day: viewDay };
  function currentRoute() { var p = (location.hash || "#/menu").replace(/^#\/?/, "").split("/"); return routes[p[0]] ? p[0] : "menu"; }
  function render() { var r = currentRoute(); paintChrome(r); document.getElementById("app").innerHTML = routes[r](); }

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-action]"); if (!el) return;
    var a = el.getAttribute("data-action"), id = el.getAttribute("data-id");
    if (a === "reset") { if (confirm(t("confirmReset"))) { state = JSON.parse(JSON.stringify(window.SEED)); cart = {}; save(); render(); } return; }
    if (a === "add") { cart[id] = (cart[id] || 0) + 1; render(); return; }
    if (a === "dec") { cart[id] = Math.max(0, (cart[id] || 0) - 1); render(); return; }
    if (a === "finish") { var o = state.orders.filter(function (x) { return x.id === id; })[0]; if (o) { o.status = "done"; save(); render(); } return; }
    if (a === "send") {
      var lines = cartLines(); if (!lines.length) { alert(t("required")); return; }
      var type = document.getElementById("ordType").value;
      var nums = state.orders.map(function (o) { return +String(o.no).replace(/\D/g, ""); });
      var next = Math.max.apply(null, nums.concat([100])) + 1;
      var ord = {
        id: uid("o"), no: (type === "table" ? "TB-" : "DL-") + next, type: type,
        table: type === "table" ? +document.getElementById("ordTable").value : null,
        customer_ar: type === "delivery" ? (document.getElementById("ordName").value || "عميل") : "",
        customer_en: type === "delivery" ? (document.getElementById("ordName").value || "Customer") : "",
        phone: type === "delivery" ? document.getElementById("ordPhone").value : "",
        address_ar: type === "delivery" ? document.getElementById("ordAddr").value : "",
        address_en: type === "delivery" ? document.getElementById("ordAddr").value : "",
        items: lines.map(function (l) { return { itemId: l.m.id, qty: l.qty, price: l.m.price }; }),
        status: "open", at: Date.now()
      };
      state.orders.push(ord); cart = {}; save();
      location.hash = "#/orders"; render(); return;
    }
  });

  document.addEventListener("change", function (e) {
    if (e.target.id === "ordType") { orderType = e.target.value; render(); }
    if (e.target.id === "ordTable") { tableNo = e.target.value; }
  });
  document.getElementById("langBtn").addEventListener("click", function () { lang = lang === "ar" ? "en" : "ar"; localStorage.setItem(LANG_KEY, lang); render(); });
  window.addEventListener("hashchange", render);
  render();
})();
