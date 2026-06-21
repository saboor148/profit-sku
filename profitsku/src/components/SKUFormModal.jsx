// src/components/SKUFormModal.jsx
import { useState, useEffect, useRef } from 'react'
import { emptySKU, COST_FIELDS, unitCost, unitProfit, unitMargin, profitabilityScore, fmtMoney, fmtPct } from '../lib/profitEngine.js'
import ScoreStamp from './ScoreStamp.jsx'

export default function SKUFormModal({ initial, onClose, onSave, currency }) {
  const [form, setForm] = useState(initial ? { ...initial } : emptySKU())
  const [errors, setErrors] = useState({})
  const dialogRef = useRef(null)

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    dialogRef.current?.querySelector('input')?.focus()
  }, [])

  function setField(key, value) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  function setNumField(key, value) {
    const n = value === '' ? '' : Number(value)
    setForm(prev => ({ ...prev, [key]: n }))
  }

  function validate() {
    const e = {}
    if (!form.name.trim()) e.name = 'Product name is required'
    if (!form.sku.trim()) e.sku = 'SKU code is required'
    if (!form.sellingPrice || Number(form.sellingPrice) <= 0) e.sellingPrice = 'Selling price must be greater than 0'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    const clean = { ...form }
    COST_FIELDS.forEach(f => { clean[f.key] = Number(clean[f.key]) || 0 })
    clean.sellingPrice = Number(clean.sellingPrice) || 0
    clean.unitsSold = Number(clean.unitsSold) || 0
    onSave(clean)
  }

  const cost = unitCost(form)
  const profit = unitProfit(form)
  const margin = unitMargin(form)
  const score = profitabilityScore(form)

  return (
    <div
      className="fixed inset-0 bg-ink/60 backdrop-blur-sm z-40 flex items-end sm:items-center justify-center p-0 sm:p-6"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sku-form-title"
        className="bg-paper w-full sm:max-w-2xl sm:rounded-lg max-h-[92vh] overflow-y-auto shadow-2xl"
      >
        <form onSubmit={handleSubmit}>
          <div className="sticky top-0 bg-paper border-b border-paper-line px-6 py-4 flex items-center justify-between z-10">
            <h2 id="sku-form-title" className="font-serif text-xl text-ink">
              {initial ? 'Edit SKU' : 'Add new SKU'}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="text-slate-ink hover:text-ink text-xl leading-none w-8 h-8 flex items-center justify-center rounded-md hover:bg-ink/5"
            >
              ×
            </button>
          </div>

          <div className="px-6 py-5 flex flex-col gap-6">
            {/* Identity */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-slate-ink mb-1.5">
                  SKU code
                </label>
                <input
                  value={form.sku}
                  onChange={e => setField('sku', e.target.value)}
                  placeholder="SHIRT-BLACK-M"
                  className="w-full border border-ink/15 rounded-md px-3 py-2 text-sm bg-white focus-visible:outline-profit font-mono"
                />
                {errors.sku && <p className="text-xs text-loss-dark mt-1">{errors.sku}</p>}
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-slate-ink mb-1.5">
                  Product name
                </label>
                <input
                  value={form.name}
                  onChange={e => setField('name', e.target.value)}
                  placeholder="Black T-Shirt"
                  className="w-full border border-ink/15 rounded-md px-3 py-2 text-sm bg-white focus-visible:outline-profit"
                />
                {errors.name && <p className="text-xs text-loss-dark mt-1">{errors.name}</p>}
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-slate-ink mb-1.5">
                  Category
                </label>
                <input
                  value={form.category}
                  onChange={e => setField('category', e.target.value)}
                  placeholder="Apparel"
                  className="w-full border border-ink/15 rounded-md px-3 py-2 text-sm bg-white focus-visible:outline-profit"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider font-semibold text-slate-ink mb-1.5">
                  Units sold (period)
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.unitsSold}
                  onChange={e => setNumField('unitsSold', e.target.value)}
                  className="w-full border border-ink/15 rounded-md px-3 py-2 text-sm bg-white focus-visible:outline-profit tabular"
                />
              </div>
            </div>

            {/* Price */}
            <div>
              <label className="block text-xs uppercase tracking-wider font-semibold text-slate-ink mb-1.5">
                Selling price (per unit)
              </label>
              <input
                type="number"
                min="0"
                value={form.sellingPrice}
                onChange={e => setNumField('sellingPrice', e.target.value)}
                className="w-full border border-ink/15 rounded-md px-3 py-2 text-sm bg-white focus-visible:outline-profit tabular font-medium"
              />
              {errors.sellingPrice && <p className="text-xs text-loss-dark mt-1">{errors.sellingPrice}</p>}
            </div>

            {/* Costs */}
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-slate-ink mb-2">
                Costs (per unit)
              </p>
              <div className="grid sm:grid-cols-2 gap-3">
                {COST_FIELDS.map(f => (
                  <div key={f.key}>
                    <label className="block text-xs text-ink mb-1" title={f.hint}>
                      {f.label}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form[f.key]}
                      onChange={e => setNumField(f.key, e.target.value)}
                      className="w-full border border-ink/15 rounded-md px-3 py-2 text-sm bg-white focus-visible:outline-profit tabular"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Live preview */}
            <div className="bg-ink rounded-lg p-5 flex items-center justify-between gap-4 flex-wrap">
              <div className="flex gap-6 flex-wrap">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-paper/50 mb-1">Unit cost</p>
                  <p className="font-mono text-paper tabular">{fmtMoney(cost, currency)}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-paper/50 mb-1">Unit profit</p>
                  <p className={`font-mono tabular font-semibold ${profit >= 0 ? 'text-profit' : 'text-loss'}`}>
                    {fmtMoney(profit, currency)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-paper/50 mb-1">Margin</p>
                  <p className={`font-mono tabular font-semibold ${margin >= 0 ? 'text-profit' : 'text-loss'}`}>
                    {fmtPct(margin)}
                  </p>
                </div>
              </div>
              <ScoreStamp score={score} />
            </div>
          </div>

          <div className="sticky bottom-0 bg-paper border-t border-paper-line px-6 py-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-ink border border-ink/20 rounded-md hover:bg-ink/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-profit hover:bg-profit-dark rounded-md"
            >
              {initial ? 'Save changes' : 'Add SKU'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
