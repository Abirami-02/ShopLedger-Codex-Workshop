var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

var cases = [
  {
    name: 'order #1001 mixed 5% and 12% slabs without a coupon',
    coupon: '',
    items: [
      { name: 'Rice', price: 100, qty: 2, hsn: '1006', gstRate: 5 },
      { name: 'Ghee', price: 200, qty: 1, hsn: '0405', gstRate: 12 }
    ],
    invoiceExpected: { subtotal: 400, discount: 0, tax: 34, cgst: 17, sgst: 17, total: 434 },
    checkoutExpected: { subtotal: 400, discount: 0, tax: 34, total: 434 }
  },
  {
    name: 'order #1002 SAVE10 applies the discount before tax',
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', price: 600, qty: 1, hsn: '1006', gstRate: 5 },
      { name: 'Tea', price: 400, qty: 1, hsn: '0902', gstRate: 18 }
    ],
    invoiceExpected: { subtotal: 1000, discount: 100, tax: 91.8, cgst: 45.9, sgst: 45.9, total: 991.8 },
    checkoutExpected: { subtotal: 1000, discount: 100, tax: 91.8, total: 991.8 }
  },
  {
    name: 'order #1004 SAVE10 applies its ₹150 cap on a ₹2,240 subtotal',
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', price: 1400, qty: 1, hsn: '1006', gstRate: 5 },
      { name: 'Ghee', price: 840, qty: 1, hsn: '0405', gstRate: 12 }
    ],
    invoiceExpected: { subtotal: 2240, discount: 150, tax: 159.36, cgst: 79.68, sgst: 79.68, total: 2249.36 },
    checkoutExpected: { subtotal: 2240, discount: 150, tax: 159.36, total: 2249.36 }
  },
  {
    name: 'order #1008 all 18% items without a coupon',
    coupon: '',
    items: [
      { name: 'Tea', price: 500, qty: 2, hsn: '0902', gstRate: 18 }
    ],
    invoiceExpected: { subtotal: 1000, discount: 0, tax: 180, cgst: 90, sgst: 90, total: 1180 },
    checkoutExpected: { subtotal: 1000, discount: 0, tax: 180, total: 1180 }
  }
];

cases.forEach(function (scenario) {
  test(scenario.name, function () {
    var order = { items: scenario.items, coupon: scenario.coupon };
    var actualInvoice = invoice.computeInvoiceFigures(order);
    var actualCheckout = pricing.computeTotals(scenario.items, scenario.coupon);

    assert.deepEqual({
      subtotal: actualInvoice.subtotal,
      discount: actualInvoice.discount,
      tax: actualInvoice.tax,
      cgst: actualInvoice.cgst,
      sgst: actualInvoice.sgst,
      total: actualInvoice.total
    }, scenario.invoiceExpected);
    assert.deepEqual({
      subtotal: actualCheckout.subtotal,
      discount: actualCheckout.discount,
      tax: actualCheckout.tax,
      total: actualCheckout.total
    }, scenario.checkoutExpected);
  });
});

test('invoice matches checkout totals and per-line GST for capped SAVE10 order #1004', function () {
  var items = [
    { name: 'Rice', price: 1400, qty: 1, hsn: '1006', gstRate: 5 },
    { name: 'Ghee', price: 840, qty: 1, hsn: '0405', gstRate: 12 }
  ];
  var actualInvoice = invoice.computeInvoiceFigures({ items: items, coupon: 'SAVE10' });
  var actualCheckout = pricing.computeTotals(items, 'SAVE10');

  assert.deepEqual({
    subtotal: actualCheckout.subtotal,
    discount: actualCheckout.discount,
    tax: actualCheckout.tax,
    cgst: actualCheckout.cgst,
    sgst: actualCheckout.sgst,
    total: actualCheckout.total
  }, { subtotal: 2240, discount: 150, tax: 159.36, cgst: 79.68, sgst: 79.68, total: 2249.36 });
  assert.deepEqual({
    subtotal: actualInvoice.subtotal,
    discount: actualInvoice.discount,
    tax: actualInvoice.tax,
    cgst: actualInvoice.cgst,
    sgst: actualInvoice.sgst,
    total: actualInvoice.total,
    gstPercents: actualInvoice.rows.map(function (row) { return row.gstPercent; }),
    lineTaxes: actualInvoice.rows.map(function (row) { return row.lineTax; })
  }, {
    subtotal: actualCheckout.subtotal,
    discount: actualCheckout.discount,
    tax: actualCheckout.tax,
    cgst: actualCheckout.cgst,
    sgst: actualCheckout.sgst,
    total: actualCheckout.total,
    gstPercents: [5, 12],
    lineTaxes: [65.31, 94.05]
  });
});

test('coupon allocation reconciles rounded line discounts and line tax to invoice totals', function () {
  var items = [
    { name: 'Item A', price: 0.10, qty: 1, gstRate: 18 },
    { name: 'Item B', price: 0.10, qty: 1, gstRate: 18 },
    { name: 'Item C', price: 0.10, qty: 1, gstRate: 18 }
  ];
  var totals = pricing.computeTotals(items, 'WELCOME');
  var lineDiscount = totals.lines.reduce(function (sum, line) { return sum + line.discount; }, 0);
  var lineTax = totals.lines.reduce(function (sum, line) { return sum + line.tax; }, 0);
  var lineTaxable = totals.lines.reduce(function (sum, line) { return sum + line.taxable; }, 0);

  assert.equal(lineDiscount, totals.discount);
  assert.equal(lineTax, totals.tax);
  assert.equal(lineTaxable, totals.taxable);
});
