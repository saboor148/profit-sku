// src/lib/profitEngine.js
// Pure calculation functions — the "brain" of ProfitSKU.
// Kept free of React/UI so it can later move server-side unchanged.

/**
 * @typedef {Object} SKU
 * @property {string} id
 * @property {string} sku
 * @property {string} name
 * @property {string} category
 * @property {number} unitsSold
 * @property {number} sellingPrice
 * @property {number} purchaseCost
 * @property {number} packaging
 * @property {number} shipping
 * @property {number} marketplaceFee
 * @property {number} paymentGatewayFee
 * @property {number} adsCost
 * @property {number} returnCost
 * @property {number} otherCost
 */

export const COST_FIELDS = [
  { key: 'purchaseCost', label: 'Purchase cost', hint: 'What you pay your supplier per unit' },
  { key: 'packaging', label: 'Packaging', hint: 'Box, bag, labels per unit' },
  { key: 'shipping', label: 'Shipping', hint: 'Delivery cost per unit' },
  { key: 'marketplaceFee', label: 'Marketplace fee', hint: 'Daraz / Amazon / platform commission' },
  { key: 'paymentGatewayFee', label: 'Payment gateway fee', hint: 'Card / wallet processing fee' },
  { key: 'adsCost', label: 'Ads cost', hint: 'Marketing spend allocated per unit' },
  { key: 'returnCost', label: 'Return loss', hint: 'Average loss from returns, per unit sold' },
  { key: 'otherCost', label: 'Other cost', hint: 'Warehouse, handling, anything else' },
]

export function emptySKU() {
  return {
    id: '',
    sku: '',
    name: '',
    category: 'General',
    unitsSold: 0,
    sellingPrice: 0,
    purchaseCost: 0,
    packaging: 0,
    shipping: 0,
    marketplaceFee: 0,
    paymentGatewayFee: 0,
    adsCost: 0,
    returnCost: 0,
    otherCost: 0,
  }
}

/** Total cost per single unit. */
export function unitCost(item) {
  return COST_FIELDS.reduce((sum, f) => sum + (Number(item[f.key]) || 0), 0)
}

/** Profit per single unit. */
export function unitProfit(item) {
  return (Number(item.sellingPrice) || 0) - unitCost(item)
}

/** Margin % per unit (0–100, can go negative). */
export function unitMargin(item) {
  const price = Number(item.sellingPrice) || 0
  if (price === 0) return 0
  return (unitProfit(item) / price) * 100
}

/** Revenue across all units sold of this SKU. */
export function totalRevenue(item) {
  return (Number(item.sellingPrice) || 0) * (Number(item.unitsSold) || 0)
}

/** Total cost across all units sold of this SKU. */
export function totalCost(item) {
  return unitCost(item) * (Number(item.unitsSold) || 0)
}

/** Total profit across all units sold of this SKU. */
export function totalProfit(item) {
  return totalRevenue(item) - totalCost(item)
}

/**
 * Profitability score 0–100.
 * Blends margin % (primary signal) with a mild penalty for very low absolute
 * profit per unit, so a 40% margin on a Rs 5 item doesn't outrank a thin
 * margin on a high-value item that's actually keeping the business alive.
 */
export function profitabilityScore(item) {
  const margin = unitMargin(item)
  // Map margin -50%..+60% onto a 0..100 score, clamped.
  const raw = ((margin + 50) / 110) * 100
  return Math.max(0, Math.min(100, Math.round(raw)))
}

export const SCORE_TIERS = [
  { id: 'excellent', label: 'Excellent', min: 80, max: 100, emoji: '🔥' },
  { id: 'good', label: 'Good', min: 60, max: 80, emoji: '🟢' },
  { id: 'warning', label: 'Warning', min: 40, max: 60, emoji: '🟡' },
  { id: 'loss', label: 'Loss risk', min: 0, max: 40, emoji: '🔴' },
]

export function scoreTier(score) {
  if (score >= 80) return SCORE_TIERS[0]
  if (score >= 60) return SCORE_TIERS[1]
  if (score >= 40) return SCORE_TIERS[2]
  return SCORE_TIERS[3]
}

/** Aggregate dashboard numbers across all SKUs. */
export function aggregate(items) {
  const revenue = items.reduce((s, i) => s + totalRevenue(i), 0)
  const cost = items.reduce((s, i) => s + totalCost(i), 0)
  const profit = revenue - cost
  const margin = revenue === 0 ? 0 : (profit / revenue) * 100
  const ranked = [...items].sort((a, b) => totalProfit(b) - totalProfit(a))
  const best = ranked[0] || null
  const worst = ranked[ranked.length - 1] || null
  return { revenue, cost, profit, margin, best, worst, count: items.length }
}

/** Simulate a flat % discount on selling price, return before/after profit. */
export function simulateDiscount(item, discountPct) {
  const before = totalProfit(item)
  const discounted = {
    ...item,
    sellingPrice: (Number(item.sellingPrice) || 0) * (1 - discountPct / 100),
  }
  const after = totalProfit(discounted)
  return { before, after, delta: after - before, newMargin: unitMargin(discounted) }
}

export function fmtMoney(value, currency = 'PKR') {
  const symbol = currency === 'USD' ? '$' : 'Rs '
  const n = Number(value) || 0
  const rounded = Math.round(n)
  return symbol + rounded.toLocaleString('en-US')
}

export function fmtPct(value) {
  const n = Number(value) || 0
  return `${n >= 0 ? '' : ''}${n.toFixed(1)}%`
}
