import { useMemo } from 'react'

import * as api from '../api.js'
import { formatKRW, formatKoreanDateTime } from '../utils/format.js'
import { ADMIN_STOCK_MENU_IDS } from '../data/menu.js'

function stockStatus(qty) {
  if (qty <= 0) return { label: '품절', tone: 'danger' }
  if (qty < 5) return { label: '주의', tone: 'warn' }
  return { label: '정상', tone: 'ok' }
}

export function AdminPage({ menu, inventory, setInventory, orders, setOrders, onToast, refetchAdmin }) {
  const dashboard = useMemo(() => {
    const total = orders.length
    const received = orders.filter((o) => o.status === 'received').length
    const making = orders.filter((o) => o.status === 'making').length
    const done = orders.filter((o) => o.status === 'done').length
    return { total, received, making, done }
  }, [orders])

  const stockMenus = useMemo(
    () => menu.filter((m) => ADMIN_STOCK_MENU_IDS.includes(m.id)),
    [menu],
  )

  async function changeStock(menuId, delta) {
    try {
      await api.patchMenuStock(menuId, { delta })
      refetchAdmin?.()
    } catch (e) {
      onToast?.({ type: 'error', message: e?.data?.error || e?.message || '재고 변경에 실패했습니다.' })
    }
  }

  async function startMaking(orderId) {
    try {
      await api.patchOrderStatus(orderId, 'MAKING')
      onToast?.({ type: 'info', message: '제조를 시작했습니다.' })
      refetchAdmin?.()
    } catch (e) {
      onToast?.({ type: 'error', message: e?.data?.error || e?.message || '상태 변경에 실패했습니다.' })
    }
  }

  async function finish(orderId) {
    try {
      await api.patchOrderStatus(orderId, 'DONE')
      onToast?.({ type: 'success', message: '제조 완료 처리했습니다.' })
      refetchAdmin?.()
    } catch (e) {
      onToast?.({ type: 'error', message: e?.data?.error || e?.message || '상태 변경에 실패했습니다.' })
    }
  }

  return (
    <div className="admin">
      <section className="panel" aria-label="관리자 대시보드">
        <div className="panel__title">관리자 대시보드</div>
        <div className="dashboard">
          <div className="dashboard__item">
            <div className="dashboard__label">총 주문</div>
            <div className="dashboard__value">{dashboard.total}</div>
          </div>
          <div className="dashboard__item">
            <div className="dashboard__label">주문 접수</div>
            <div className="dashboard__value">{dashboard.received}</div>
          </div>
          <div className="dashboard__item">
            <div className="dashboard__label">제조 중</div>
            <div className="dashboard__value">{dashboard.making}</div>
          </div>
          <div className="dashboard__item">
            <div className="dashboard__label">제조 완료</div>
            <div className="dashboard__value">{dashboard.done}</div>
          </div>
        </div>
      </section>

      <section className="panel" aria-label="재고 현황">
        <div className="panel__title">재고 현황</div>
        <div className="stock">
          {stockMenus.map((m) => {
            const qty = inventory.get(m.id) ?? 0
            const st = stockStatus(qty)
            return (
              <div className="stock__item" key={m.id}>
                <div className="stock__name">{m.name}</div>
                <div className="stock__meta">
                  <div className="stock__qty">{qty}개</div>
                  <span className={`badge badge--${st.tone}`}>{st.label}</span>
                </div>
                <div className="stock__actions" aria-label={`${m.name} 재고 조정`}>
                  <button type="button" className="btn btn--ghost" onClick={() => changeStock(m.id, +1)}>
                    +
                  </button>
                  <button type="button" className="btn btn--ghost" onClick={() => changeStock(m.id, -1)}>
                    -
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <section className="panel" aria-label="주문 현황">
        <div className="panel__title">주문 현황</div>

        {orders.length === 0 ? (
          <div className="empty">현재 주문이 없습니다.</div>
        ) : (
          <ul className="orders" aria-label="주문 리스트">
            {orders.map((o) => (
              <li key={o.id} className="orders__row">
                <div className="orders__time">{formatKoreanDateTime(o.createdAt)}</div>
                <div className="orders__menu">{o.summary}</div>
                <div className="orders__amount">{formatKRW(o.amount)}</div>
                <div className="orders__action">
                  {o.status === 'received' ? (
                    <button type="button" className="btn btn--primary" onClick={() => startMaking(o.id)}>
                      제조 시작
                    </button>
                  ) : o.status === 'making' ? (
                    <button type="button" className="btn btn--primary" onClick={() => finish(o.id)}>
                      제조 완료
                    </button>
                  ) : (
                    <span className="badge badge--ok">제조 완료</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

