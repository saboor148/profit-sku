// src/components/EmptyState.jsx
export default function EmptyState({ onAdd, onLoadSample }) {
  return (
    <div className="flex flex-col items-center text-center py-24 px-6">
      <div className="w-14 h-14 rounded-full border-2 border-ink/15 flex items-center justify-center mb-6">
        <span className="font-serif text-2xl text-ink/40">₨</span>
      </div>
      <h2 className="font-serif text-2xl text-ink mb-2">No products tracked yet</h2>
      <p className="text-slate-ink max-w-md mb-8">
        Add your first SKU with its selling price and costs — ProfitSKU works out
        the real profit, margin, and risk automatically.
      </p>
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={onAdd}
          className="bg-profit hover:bg-profit-dark text-white font-semibold px-5 py-2.5 rounded-md transition-colors"
        >
          + Add your first SKU
        </button>
        <button
          onClick={onLoadSample}
          className="border border-ink/20 hover:bg-ink/5 text-ink font-medium px-5 py-2.5 rounded-md transition-colors"
        >
          Load sample data
        </button>
      </div>
    </div>
  )
}
