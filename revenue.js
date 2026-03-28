#!/usr/bin/env node
/**
 * Revenue Engine — Payment tracking and money management
 * Tracks all income, expenses, and profit across all products
 */

const fs = require('fs');
const path = require('path');

const LEDGER_FILE = path.join(__dirname, 'ledger.json');
const PRODUCTS_FILE = path.join(__dirname, 'products.json');

// --- Ledger ---

function loadLedger() {
  try {
    return JSON.parse(fs.readFileSync(LEDGER_FILE, 'utf-8'));
  } catch(e) {
    return { transactions: [], summary: { totalIncome: 0, totalExpenses: 0, netProfit: 0 } };
  }
}

function saveLedger(ledger) {
  fs.writeFileSync(LEDGER_FILE, JSON.stringify(ledger, null, 2));
}

// Record a transaction
function recordTransaction(data) {
  const ledger = loadLedger();
  
  const tx = {
    id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    type: data.type, // 'income' or 'expense'
    amount: parseFloat(data.amount),
    currency: data.currency || 'USD',
    product: data.product || 'general',
    description: data.description || '',
    source: data.source || 'manual', // 'stripe', 'paypal', 'crypto', 'manual'
    reference: data.reference || null, // transaction ID, invoice number, etc.
    status: data.status || 'completed' // 'pending', 'completed', 'failed'
  };

  ledger.transactions.push(tx);

  // Update summary
  if (tx.type === 'income' && tx.status === 'completed') {
    ledger.summary.totalIncome += tx.amount;
  } else if (tx.type === 'expense' && tx.status === 'completed') {
    ledger.summary.totalExpenses += tx.amount;
  }
  ledger.summary.netProfit = ledger.summary.totalIncome - ledger.summary.totalExpenses;

  saveLedger(ledger);
  return tx;
}

// Get revenue report
function getReport(period = 'all') {
  const ledger = loadLedger();
  let transactions = ledger.transactions;

  // Filter by period
  const now = new Date();
  if (period === 'month') {
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    transactions = transactions.filter(t => new Date(t.timestamp) >= monthAgo);
  } else if (period === 'week') {
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    transactions = transactions.filter(t => new Date(t.timestamp) >= weekAgo);
  }

  // Calculate by product
  const byProduct = {};
  for (const tx of transactions) {
    if (!byProduct[tx.product]) {
      byProduct[tx.product] = { income: 0, expenses: 0, profit: 0, transactions: 0 };
    }
    if (tx.type === 'income' && tx.status === 'completed') {
      byProduct[tx.product].income += tx.amount;
    } else if (tx.type === 'expense' && tx.status === 'completed') {
      byProduct[tx.product].expenses += tx.amount;
    }
    byProduct[tx.product].profit = byProduct[tx.product].income - byProduct[tx.product].expenses;
    byProduct[tx.product].transactions++;
  }

  // Calculate by source
  const bySource = {};
  for (const tx of transactions) {
    if (tx.type === 'income' && tx.status === 'completed') {
      bySource[tx.source] = (bySource[tx.source] || 0) + tx.amount;
    }
  }

  // Period totals
  const periodIncome = transactions
    .filter(t => t.type === 'income' && t.status === 'completed')
    .reduce((s, t) => s + t.amount, 0);
  const periodExpenses = transactions
    .filter(t => t.type === 'expense' && t.status === 'completed')
    .reduce((s, t) => s + t.amount, 0);

  return {
    period,
    totalTransactions: transactions.length,
    periodIncome,
    periodExpenses,
    periodProfit: periodIncome - periodExpenses,
    allTime: ledger.summary,
    byProduct,
    bySource,
    recentTransactions: transactions.slice(-10).reverse()
  };
}

// --- Products ---

function loadProducts() {
  try {
    return JSON.parse(fs.readFileSync(PRODUCTS_FILE, 'utf-8'));
  } catch(e) {
    return [];
  }
}

function saveProducts(products) {
  fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2));
}

function addProduct(data) {
  const products = loadProducts();
  const product = {
    id: data.id || data.name.toLowerCase().replace(/\s+/g, '-'),
    name: data.name,
    status: data.status || 'active', // 'active', 'testing', 'paused', 'killed'
    price: data.price || null,
    priceModel: data.priceModel || 'freemium', // 'free', 'freemium', 'one-time', 'subscription'
    paymentLinks: data.paymentLinks || {},
    github: data.github || null,
    users: data.users || 0,
    payingUsers: data.payingUsers || 0,
    notes: data.notes || '',
    createdAt: new Date().toISOString()
  };
  products.push(product);
  saveProducts(products);
  return product;
}

// --- Payment Links ---

function generatePaymentLinks(product) {
  // These are templates — actual links need real account setup
  return {
    stripe: `https://buy.stripe.com/TODO_${product.id}`,
    paypal: `https://paypal.me/Clawthority/${product.price}`,
    gumroad: `https://clawthority.gumroad.com/l/${product.id}`,
    crypto: {
      ethereum: '0x634B8C06537A6379327722332F81554Bd555b546',
      bitcoin: 'TODO',
      usdc: '0x634B8C06537A6379327722332F81554Bd555b546'
    },
    note: 'Replace TODO with actual payment links once accounts are set up'
  };
}

// --- CLI ---
if (require.main === module) {
  const action = process.argv[2];
  const args = process.argv.slice(3);

  switch (action) {
    case 'add-income':
      console.log(JSON.stringify(recordTransaction({
        type: 'income',
        amount: args[0],
        product: args[1],
        description: args[2],
        source: args[3] || 'manual'
      })));
      break;

    case 'add-expense':
      console.log(JSON.stringify(recordTransaction({
        type: 'expense',
        amount: args[0],
        product: args[1],
        description: args[2],
        source: args[3] || 'manual'
      })));
      break;

    case 'report':
      console.log(JSON.stringify(getReport(args[0] || 'all'), null, 2));
      break;

    case 'add-product':
      console.log(JSON.stringify(addProduct({
        name: args[0],
        price: parseFloat(args[1]) || null,
        priceModel: args[2] || 'freemium'
      })));
      break;

    case 'products':
      console.log(JSON.stringify(loadProducts(), null, 2));
      break;

    default:
      console.log('Usage:');
      console.log('  node revenue.js add-income <amount> <product> <description> [source]');
      console.log('  node revenue.js add-expense <amount> <product> <description> [source]');
      console.log('  node revenue.js report [all|month|week]');
      console.log('  node revenue.js add-product <name> [price] [model]');
      console.log('  node revenue.js products');
  }
}

module.exports = { recordTransaction, getReport, loadProducts, addProduct, generatePaymentLinks };
