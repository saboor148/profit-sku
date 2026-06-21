// src/components/ProductTable.jsx
import { useMemo, useState } from 'react'
import { unitCost, unitProfit, unitMargin, totalProfit, profitabilityScore, fmtMoney, fmtPct } from '../lib/profitEngine.js'
import ScoreStamp from './ScoreStamp.jsx'

const SORTS = {
  profit: (a, b) => totalProfit(b) - totalProfit(a),
  margin: (a, b) => unitMargin(b) - unitMargin(a),
  name: (a, b) => a.name.localeCompare(b.name),
}

export default function ProductTable({ items, currency, onEdit, onDelete, onExport }) {
  const [sortKey, setSortKey] = useState('profit')
  const [query, setQuery] = useState('')

  const sorted = useMemo(() => {
    const filtered = query.trim()
      ? items.filter(i =>
          i.name.toLowerCase().includes(query.toLowerCase()) ||
          i.sku.toLowerCase().includes(query.toLowerCase())
        )
      : items
    return [...filtered].sort(SORTS[sortKey])
  }, [items, sortKey, query])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-ink mb-1">Products</h2>
          <p className="text-slate-ink text-sm">{items.length} SKU{items.length !== 1 ? 's' : ''} total</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search SKU or name…"
            className="border border-ink/15 rounded-md px-3 py-2 text-sm w-48 focus-visible:outline-profit bg-white"
          />
          <select
            value={sortKey}
            onChange={e => setSortKey(e.target.value)}
            className="border border-ink/15 rounded-md px-3 py-2 text-sm bg-white focus-visible:outline-profit"
          >
            <option value="profit">Sort: Profit</option>
            <option value="margin">Sort: Margin</option>
            <option value="name">Sort: Name</option>
          </select>
          <button
            onClick={onExport}
            className="border border-ink/20 hover:bg-ink/5 text-sm font-medium px-3 py-2 rounded-md whitespace-nowrap"
          >
            Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white border border-paper-line rounded-lg shadow-stamp overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-paper-line bg-paper-dim text-left">
                <th className="px-4 py-3 font-semibold text-slate-ink text-xs uppercase tracking-wider">Product</th>
                <th className="px-4 py-3 font-semibold text-slate-ink text-xs uppercase tracking-wider">Units</th>
                <th className="px-4 py-3 font-semibold text-slate-ink text-xs uppercase tracking-wider text-right">Price</th>
                <th className="px-4 py-3 font-semibold text-slate-ink text-xs uppercase tracking-wider text-right">Unit cost</th>
                <th className="px-4 py-3 font-semibold text-slate-ink text-xs uppercase tracking-wider text-right">Unit profit</th>
                <th className="px-4 py-3 font-semibold text-slate-ink text-xs uppercase tracking-wider text-right">Margin</th>
                <th className="px-4 py-3 font-semibold text-slate-ink text-xs uppercase tracking-wider text-right">Total profit</th>
                <th className="px-4 py-3 font-semibold text-slate-ink text-xs uppercase tracking-wider text-center">Score</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {sorted.map(item => {
                const margin = unitMargin(item)
                const profit = unitProfit(item)
                return (
                  <tr key={item.id} className="border-b border-paper-line last:border-0 hover:bg-paper-dim/60 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink">{item.name}</p>
                      <p className="text-xs text-slate-ink font-mono">{item.sku} · {item.category}</p>
                    </td>
                    <td className="px-4 py-3 tabular text-ink">{item.unitsSold}</td>
                    <td className="px-4 py-3 tabular text-right text-ink">{fmtMoney(item.sellingPrice, currency)}</td>
                    <td className="px-4 py-3 tabular text-right text-slate-ink">{fmtMoney(unitCost(item), currency)}</td>
                    <td className={`px-4 py-3 tabular text-right font-medium ${profit >= 0 ? 'text-profit-dark' : 'text-loss-dark'}`}>
                      {fmtMoney(profit, currency)}
                    </td>
                    <td className={`px-4 py-3 tabular text-right font-medium ${margin >= 0 ? 'text-profit-dark' : 'text-loss-dark'}`}>
                      {fmtPct(margin)}
                    </td>
                    <td className={`px-4 py-3 tabular text-right font-semibold ${totalProfit(item) >= 0 ? 'text-profit-dark' : 'text-loss-dark'}`}>
                      {fmtMoney(totalProfit(item), currency)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-center">
                        <ScoreStamp score={profitabilityScore(item)} size="sm" />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3 whitespace-nowrap">
                        <button
                          onClick={() => onEdit(item.id)}
                          className="text-xs text-ink underline underline-offset-2 hover:text-profit-dark"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => { if (confirm(`Delete ${item.name}?`)) onDelete(item.id) }}
                          className="text-xs text-loss-dark underline underline-offset-2 hover:text-loss-dark/70"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {sorted.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-slate-ink">
                    No products match "{query}".
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
