// src/hooks/useSKUStore.js
import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'profitsku.skus.v1'
const CURRENCY_KEY = 'profitsku.currency.v1'

const SEED_DATA = [
  {
    id: 'seed-1', sku: 'SHIRT-BLACK-M', name: 'Black T-Shirt', category: 'Apparel',
    unitsSold: 240, sellingPrice: 2500, purchaseCost: 900, packaging: 50,
    shipping: 180, marketplaceFee: 250, paymentGatewayFee: 0, adsCost: 300,
    returnCost: 100, otherCost: 0,
  },
  {
    id: 'seed-2', sku: 'COSM-LIPSTK-RED', name: 'Matte Lipstick — Red', category: 'Cosmetics',
    unitsSold: 410, sellingPrice: 1200, purchaseCost: 320, packaging: 30,
    shipping: 90, marketplaceFee: 144, paymentGatewayFee: 24, adsCost: 380,
    returnCost: 60, otherCost: 0,
  },
  {
    id: 'seed-3', sku: 'ELEC-EARBUD-X1', name: 'Wireless Earbuds X1', category: 'Electronics',
    unitsSold: 96, sellingPrice: 4500, purchaseCost: 2900, packaging: 70,
    shipping: 220, marketplaceFee: 450, paymentGatewayFee: 90, adsCost: 600,
    returnCost: 350, otherCost: 0,
  },
]

function loadSKUs() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return SEED_DATA
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length ? parsed : SEED_DATA
  } catch {
    return SEED_DATA
  }
}

function loadCurrency() {
  try {
    return localStorage.getItem(CURRENCY_KEY) || 'PKR'
  } catch {
    return 'PKR'
  }
}

export function useSKUStore() {
  const [skus, setSkus] = useState(loadSKUs)
  const [currency, setCurrency] = useState(loadCurrency)
  const [hydrated, setHydrated] = useState(true)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(skus))
    } catch {
      // storage full or unavailable — fail silently, data stays in memory
    }
  }, [skus])

  useEffect(() => {
    try {
      localStorage.setItem(CURRENCY_KEY, currency)
    } catch {
      // ignore
    }
  }, [currency])

  const addSKU = useCallback((item) => {
    setSkus(prev => [...prev, { ...item, id: crypto.randomUUID() }])
  }, [])

  const updateSKU = useCallback((id, patch) => {
    setSkus(prev => prev.map(s => (s.id === id ? { ...s, ...patch } : s)))
  }, [])

  const deleteSKU = useCallback((id) => {
    setSkus(prev => prev.filter(s => s.id !== id))
  }, [])

  const clearAll = useCallback(() => {
    setSkus([])
  }, [])

  const loadSeedData = useCallback(() => {
    setSkus(SEED_DATA.map(s => ({ ...s, id: crypto.randomUUID() })))
  }, [])

  return { skus, addSKU, updateSKU, deleteSKU, clearAll, loadSeedData, currency, setCurrency, hydrated }
}
