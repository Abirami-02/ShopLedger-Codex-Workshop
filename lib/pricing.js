var tax = require('./tax');
var coupons = require('./coupons');

function round2(n) {
  return Math.round((Number(n) + 1e-9) * 100) / 100;
}

exports.round2 = round2;

exports.subtotal = function (items) {
  var s = 0;
  for (var i = 0; i < items.length; i++) {
    s += round2(Number(items[i].price) * Number(items[i].qty));
  }
  return round2(s);
};

exports.discount = function (subtotal, code) {
  return coupons.calculateDiscount(subtotal, code);
};

function allocateDiscount(lineGrosses, discount, subtotal) {
  var targetCents = Math.round(round2(discount) * 100);
  var allocations = [];
  var fractions = [];
  var allocatedCents = 0;

  for (var i = 0; i < lineGrosses.length; i++) {
    var rawCents = subtotal > 0 ? targetCents * lineGrosses[i] / subtotal : 0;
    var baseCents = Math.floor(rawCents + 1e-9);
    allocations.push(baseCents);
    fractions.push({ index: i, fraction: rawCents - baseCents });
    allocatedCents += baseCents;
  }

  fractions.sort(function (a, b) {
    return b.fraction - a.fraction || a.index - b.index;
  });
  for (var remaining = targetCents - allocatedCents, j = 0; remaining > 0 && fractions.length; remaining--, j++) {
    allocations[fractions[j % fractions.length].index]++;
  }

  return allocations.map(function (cents) { return cents / 100; });
}

// Updated Jul 2021 (Vikram):
// 1. Apportion cart-level coupon discount across line items proportionally
// 2. Apply item-specific HSN GST slab (5%, 12%, 18%) on post-discount taxable value
exports.computeTotals = function (items, code) {
  var sub = exports.subtotal(items);
  var disc = exports.discount(sub, code);
  var lineGrosses = items.map(function (item) {
    return round2(Number(item.price) * Number(item.qty));
  });
  var lineDiscounts = allocateDiscount(lineGrosses, disc, sub);

  var totalTax = 0;
  var lineBreakdowns = [];

  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    var lineGross = lineGrosses[i];
    var lineDiscount = lineDiscounts[i];
    var lineTaxable = round2(lineGross - lineDiscount);
    var rate = tax.getRateForItem(it);
    var lineTax = round2(lineTaxable * rate);

    totalTax = round2(totalTax + lineTax);
    lineBreakdowns.push({
      id: it.id,
      name: it.name,
      hsn: it.hsn || '',
      gstPercent: Math.round(rate * 100),
      gross: lineGross,
      discount: lineDiscount,
      taxable: lineTaxable,
      tax: lineTax,
      net: round2(lineTaxable + lineTax)
    });
  }

  var taxable = round2(sub - disc);
  var split = tax.splitCgstSgst(totalTax);

  return {
    subtotal: round2(sub),
    discount: round2(disc),
    taxable: taxable,
    tax: round2(totalTax),
    cgst: split.cgst,
    sgst: split.sgst,
    total: round2(taxable + totalTax),
    lines: lineBreakdowns
  };
};
