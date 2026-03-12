import './App.css'

import { useMemo, useState } from 'react'

import imgAmericanoIce from './assets/menu/americano-ice.svg'
import imgAmericanoHot from './assets/menu/americano-hot.svg'
import imgCafeLatte from './assets/menu/cafelatte.svg'
import imgVanillaLatte from './assets/menu/vanilla-latte.svg'
import imgMocha from './assets/menu/mocha.svg'
import imgColdBrew from './assets/menu/coldbrew.svg'

const KRW = new Intl.NumberFormat('ko-KR')

function formatKRW(amount) {
  return `${KRW.format(amount)}원`
}

const MENU = [
  {
    id: 'americano-ice',
    name: '아메리카노(ICE)',
    imageSrc: imgAmericanoIce,
    price: 4000,
    description: '간단한 설명...',
    options: [
      { id: 'shot', name: '샷 추가', price: 500 },
      { id: 'syrup', name: '시럽 추가', price: 0 },
    ],
  },
  {
    id: 'americano-hot',
    name: '아메리카노(HOT)',
    imageSrc: imgAmericanoHot,
    price: 4000,
    description: '간단한 설명...',
    options: [
      { id: 'shot', name: '샷 추가', price: 500 },
      { id: 'syrup', name: '시럽 추가', price: 0 },
    ],
  },
  {
    id: 'cafelatte',
    name: '카페라떼',
    imageSrc: imgCafeLatte,
    price: 5000,
    description: '간단한 설명...',
    options: [
      { id: 'shot', name: '샷 추가', price: 500 },
      { id: 'syrup', name: '시럽 추가', price: 0 },
    ],
  },
  {
    id: 'vanilla-latte',
    name: '바닐라 라떼',
    imageSrc: imgVanillaLatte,
    price: 5500,
    description: '달콤한 바닐라 향이 은은해요.',
    options: [
      { id: 'shot', name: '샷 추가', price: 500 },
      { id: 'syrup', name: '시럽 추가', price: 0 },
    ],
  },
  {
    id: 'mocha',
    name: '카페모카',
    imageSrc: imgMocha,
    price: 5800,
    description: '초코와 커피의 밸런스.',
    options: [
      { id: 'shot', name: '샷 추가', price: 500 },
      { id: 'syrup', name: '시럽 추가', price: 0 },
    ],
  },
  {
    id: 'coldbrew',
    name: '콜드브루',
    imageSrc: imgColdBrew,
    price: 5200,
    description: '부드럽고 진한 풍미.',
    options: [
      { id: 'shot', name: '샷 추가', price: 500 },
      { id: 'syrup', name: '시럽 추가', price: 0 },
    ],
  },
]

const ADMIN_STOCK_MENU_IDS = ['americano-ice', 'americano-hot', 'cafelatte']

function optionLabel(opt) {
  const sign = opt.price >= 0 ? '+' : '-'
  return `${opt.name} (${sign}${formatKRW(Math.abs(opt.price))})`
}

function cartKey(menuId, optionIds) {
  const normalized = [...optionIds].sort().join(',')
  return `${menuId}__${normalized}`
}

function calcUnitPrice(menu, optionIds) {
  const addOn = optionIds.reduce((sum, optId) => {
    const opt = menu.options.find((o) => o.id === optId)
    return sum + (opt?.price ?? 0)
  }, 0)
  return menu.price + addOn
}

function Header({ activeTab, onChangeTab }) {
  return (
    <header className="header">
      <div className="header__inner">
        <div className="brand">COZY</div>
        <nav className="tabs" aria-label="메인 탭">
          <button
            type="button"
            className={`tab ${activeTab === 'order' ? 'tab--active' : ''}`}
            onClick={() => onChangeTab('order')}
          >
            주문하기
          </button>
          <button
            type="button"
            className={`tab ${activeTab === 'admin' ? 'tab--active' : ''}`}
            onClick={() => onChangeTab('admin')}
          >
            관리자
          </button>
        </nav>
      </div>
    </header>
  )
}

function MenuCard({ menu, onAdd }) {
  const [selected, setSelected] = useState(() => new Set())

  const selectedIds = useMemo(() => [...selected], [selected])
  const unitPrice = useMemo(() => calcUnitPrice(menu, selectedIds), [menu, selectedIds])

  function toggle(optId) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(optId)) next.delete(optId)
      else next.add(optId)
      return next
    })
  }

  return (
    <article className="card">
      <div className="card__image">
        <img src={menu.imageSrc} alt={menu.name} loading="lazy" />
      </div>
      <div className="card__body">
        <div className="card__title">{menu.name}</div>
        <div className="card__price">{formatKRW(menu.price)}</div>
        {menu.description ? <div className="card__desc">{menu.description}</div> : null}

        <div className="card__options" role="group" aria-label={`${menu.name} 옵션`}>
          {menu.options.map((opt) => (
            <label key={opt.id} className="option">
              <input
                type="checkbox"
                checked={selected.has(opt.id)}
                onChange={() => toggle(opt.id)}
              />
              <span>{optionLabel(opt)}</span>
            </label>
          ))}
        </div>

        <div className="card__actions">
          <button type="button" className="btn btn--primary" onClick={() => onAdd(menu, selectedIds)}>
            담기
          </button>
          <div className="card__hint" aria-label="선택된 옵션 반영 단가">
            {selectedIds.length > 0 ? `단가: ${formatKRW(unitPrice)}` : '\u00A0'}
          </div>
        </div>
      </div>
    </article>
  )
}

