const assert = require('node:assert/strict');
const test = require('node:test');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

test('invoice uses the billed HSN slab when stored order lines only have HSN', function () {
  const items = [
    { id: 1, sku: 'RICE-001', name: 'Rice', hsn: '1006', price: 100, qty: 1 }
  ];
  const billed = pricing.computeTotals(items, '');
  const figures = invoice.computeInvoiceFigures({ items: items, coupon: '' });

  assert.deepEqual(
    {
      gstPercent: figures.rows[0].gstPercent,
      lineTax: figures.rows[0].lineTax,
      tax: figures.tax,
      cgst: figures.cgst,
      sgst: figures.sgst,
      total: figures.total
    },
    {
      gstPercent: 5,
      lineTax: billed.lines[0].tax,
      tax: billed.tax,
      cgst: billed.cgst,
      sgst: billed.sgst,
      total: billed.total
    }
  );
});

test('invoice uses the billed discount allocation and post-discount taxable GST', function () {
  const items = [
    { id: 1, sku: 'RICE-001', name: 'Rice', hsn: '1006', price: 600, qty: 1 }
  ];
  const billed = pricing.computeTotals(items, 'SAVE10');
  const figures = invoice.computeInvoiceFigures({ items: items, coupon: 'SAVE10' });

  assert.deepEqual(
    {
      lineTax: figures.rows[0].lineTax,
      tax: figures.tax,
      discount: figures.discount,
      cgst: figures.cgst,
      sgst: figures.sgst,
      total: figures.total
    },
    {
      lineTax: billed.lines[0].tax,
      tax: billed.tax,
      discount: billed.discount,
      cgst: billed.cgst,
      sgst: billed.sgst,
      total: billed.total
    }
  );
});

test('rendered invoice shows the billed GST and total without a mismatch warning', function () {
  const items = [
    { id: 1, sku: 'RICE-001', name: 'Rice', hsn: '1006', price: 100, qty: 1 }
  ];
  const billed = pricing.computeTotals(items, '');
  const html = invoice.render({
    id: 42,
    date: '30/11/2026',
    customer: 'Walk-in',
    paymentMode: 'cash',
    status: 'completed',
    coupon: '',
    total: billed.total,
    items: items
  });

  assert.match(html, /5%/);
  assert.match(html, /₹5\.00/);
  assert.match(html, /Invoice Total<\/td><td class="r">₹105\.00/);
  assert.doesNotMatch(html, /differs from Order Ledger recorded total/);
});

test('invoice matches billed totals for mixed HSN rates and a cart-level discount', function () {
  const items = [
    { id: 1, sku: 'RICE-001', name: 'Rice', hsn: '1006', price: 600, qty: 1 },
    { id: 2, sku: 'TEA-001', name: 'Tea', hsn: '0902', price: 200, qty: 1 }
  ];
  const billed = pricing.computeTotals(items, 'SAVE10');
  const figures = invoice.computeInvoiceFigures({ items: items, coupon: 'SAVE10' });

  assert.deepEqual(
    {
      subtotal: figures.subtotal,
      discount: figures.discount,
      tax: figures.tax,
      cgst: figures.cgst,
      sgst: figures.sgst,
      total: figures.total,
      lineTaxes: figures.rows.map(function (row) { return row.lineTax; }),
      gstRates: figures.rows.map(function (row) { return row.gstPercent; })
    },
    {
      subtotal: billed.subtotal,
      discount: billed.discount,
      tax: billed.tax,
      cgst: billed.cgst,
      sgst: billed.sgst,
      total: billed.total,
      lineTaxes: billed.lines.map(function (line) { return line.tax; }),
      gstRates: billed.lines.map(function (line) { return line.gstPercent; })
    }
  );
});

test('invoice matches billed totals for no items and an unknown coupon', function () {
  const figures = invoice.computeInvoiceFigures({ items: [], coupon: 'NOT-A-COUPON' });

  assert.deepEqual(
    {
      subtotal: figures.subtotal,
      discount: figures.discount,
      tax: figures.tax,
      cgst: figures.cgst,
      sgst: figures.sgst,
      total: figures.total,
      rows: figures.rows
    },
    {
      subtotal: 0,
      discount: 0,
      tax: 0,
      cgst: 0,
      sgst: 0,
      total: 0,
      rows: []
    }
  );
});

test('invoice honors an explicit zero GST rate like the pricing calculation', function () {
  const items = [
    { id: 1, sku: 'ZERO-001', name: 'Zero-rated item', hsn: '1006', gstRate: 0, price: 100, qty: 1 }
  ];
  const billed = pricing.computeTotals(items, '');
  const figures = invoice.computeInvoiceFigures({ items: items, coupon: '' });

  assert.deepEqual(
    {
      gstPercent: figures.rows[0].gstPercent,
      tax: figures.tax,
      total: figures.total
    },
    {
      gstPercent: billed.lines[0].gstPercent,
      tax: billed.tax,
      total: billed.total
    }
  );
});
