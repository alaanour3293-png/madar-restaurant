/* Madar restaurant demo — menu, table and delivery orders, today's total. */
(function () {
  var now = Date.now();
  window.SEED = {
    place_ar: "مطعم مَدار", place_en: "Madar Restaurant",
    menu: [
      { id: "m1", cat: "grill", name_ar: "كفتة مشوية", name_en: "Grilled kofta", price: 180 },
      { id: "m2", cat: "grill", name_ar: "فرخة مشوية", name_en: "Grilled chicken", price: 260 },
      { id: "m3", cat: "grill", name_ar: "ريش ضاني", name_en: "Lamb chops", price: 420 },
      { id: "m4", cat: "side", name_ar: "أرز بالخلطة", name_en: "Spiced rice", price: 45 },
      { id: "m5", cat: "side", name_ar: "سلطة طحينة", name_en: "Tahini salad", price: 35 },
      { id: "m6", cat: "side", name_ar: "عيش بلدي", name_en: "Baladi bread", price: 10 },
      { id: "m7", cat: "drink", name_ar: "كولا", name_en: "Cola", price: 25 },
      { id: "m8", cat: "drink", name_ar: "عصير مانجا", name_en: "Mango juice", price: 40 },
      { id: "m9", cat: "sweet", name_ar: "أم علي", name_en: "Om Ali", price: 75 },
      { id: "m10", cat: "sweet", name_ar: "كنافة", name_en: "Konafa", price: 65 }
    ],
    orders: [
      { id: "o1", no: "TB-104", type: "table", table: 3, items: [{ itemId: "m1", qty: 2, price: 180 }, { itemId: "m4", qty: 2, price: 45 }, { itemId: "m7", qty: 2, price: 25 }], status: "open", at: now - 25 * 60000 },
      { id: "o2", no: "DL-105", type: "delivery", customer_ar: "سارة إبراهيم", customer_en: "Sara Ibrahim", phone: "01012345678", address_ar: "كفر الشيخ، شارع الجيش", address_en: "Kafr El Sheikh, El Geish St", items: [{ itemId: "m2", qty: 1, price: 260 }, { itemId: "m5", qty: 1, price: 35 }], status: "open", at: now - 12 * 60000 },
      { id: "o3", no: "TB-103", type: "table", table: 1, items: [{ itemId: "m3", qty: 2, price: 420 }, { itemId: "m8", qty: 2, price: 40 }], status: "done", at: now - 95 * 60000 },
      { id: "o4", no: "DL-102", type: "delivery", customer_ar: "محمد الشريف", customer_en: "Mohamed El Sherif", phone: "01198765432", address_ar: "كفر الشيخ، حي الزهور", address_en: "Kafr El Sheikh, El Zohour", items: [{ itemId: "m1", qty: 1, price: 180 }, { itemId: "m9", qty: 1, price: 75 }], status: "done", at: now - 150 * 60000 }
    ]
  };
})();
