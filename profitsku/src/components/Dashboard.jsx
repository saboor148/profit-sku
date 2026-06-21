// src/components/Dashboard.jsx
import { useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell,
} from 'recharts'
import { aggregate, fmtMoney, fmtPct, totalProfit, unitMargin, profitabilityScore } from '../lib/profitEngine.js'
import ScoreStamp from './ScoreStamp.jsx'

function KPICard({ label, value, sub, tone = 'default' }) {
  const toneClasses = {
    default: 'text-ink',
    profit: 'text-profit-dark',
    loss: 'text-loss-dark',
  }
  return (
    <div className="bg-white border border-paper-line rounded-lg p-5 shadow-stamp">
      <p className="text-xs uppercase tracking-wider text-slate-ink font-semibold mb-2">{label}</p>
      <p className={`font-serif text-3xl tabular ${toneClasses[tone]}`}>{value}</p>
      {sub && <p className="text-xs text-slate-ink mt-1">{sub}</p>}
    </div>
  )
}

export default function Dashboard({ items, currency, onEdit }) {
  const agg = useMemo(() => aggregate(items), [items])

  const chartData = useMemo(() => {
    return [...items]
      .map(item => ({
        name: item.name.length > 14 ? item.name.slice(0, 13) + '…' : item.name,
        fullName: item.name,
        profit: Math.round(totalProfit(item)),
        score: profitabilityScore(item),
      }))
      .sort((a, b) => b.profit - a.profit)
      .slice(0, 8)
  }, [items])

  const barColor = (score) => {
    if (score >= 80) return '#1A7A5E'
    if (score >= 60) return '#2D8659'
    if (score >= 40) return '#A8730A'
    return '#B91C1C'
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-serif text-2xl text-ink mb-1">Executive dashboard</h2>
        <p className="text-slate-ink text-sm">Across {agg.count} tracked SKU{agg.count !== 1 ? 's' : ''}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Total sales" value={fmtMoney(agg.revenue, currency)} />
        <KPICard
          label="Net profit"
          value={fmtMoney(agg.profit, currency)}
          tone={agg.profit >= 0 ? 'profit' : 'loss'}
        />
        <KPICard
          label="Profit margin"
          value={fmtPct(agg.margin)}
          tone={agg.margin >= 0 ? 'profit' : 'loss'}
        />
        <KPICard label="Total cost" value={fmtMoney(agg.cost, currency)} />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {agg.best && (
          <div className="bg-white border border-paper-line rounded-lg p-5 shadow-stamp flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-ink font-semibold mb-1">Best SKU</p>
              <p className="font-serif text-lg text-ink">{agg.best.name}</p>
              <p className="text-sm text-profit-dark font-medium tabular">
                {fmtMoney(totalProfit(agg.best), currency)} profit · {fmtPct(unitMargin(agg.best))} margin
              </p>
              <button
                onClick={() => onEdit(agg.best.id)}
                className="text-xs text-slate-ink underline underline-offset-2 hover:text-ink mt-2"
              >
                View details
              </button>
            </div>
            <ScoreStamp score={profitabilityScore(agg.best)} />
          </div>
        )}
        {agg.worst && (
          <div className="bg-white border border-paper-line rounded-lg p-5 shadow-stamp flex items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-ink font-semibold mb-1">Worst SKU</p>
              <p className="font-serif text-lg text-ink">{agg.worst.name}</p>
              <p className={`text-sm font-medium tabular ${totalProfit(agg.worst) >= 0 ? 'text-profit-dark' : 'text-loss-dark'}`}>
                {fmtMoney(totalProfit(agg.worst), currency)} profit · {fmtPct(unitMargin(agg.worst))} margin
              </p>
              <button
                onClick={() => onEdit(agg.worst.id)}
                className="text-xs text-slate-ink underline underline-offset-2 hover:text-ink mt-2"
              >
                View details
              </button>
            </div>
            <ScoreStamp score={profitabilityScore(agg.worst)} />
          </div>
        )}
      </div>

      <div className="bg-white border border-paper-line rounded-lg p-5 shadow-stamp">
        <p className="text-xs uppercase tracking-wider text-slate-ink font-semibold mb-4">
          Profit by product (top {chartData.length})
        </p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2DCC9" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: '#5A6275' }}
                axisLine={{ stroke: '#E2DCC9' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#5A6275' }}
                axisLine={false}
                tickLine={false}
                width={48}
              />
              <Tooltip
                cursor={{ fill: 'rgba(15,23,41,0.04)' }}
                contentStyle={{
                  background: '#0F1729',
                  border: 'none',
                  borderRadius: 6,
                  fontSize: 12,
                }}
                labelStyle={{ color: '#FAF8F3', fontWeight: 600 }}
                itemStyle={{ color: '#FAF8F3' }}
                formatter={(value, _name, props) => [fmtMoney(value, currency), props.payload.fullName]}
                labelFormatter={() => ''}
              />
              <Bar dataKey="profit" radius={[3, 3, 0, 0]}>
                {chartData.map((d, i) => (
                  <Cell key={i} fill={barColor(d.score)} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