function Cart({ items, total, onSubmit }) {
  return (
    <section className="cart" aria-label="장바구니">
      <div className="cart__inner">
        <div className="cart__title">장바구니</div>

        <div className="cart__content">
          <ul className="cart__list">
            {items.length === 0 ? (
              <li className="cart__empty">장바구니가 비어 있어요.</li>
            ) : (
              items.map((it) => (
                <li className="cart__row" key={it.key}>
                  <div className="cart__name">{it.displayName}</div>
                  <div className="cart__qty">{`X ${it.qty}`}</div>
                  <div className="cart__amount">{formatKRW(it.amount)}</div>
                </li>
              ))
            )}
          </ul>

          <div className="cart__summary">
            <div className="cart__summaryLabel">총 금액</div>
            <div className="cart__summaryValue">{formatKRW(total)}</div>
          </div>

          <div className="cart__submit">
            <button
              type="button"
              className="btn btn--primary btn--wide"
              disabled={items.length === 0}
              onClick={onSubmit}
            >
              주문하기
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

function stockStatus(qty) {
  if (qty <= 0) return { label: '품절', tone: 'danger' }
  if (qty < 5) return { label: '주의', tone: 'warn' }
  return { label: '정상', tone: 'ok' }
}

function formatKoreanDateTime(date) {
  const d = new Date(date)
  const month = d.getMonth() + 1
  const day = d.getDate()
  const hours = d.getHours().toString().padStart(2, '0')
  const minutes = d.getMinutes().toString().padStart(2, '0')
  return `${month}월 ${day}일 ${hours}:${minutes}`
}

function AdminPage({ menu, inventory, setInventory, orders, setOrders }) {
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

  function changeStock(menuId, delta) {
    setInventory((prev) => {
      const next = new Map(prev)
      const current = next.get(menuId) ?? 0
      next.set(menuId, Math.max(0, current + delta))
      return next
    })
  }

  function startMaking(orderId) {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'making' } : o)),
    )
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
                  ) : (
                    <span className={`badge badge--${o.status === 'making' ? 'info' : 'ok'}`}>
                      {o.status === 'making' ? '제조 중' : '제조 완료'}
                    </span>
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

function App() {
  const [activeTab, setActiveTab] = useState('order')
  const [cart, setCart] = useState(() => new Map())

  const [inventory, setInventory] = useState(
    () =>
      new Map([
        ['americano-ice', 10],
        ['americano-hot', 10],
        ['cafelatte', 10],
      ]),
  )

  const [orders, setOrders] = useState(() => [
    {
      id: 'o-001',
      createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
      summary: '아메리카노(ICE) x 1',
      amount: 4000,
      status: 'received',
    },
  ])

  const cartItems = useMemo(() => {
    const items = []
    for (const entry of cart.values()) items.push(entry)
    return items
  }, [cart])

  const total = useMemo(() => cartItems.reduce((sum, it) => sum + it.amount, 0), [cartItems])

  function handleAdd(menu, optionIds) {
    const key = cartKey(menu.id, optionIds)
    const unit = calcUnitPrice(menu, optionIds)
    const optionNames = optionIds
      .map((id) => menu.options.find((o) => o.id === id)?.name)
      .filter(Boolean)
    const displayName =
      optionNames.length > 0 ? `${menu.name} (${optionNames.join(', ')})` : menu.name

    setCart((prev) => {
      const next = new Map(prev)
      const existing = next.get(key)
      if (existing) {
        const qty = existing.qty + 1
        next.set(key, { ...existing, qty, amount: existing.unitPrice * qty })
        return next
      }
      next.set(key, {
        key,
        menuId: menu.id,
        displayName,
        unitPrice: unit,
        qty: 1,
        amount: unit,
      })
      return next
    })
  }

  function handleSubmit() {
    // 백엔드 연동 전까지는 임시 동작
    // eslint-disable-next-line no-alert
    alert(`주문이 접수되었습니다.\n총 금액: ${formatKRW(total)}`)
    setCart(new Map())
  }

  return (
    <div className="page">
      <Header activeTab={activeTab} onChangeTab={setActiveTab} />

      <main className="main">
        {activeTab === 'order' ? (
          <>
            <section className="menu" aria-label="메뉴 목록">
              <div className="menu__grid">
                {MENU.map((m) => (
                  <MenuCard key={m.id} menu={m} onAdd={handleAdd} />
                ))}
              </div>
            </section>

            <Cart items={cartItems} total={total} onSubmit={handleSubmit} />
          </>
        ) : (
          <AdminPage
            menu={MENU}
            inventory={inventory}
            setInventory={setInventory}
            orders={orders}
            setOrders={setOrders}
          />
        )}
      </main>
    </div>
  )
}

export default App
