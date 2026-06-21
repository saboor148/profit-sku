// src/App.jsx
import { useState, useMemo } from 'react'
import { useSKUStore } from './hooks/useSKUStore.js'
import Dashboard from './components/Dashboard.jsx'
import ProductTable from './components/ProductTable.jsx'
import SKUFormModal from './components/SKUFormModal.jsx'
import DiscountSimulator from './components/DiscountSimulator.jsx'
import EmptyState from './components/EmptyState.jsx'
import { exportSKUsToCSV } from './lib/csv.js'

const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'products', label: 'Products' },
  { id: 'simulator', label: 'Discount simulator' },
]

export default function App() {
  const store = useSKUStore()
  const [tab, setTab] = useState('dashboard')
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const editingItem = useMemo(
    () => store.skus.find(s => s.id === editingId) || null,
    [store.skus, editingId]
  )

  function openNewForm() {
    setEditingId(null)
    setShowForm(true)
  }

  function openEditForm(id) {
    setEditingId(id)
    setShowForm(true)
  }

  function handleSave(data) {
    if (editingId) {
      store.updateSKU(editingId, data)
    } else {
      store.addSKU(data)
    }
    setShowForm(false)
    setEditingId(null)
  }

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-paper-line bg-ink text-paper sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-sm bg-profit flex items-center justify-center font-serif font-bold text-paper text-sm">
              P
            </div>
            <div>
              <h1 className="font-serif text-lg leading-none tracking-tight">ProfitSKU</h1>
              <p className="text-[11px] text-paper/50 leading-none mt-1 font-sans">
                Real profit, per product
              </p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`pb-1 text-sm transition-colors border-b-2 ${
                  tab === t.id
                    ? 'border-profit text-paper font-medium'
                    : 'border-transparent text-paper/60 hover:text-paper'
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <select
              value={store.currency}
              onChange={e => store.setCurrency(e.target.value)}
              aria-label="Currency"
              className="bg-white/5 border border-white/15 text-paper text-sm rounded-md px-2 py-1.5 focus-visible:outline-profit"
            >
              <option value="PKR" className="text-ink">PKR ₨</option>
              <option value="USD" className="text-ink">USD $</option>
            </select>
            <button
              onClick={openNewForm}
              className="bg-profit hover:bg-profit-dark text-white text-sm font-semibold px-4 py-1.5 rounded-md transition-colors whitespace-nowrap"
            >
              + Add SKU
            </button>
          </div>
        </div>

        {/* mobile tabs */}
        <div className="md:hidden flex border-t border-white/10 overflow-x-auto">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 px-3 py-2.5 text-sm font-medium whitespace-nowrap ${
                tab === t.id ? 'text-profit border-b-2 border-profit' : 'text-paper/60'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
        {store.skus.length === 0 ? (
          <EmptyState onAdd={openNewForm} onLoadSample={store.loadSeedData} />
        ) : (
          <>
            {tab === 'dashboard' && (
              <Dashboard items={store.skus} currency={store.currency} onEdit={openEditForm} />
            )}
            {tab === 'products' && (
              <ProductTable
                items={store.skus}
                currency={store.currency}
                onEdit={openEditForm}
                onDelete={store.deleteSKU}
                onExport={() => exportSKUsToCSV(store.skus, store.currency)}
              />
            )}
            {tab === 'simulator' && (
              <DiscountSimulator items={store.skus} currency={store.currency} />
            )}
          </>
        )}
      </main>

      {showForm && (
        <SKUFormModal
          initial={editingItem}
          onClose={() => { setShowForm(false); setEditingId(null) }}
          onSave={handleSave}
          currency={store.currency}
        />
      )}

      <footer className="border-t border-paper-line mt-16 py-6">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-ink">
          <span>ProfitSKU — data is stored locally in this browser.</span>
          <span className="font-mono">{store.skus.length} SKU{store.skus.length !== 1 ? 's' : ''} tracked</span>
        </div>
      </footer>
    </div>
  )
}
