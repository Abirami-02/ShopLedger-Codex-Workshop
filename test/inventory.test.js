var test = require('node:test');
var assert = require('node:assert/strict');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

test('stock check allows the last sellable unit and rejects more', function () {
  var products = [{ id: 1, name: 'Widget', stock: 1, reserved: 0 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
  assert.equal(inventory.check(products, [{ id: 1, qty: 2 }]).ok, false);
});

test('inventory rejects quantities above stock and rejects zero quantities', function () {
  var products = [{ id: 1, name: 'Widget', stock: 1, reserved: 0 }];

  assert.equal(inventory.check(products, [{ id: 1, qty: 2 }]).ok, false);
  assert.equal(inventory.check(products, [{ id: 1, qty: 0 }]).ok, false);
});

test('reserved units reduce stock and the remaining unit can be bought', function () {
  var products = [{ id: 1, name: 'Widget', stock: 4, reserved: 3 }];

  assert.deepEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
});

test('cancelling a pending order restores stock and leaves reserved unchanged', function () {
  var product = { id: 7, sku: 'W-7', name: 'Widget', hsn: '1234', price: 20, stock: 5, reserved: 2 };
  var items = [{ id: 7, sku: 'W-7', name: 'Widget', hsn: '1234', price: 20, qty: 2 }];
  var db = {
    products: [product],
    orders: [{ id: 42, status: 'pending', items: items, paymentMode: 'cash', total: 40 }]
  };
  var before = { stock: product.stock, reserved: product.reserved };

  inventory.reserve(db.products, items);
  var afterReserve = { stock: product.stock, reserved: product.reserved };

  assert.deepEqual(orders.cancel(db, 42, 'test cancellation').ok, true);
  var afterCancel = { stock: product.stock, reserved: product.reserved };

  assert.deepEqual({ before: before, afterReserve: afterReserve, afterCancel: afterCancel }, {
    before: { stock: 5, reserved: 2 },
    afterReserve: { stock: 3, reserved: 2 },
    afterCancel: { stock: 5, reserved: 2 }
  });
});

test('exact sellable quantity is allowed and cancellation restores it only once', function () {
  var product = { id: 9, sku: 'W-9', name: 'Widget', hsn: '1234', price: 20, stock: 1, reserved: 0 };
  var items = [{ id: 9, sku: 'W-9', name: 'Widget', hsn: '1234', price: 20, qty: 1 }];
  var db = {
    products: [product],
    orders: [{ id: 43, status: 'pending', items: items, paymentMode: 'cash', total: 20 }]
  };
  var allowsExactQuantity = inventory.check(db.products, items).ok;
  var rejectsExcessQuantity = !inventory.check(db.products, [{ id: 9, qty: 2 }]).ok;

  inventory.reserve(db.products, items);
  var afterReserve = { stock: product.stock, reserved: product.reserved };
  var cancelResult = orders.cancel(db, 43, 'test cancellation');
  var afterCancel = { stock: product.stock, reserved: product.reserved };
  var repeatedCancelResult = orders.cancel(db, 43, 'repeat cancellation');
  var afterRepeatedCancel = { stock: product.stock, reserved: product.reserved };

  assert.deepEqual({
    allowsExactQuantity: allowsExactQuantity,
    rejectsExcessQuantity: rejectsExcessQuantity,
    afterReserve: afterReserve,
    cancelOk: cancelResult.ok,
    afterCancel: afterCancel,
    repeatedCancelOk: repeatedCancelResult.ok,
    afterRepeatedCancel: afterRepeatedCancel
  }, {
    allowsExactQuantity: true,
    rejectsExcessQuantity: true,
    afterReserve: { stock: 0, reserved: 0 },
    cancelOk: true,
    afterCancel: { stock: 1, reserved: 0 },
    repeatedCancelOk: false,
    afterRepeatedCancel: { stock: 1, reserved: 0 }
  });
});

test('inventory rejects zero, negative, fractional, nonnumeric, and unsafe quantities', function () {
  var products = [{ id: 1, name: 'Widget', stock: 4, reserved: 1 }];
  [0, -1, 1.5, NaN, Infinity, 'nope', Number.MAX_SAFE_INTEGER + 1].forEach(function (qty) {
    assert.equal(inventory.check(products, [{ id: 1, qty: qty }]).ok, false,
      'expected quantity ' + String(qty) + ' to be rejected');
  });
});

test('inventory counts repeated product lines together against sellable stock', function () {
  var products = [{ id: 1, name: 'Widget', stock: 5, reserved: 2 }];
  assert.equal(inventory.check(products, [
    { id: 1, qty: 2 },
    { id: 1, qty: 2 }
  ]).ok, false);
});
