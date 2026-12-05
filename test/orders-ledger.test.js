var test = require('node:test');
var assert = require('node:assert/strict');
var orders = require('../lib/orders');
var dates = require('../lib/dates');
var ledger = require('../lib/ledger');

var mixedDateOrders = [
  { id: 1, date: '15/03/2022' },
  { id: 2, date: '30/01/2022' },
  { id: 3, date: '28/12/2021' }
];

test('orders.list sorts mixed DD/MM/YYYY dates newest first', function () {
  var result = orders.list({ orders: mixedDateOrders }, {});
  assert.deepEqual(result.map(function (order) { return order.date; }), [
    '15/03/2022', '30/01/2022', '28/12/2021'
  ]);
});

test('orders.list sorts DD/MM/YYYY and ISO dates on one calendar timeline', function () {
  var result = orders.list({ orders: [
    { id: 1, date: '14/03/2022' },
    { id: 2, date: '2022-03-15' },
    { id: 3, date: '2021-12-28' }
  ] }, {});

  assert.deepEqual(result.map(function (order) { return order.id; }), [2, 1, 3]);
});

test('orders.list applies date-picker YYYY-MM-DD range to DD/MM/YYYY dates', function () {
  var result = orders.list({ orders: mixedDateOrders }, {
    from: '2022-01-01',
    to: '2022-03-31'
  });
  assert.deepEqual(result.map(function (order) { return order.date; }), [
    '15/03/2022', '30/01/2022'
  ]);
});

test('dates.normalizeDateKey returns a sortable ISO key for supported date formats', function () {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '2022-03-15');
  assert.equal(dates.normalizeDateKey(' 15/03/2022 '), '2022-03-15');
  assert.equal(dates.normalizeDateKey(''), '');
  assert.equal(dates.normalizeDateKey('2022-3'), '');
});

function customerDb() {
  return {
    customers: [{
      id: 7,
      name: 'Meera',
      openingBalance: 450,
      totalBilled: 1982.01,
      totalSettled: 1200
    }],
    nextSettlementId: 501,
    settlements: []
  };
}

test('recordSettlement adds numeric amount and returns Meera balance ₹732.01', function () {
  var db = customerDb();
  var result = ledger.recordSettlement(db, 7, 500, 'cash', 'payment');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('recordSettlement converts JSON numeric string amount before adding it', function () {
  var db = customerDb();
  var result = ledger.recordSettlement(db, 7, '500', 'cash', 'payment');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('recordSettlement rejects zero, negative, and non-numeric amounts without changing the ledger', function () {
  var zeroDb = customerDb();
  var zero = ledger.recordSettlement(zeroDb, 7, 0, 'cash', '');
  assert.deepEqual(zero, { ok: false, error: 'Settlement amount must be greater than zero' });
  assert.equal(zeroDb.settlements.length, 0);

  var negativeDb = customerDb();
  var negative = ledger.recordSettlement(negativeDb, 7, -1, 'cash', '');
  assert.deepEqual(negative, { ok: false, error: 'Settlement amount must be greater than zero' });
  assert.equal(negativeDb.settlements.length, 0);

  var invalidDb = customerDb();
  var invalid = ledger.recordSettlement(invalidDb, 7, 'nope', 'cash', '');
  assert.deepEqual(invalid, { ok: false, error: 'Settlement amount must be greater than zero' });
  assert.equal(invalidDb.customers[0].totalSettled, 1200);
  assert.equal(invalidDb.customers[0].balance, undefined);
  assert.equal(invalidDb.settlements.length, 0);
});

test('orders.list includes both date boundaries and skips invalid order dates', function () {
  var result = orders.list({ orders: [
    { id: 1, date: '31/01/2022' },
    { id: 2, date: '2022-02-01' },
    { id: 3, date: '31/02/2022' },
    { id: 4, date: 'not-a-date' }
  ] }, { from: '2022-01-31', to: '2022-02-01' });

  assert.deepEqual(result.map(function (order) { return order.id; }), [2, 1]);
});

test('invalid date filters are ignored instead of comparing malformed strings', function () {
  var result = orders.list({ orders: [
    { id: 1, date: '2022-01-01' },
    { id: 2, date: '2022-02-01' }
  ] }, { from: '31/02/2022' });

  assert.equal(result.length, 2);
});

test('date normalization rejects impossible calendar dates', function () {
  assert.equal(dates.normalizeDateKey('31/02/2022'), '');
  assert.equal(dates.normalizeDateKey('2022-02-29'), '');
  assert.equal(dates.normalizeDateKey('2024-02-29'), '2024-02-29');
});

