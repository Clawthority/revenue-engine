#!/usr/bin/env node
const chunks = [];
process.stdin.on('data', chunk => chunks.push(chunk));
process.stdin.on('end', () => {
  const r = JSON.parse(chunks.join(''));
  const lines = [];

  if (r.period !== undefined) {
    // Report output
    lines.push(`💰 **Revenue Report** (${r.period})`);
    lines.push('');
    lines.push(`**Period Totals:**`);
    lines.push(`  Income: $${r.periodIncome.toFixed(2)}`);
    lines.push(`  Expenses: $${r.periodExpenses.toFixed(2)}`);
    lines.push(`  Profit: $${r.periodProfit.toFixed(2)}`);
    lines.push('');

    lines.push(`**All Time:**`);
    lines.push(`  Income: $${r.allTime.totalIncome.toFixed(2)}`);
    lines.push(`  Expenses: $${r.allTime.totalExpenses.toFixed(2)}`);
    lines.push(`  Net Profit: $${r.allTime.netProfit.toFixed(2)}`);
    lines.push('');

    if (Object.keys(r.byProduct).length > 0) {
      lines.push(`**By Product:**`);
      for (const [product, data] of Object.entries(r.byProduct)) {
        lines.push(`  ${product}: $${data.income.toFixed(2)} in | $${data.expenses.toFixed(2)} out | $${data.profit.toFixed(2)} profit`);
      }
      lines.push('');
    }

    if (r.recentTransactions.length > 0) {
      lines.push(`**Recent Transactions:**`);
      for (const tx of r.recentTransactions) {
        const emoji = tx.type === 'income' ? '📈' : '📉';
        lines.push(`  ${emoji} $${tx.amount.toFixed(2)} — ${tx.description || tx.product} (${tx.source})`);
      }
    }
  } else if (r.id) {
    // Transaction output
    lines.push(`✅ Transaction recorded: ${r.id}`);
    lines.push(`  ${r.type}: $${r.amount} — ${r.description || r.product}`);
    lines.push(`  Source: ${r.source} | Status: ${r.status}`);
  } else if (Array.isArray(r)) {
    // Products list
    lines.push(`📦 **Products (${r.length}):**`);
    lines.push('');
    for (const p of r) {
      lines.push(`• **${p.name}** (${p.status})`);
      if (p.price) lines.push(`  Price: $${p.price} (${p.priceModel})`);
      lines.push(`  Users: ${p.users} | Paying: ${p.payingUsers}`);
    }
  }

  console.log(lines.join('\n'));
});
