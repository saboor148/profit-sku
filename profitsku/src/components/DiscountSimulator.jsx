// src/components/DiscountSimulator.jsx
import { useState, useMemo } from 'react'
import { simulateDiscount, totalProfit, fmtMoney, fmtPct } from '../lib/profitEngine.js'

export default function DiscountSimulator({ items, currency }) {
  const [selectedId, setSelectedId] = useState(items[0]?.id || '')
  const [discount, setDiscount] = useState(10)

  const item = items.find(i => i.id === selectedId) || items[0]

  const result = useMemo(() => {
    if (!item) return null
    return simulateDiscount(item, discount)
  }, [item, discount])

  if (!item || !result) return null

  const verdict = (() => {
    if (result.after < 0) return { label: 'High risk — this discount pushes the SKU into a loss', tone: 'loss' }
    if (result.delta / Math.max(result.before, 1) < -0.4) return { label: 'Risky — profit drops sharply', tone: 'warn' }
    return { label: 'Manageable — margin holds up reasonably', tone: 'profit' }
  })()

  const toneClasses = {
    profit: 'bg-profit-dim text-profit-dark border-profit/30',
    warn: 'bg-warn-dim text-warn-dark border-warn/30',
    loss: 'bg-loss-dim text-loss-dark border-loss/30',
  }

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div>
        <h2 className="font-serif text-2xl text-ink mb-1">Discount simulator</h2>
        <p className="text-slate-ink text-sm">See what a price cut actually does to profit before you run it.</p>
      </div>

      <div className="bg-white border border-paper-line rounded-lg p-6 shadow-stamp flex flex-col gap-6">
        <div>
          <label className="block text-xs uppercase tracking-wider font-semibold text-slate-ink mb-1.5">
            Choose a product
          </label>
          <select
            value={selectedId}
            onChange={e => setSelectedId(e.target.value)}
            className="w-full border border-ink/15 rounded-md px-3 py-2 text-sm bg-white focus-visible:outline-profit"
          >
            {items.map(i => (
              <option key={i.id} value={i.id}>{i.name} ({i.sku})</option>
            ))}
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs uppercase tracking-wider font-semibold text-slate-ink">
              Discount
            </label>
            <span className="font-mono text-sm font-semibold text-ink">{discount}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="70"
            step="5"
            value={discount}
            onChange={e => setDiscount(Number(e.target.value))}
            className="w-full accent-profit"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-paper-dim rounded-md p-4">
            <p className="text-[11px] uppercase tracking-wider text-slate-ink font-semibold mb-1">Before</p>
            <p className="font-serif text-2xl text-ink tabular">{fmtMoney(result.before, currency)}</p>
            <p className="text-xs text-slate-ink mt-0.5">total profit</p>
          </div>
          <div className="bg-paper-dim rounded-md p-4">
            <p className="text-[11px] uppercase tracking-wider text-slate-ink font-semibold mb-1">After</p>
            <p className={`font-serif text-2xl tabular ${result.after >= 0 ? 'text-profit-dark' : 'text-loss-dark'}`}>
              {fmtMoney(result.after, currency)}
            </p>
            <p className="text-xs text-slate-ink mt-0.5">new margin: {fmtPct(result.newMargin)}</p>
          </div>
        </div>

        <div className={`rounded-md border px-4 py-3 text-sm font-medium ${toneClasses[verdict.tone]}`}>
          {verdict.label}
          <span className="block font-normal text-xs mt-1 opacity-80">
            Profit change: {result.delta >= 0 ? '+' : ''}{fmtMoney(result.delta, currency)} across {item.unitsSold} unit{item.unitsSold !== 1 ? 's' : ''} sold this period.
          </span>
        </div>
      </div>
    </div>
  )
}
