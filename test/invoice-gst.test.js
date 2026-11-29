const test = require('node:test');
const assert = require('node:assert/strict');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');
const reports = require('../lib/reports');

function makeOrder(overrides) {
  return Object.assign({
    id: 9001,
    date: '29/11/2026',
    customer: 'In-memory customer',
    paymentMode: 'cash',
    status: 'completed',
    coupon: '',
    items: [{
      id: 1,
      sku: 'DRY-TEST',
      name: 'Test Ghee',
      hsn: '0405',
      price: 100,
      qty: 1
    }]
  }, overrides);
}

test('pricing uses the HSN slab for the order ledger', () => {
  const totals = pricing.computeTotals(makeOrder().items, '');

  assert.equal(totals.subtotal, 100);
  assert.equal(totals.discount, 0);
  assert.equal(totals.tax, 12);
  assert.equal(totals.total, 112);
  assert.equal(totals.lines[0].gstPercent, 12);
});

test('invoice uses the HSN slab when gstRate is absent', () => {
  const figures = invoice.computeInvoiceFigures(makeOrder());

  assert.equal(figures.subtotal, 100);
  assert.equal(figures.tax, 12);
  assert.equal(figures.total, 112);
  assert.equal(figures.rows[0].gstPercent, 12);
});

test('invoice and ledger totals match for an HSN-rated item', () => {
  const order = makeOrder();
  const ledger = pricing.computeTotals(order.items, order.coupon);
  const printedInvoice = invoice.computeInvoiceFigures(order);

  order.subtotal = ledger.subtotal;
  order.discount = ledger.discount;
  order.tax = ledger.tax;
  order.total = ledger.total;

  assert.equal(printedInvoice.tax - order.tax, 0);
  assert.equal(printedInvoice.total - order.total, 0);
});

test('GST reconciliation matches the HSN-rated invoice', () => {
  const order = makeOrder();
  const ledger = pricing.computeTotals(order.items, order.coupon);
  order.subtotal = ledger.subtotal;
  order.discount = ledger.discount;
  order.tax = ledger.tax;
  order.total = ledger.total;

  const reconciliation = reports.getGstReconciliation({ orders: [order] });

  assert.equal(reconciliation.totalChecked, 1);
  assert.equal(reconciliation.mismatchCount, 0);
  assert.equal(reconciliation.totalDelta, 0);
  assert.equal(reconciliation.rows[0].matched, true);
  assert.equal(reconciliation.rows[0].invoiceTax, 12);
  assert.equal(reconciliation.rows[0].ledgerTax, 12);
});

test('coupon discount bases match between ledger and invoice', () => {
  const order = makeOrder({
    coupon: 'SAVE10',
    items: [{
      id: 1,
      sku: 'DRY-TEST',
      name: 'Test Ghee',
      hsn: '0405',
      price: 500,
      qty: 1
    }]
  });
  const ledger = pricing.computeTotals(order.items, order.coupon);
  const printedInvoice = invoice.computeInvoiceFigures(order);

  assert.equal(ledger.discount, 50);
  assert.equal(ledger.tax, 54);
  assert.equal(ledger.total, 504);
  assert.equal(printedInvoice.discount, 50);
  assert.equal(printedInvoice.tax, 54);
  assert.equal(printedInvoice.total, 504);
});

test('invoice uses the ledger HSN GST and billed total', () => {
  const order = makeOrder();
  const ledger = pricing.computeTotals(order.items, order.coupon);
  const printedInvoice = invoice.computeInvoiceFigures(order);

  assert.equal(printedInvoice.tax, ledger.tax);
  assert.equal(printedInvoice.total, ledger.total);
  assert.equal(printedInvoice.rows[0].gstPercent, ledger.lines[0].gstPercent);
});
