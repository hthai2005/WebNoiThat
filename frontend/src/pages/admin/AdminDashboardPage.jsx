import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import { apiError, formatPrice } from '../../utils/format'
import { Bone } from '../../components/ui/Skeleton'

export default function AdminDashboardPage() {
  const [days, setDays] = useState(14)
  const [report, setReport] = useState(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [restockingId, setRestockingId] = useState(null)

  const loadReport = useCallback(() => {
    setStatus('loading')
    setError('')
    api
      .get('/api/v1/reports/dashboard', { params: { days } })
      .then((res) => {
        setReport(res.data)
        setStatus('ready')
      })
      .catch((err) => {
        setError(apiError(err, 'Không tải được báo cáo thống kê.'))
        setStatus('error')
      })
  }, [days])

  useEffect(() => {
    loadReport()
  }, [loadReport])

  async function quickRestock(product, addQty) {
    setRestockingId(product.id)
    try {
      await api.patch(`/api/v1/products/${product.id}`, {
        stock_quantity: product.stock_quantity + addQty,
      })
      loadReport()
    } catch (err) {
      setError(apiError(err, 'Không cập nhật được tồn kho.'))
    } finally {
      setRestockingId(null)
    }
  }

  const kpis = report?.kpis
  const revenueSeries = report?.revenue_by_day || []
  const maxDayRevenue = Math.max(1, ...revenueSeries.map((d) => d.revenue))

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.24em] text-wood uppercase">Tổng quan</p>
          <h1 className="mt-2 font-serif text-4xl sm:text-5xl">Tổng quan & Báo cáo</h1>
        </div>

        <div className="flex items-center gap-2">
          {[7, 14, 30].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className={`border px-3.5 py-1.5 text-[11px] tracking-[0.16em] uppercase transition ${
                days === d ? 'border-ink bg-ink text-ivory' : 'border-line hover:border-ink'
              }`}
            >
              {d} ngày
            </button>
          ))}
        </div>
      </div>

      {error && <p className="border border-wood/40 bg-cream px-4 py-3 text-sm text-wood">{error}</p>}

      {status === 'loading' && !report ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Bone key={i} className="h-32" />
          ))}
        </div>
      ) : (
        kpis && (
          <>
            {/* KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <KpiCard
                label="Tổng doanh thu hợp lệ"
                value={formatPrice(kpis.total_revenue)}
                sub={`${kpis.total_orders} đơn hàng • ${kpis.total_customers} khách hàng`}
              />
              <KpiCard
                label="Đơn hàng chờ xử lý"
                value={kpis.pending_orders}
                sub="Cần xác nhận & giao hàng"
                to="/admin/orders"
              />
              <KpiCard
                label="Tư vấn chờ phản hồi"
                value={kpis.pending_consultations}
                sub="Yêu cầu tư vấn không gian"
                to="/admin/consultations"
              />
              <KpiCard
                label="Cảnh báo tồn kho"
                value={`${kpis.low_stock_count} SP`}
                sub={`Hết hàng: ${kpis.out_of_stock_count} • Tổng kho: ${formatPrice(kpis.total_inventory_value)}`}
                accent={kpis.low_stock_count > 0}
              />
            </div>

            {/* Charts Grid */}
            <div className="grid gap-8 lg:grid-cols-12">
              {/* Revenue Bar Chart */}
              <div className="border border-line bg-cream p-6 lg:col-span-8">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] tracking-[0.2em] text-muted uppercase">Xu hướng doanh thu</p>
                    <h2 className="mt-1 font-serif text-2xl">Doanh thu {days} ngày gần nhất</h2>
                  </div>
                </div>

                <div className="mt-8 flex h-56 items-end gap-1.5 border-b border-line pb-2 sm:gap-2.5">
                  {revenueSeries.map((day) => {
                    const heightPct = day.revenue > 0 ? Math.max(8, Math.round((day.revenue / maxDayRevenue) * 100)) : 2
                    return (
                      <div key={day.date} className="group relative flex h-full flex-1 flex-col items-center justify-end">
                        <div className="pointer-events-none absolute -top-9 z-10 hidden whitespace-nowrap bg-ink px-2 py-1 text-[10px] text-ivory group-hover:block">
                          {day.date}: {formatPrice(day.revenue)} ({day.orders} đơn)
                        </div>
                        <div
                          className={`w-full transition-all ${day.revenue > 0 ? 'bg-wood group-hover:bg-ink' : 'bg-line'}`}
                          style={{ height: `${heightPct}%` }}
                        />
                      </div>
                    )
                  })}
                </div>
                <div className="mt-2 flex justify-between text-[10px] text-muted">
                  <span>{revenueSeries[0]?.date}</span>
                  <span>{revenueSeries[Math.floor(revenueSeries.length / 2)]?.date}</span>
                  <span>{revenueSeries[revenueSeries.length - 1]?.date}</span>
                </div>
              </div>

              {/* Category & Room Breakdown */}
              <div className="space-y-6 border border-line bg-cream p-6 lg:col-span-4">
                <div>
                  <p className="text-[11px] tracking-[0.2em] text-muted uppercase">Phân bổ danh mục</p>
                  <h2 className="mt-1 font-serif text-2xl">Theo danh mục</h2>
                  {report.revenue_by_category.length === 0 ? (
                    <p className="mt-3 text-sm text-muted">Chưa có dữ liệu đơn đã thanh toán.</p>
                  ) : (
                    <ul className="mt-4 space-y-3 text-sm">
                      {report.revenue_by_category.map((c) => (
                        <li key={c.name} className="flex items-center justify-between gap-2">
                          <span className="truncate">{c.name}</span>
                          <span className="shrink-0 font-medium">{formatPrice(c.revenue)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="border-t border-line pt-5">
                  <p className="text-[11px] tracking-[0.2em] text-muted uppercase">Phân bổ không gian</p>
                  <h3 className="mt-1 font-serif text-xl">Theo không gian</h3>
                  {report.revenue_by_room.length === 0 ? (
                    <p className="mt-3 text-sm text-muted">Chưa có dữ liệu.</p>
                  ) : (
                    <ul className="mt-3 space-y-2.5 text-sm">
                      {report.revenue_by_room.map((r) => (
                        <li key={r.name} className="flex items-center justify-between gap-2">
                          <span className="truncate">{r.name}</span>
                          <span className="shrink-0 font-medium">{formatPrice(r.revenue)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>

            {/* Low Stock Alert Table */}
            <div className="border border-line bg-cream p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] tracking-[0.2em] text-wood uppercase">Cảnh báo tồn kho</p>
                  <h2 className="mt-1 font-serif text-2xl">Sản phẩm sắp hết / hết hàng (≤ 5)</h2>
                </div>
                <Link
                  to="/admin/products"
                  className="text-[11px] tracking-[0.18em] text-wood uppercase underline underline-offset-4"
                >
                  Quản lý sản phẩm
                </Link>
              </div>

              {report.low_stock_products.length === 0 ? (
                <p className="mt-5 text-sm text-muted">Tất cả sản phẩm đều còn tồn kho an toàn (&gt; 5).</p>
              ) : (
                <div className="mt-5 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-line text-[11px] tracking-[0.16em] text-muted uppercase">
                      <tr>
                        <th className="py-3 pr-4">Sản phẩm</th>
                        <th className="py-3 pr-4">SKU</th>
                        <th className="py-3 pr-4">Phòng / Danh mục</th>
                        <th className="py-3 pr-4">Tồn kho</th>
                        <th className="py-3 text-right">Nhập nhanh</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {report.low_stock_products.map((p) => (
                        <tr key={p.id}>
                          <td className="py-3 pr-4 font-medium">{p.name}</td>
                          <td className="py-3 pr-4 text-muted">{p.sku || '—'}</td>
                          <td className="py-3 pr-4 text-muted">
                            {[p.room_name, p.category_name].filter(Boolean).join(' • ') || '—'}
                          </td>
                          <td className="py-3 pr-4">
                            <span
                              className={`inline-block px-2 py-0.5 text-xs ${
                                p.stock_quantity === 0
                                  ? 'bg-ink text-ivory'
                                  : 'border border-wood text-wood'
                              }`}
                            >
                              {p.stock_quantity === 0 ? 'Hết hàng (0)' : `Còn ${p.stock_quantity}`}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            <div className="inline-flex gap-2">
                              <button
                                type="button"
                                disabled={restockingId === p.id}
                                onClick={() => quickRestock(p, 5)}
                                className="border border-line px-2.5 py-1 text-xs transition hover:border-ink"
                              >
                                +5
                              </button>
                              <button
                                type="button"
                                disabled={restockingId === p.id}
                                onClick={() => quickRestock(p, 10)}
                                className="border border-ink bg-ink px-2.5 py-1 text-xs text-ivory transition hover:bg-wood"
                              >
                                +10
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )
      )}
    </div>
  )
}

function KpiCard({ label, value, sub, to, accent = false }) {
  const inner = (
    <div className={`border p-6 transition ${accent ? 'border-wood/50 bg-cream' : 'border-line bg-cream'} ${to ? 'hover:border-ink' : ''}`}>
      <p className="text-[11px] tracking-[0.18em] text-muted uppercase">{label}</p>
      <p className="mt-3 font-serif text-3xl sm:text-4xl">{value}</p>
      {sub && <p className="mt-2 text-xs text-muted">{sub}</p>}
    </div>
  )
  return to ? <Link to={to}>{inner}</Link> : inner
}

