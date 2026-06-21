// src/lib/csv.js
import { COST_FIELDS, unitCost, unitProfit, unitMargin, totalRevenue, totalCost, totalProfit, profitabilityScore } from './profitEngine.js'

export function exportSKUsToCSV(items, currency) {
  const headers = [
    'SKU', 'Product Name', 'Category', 'Units Sold', 'Selling Price',
    ...COST_FIELDS.map(f => f.label),
    'Unit Cost', 'Unit Profit', 'Margin %', 'Total Revenue', 'Total Cost', 'Total Profit', 'Score',
  ]

  const rows = items.map(item => [
    item.sku,
    item.name,
    item.category,
    item.unitsSold,
    item.sellingPrice,
    ...COST_FIELDS.map(f => item[f.key] ?? 0),
    unitCost(item).toFixed(2),
    unitProfit(item).toFixed(2),
    unitMargin(item).toFixed(1),
    totalRevenue(item).toFixed(2),
    totalCost(item).toFixed(2),
    totalProfit(item).toFixed(2),
    profitabilityScore(item),
  ])

  const escape = (val) => {
    const s = String(val ?? '')
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`
    }
    return s
  }

  const csv = [headers, ...rows].map(row => row.map(escape).join(',')).join('\n')

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `profitsku-export-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
