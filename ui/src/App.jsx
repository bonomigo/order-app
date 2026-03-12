import './App.css'

import { useCallback, useMemo, useState } from 'react'

import { Header } from './components/Header.jsx'
import { Toast } from './components/Toast.jsx'
import { MENU } from './data/menu.js'
import { summarizeCart } from './utils/cart.js'
import { formatKRW } from './utils/format.js'
import { AdminPage } from './pages/AdminPage.jsx'
import { OrderPage } from './pages/OrderPage.jsx'

function App() {
  const [activeTab, setActiveTab] = useState('order')
  const [cart, setCart] = useState(() => new Map())
  const [toast, setToast] = useState(null)

  const [inventory, setInventory] = useState(
    () =>
      new Map([
        ['americano-ice', 10],
        ['americano-hot', 10],
        ['cafelatte', 10],
      ]),
  )

  const [orders, setOrders] = useState(() => {
    const now = Date.now()
    return [
      {
        id: `o-${now - 2}`,
        createdAt: new Date(now - 1000 * 60 * 12).toISOString(),
        summary: '아메리카노(ICE) x 1',
        amount: 4000,
        status: 'received',
      },
      {
        id: `o-${now - 1}`,
        createdAt: new Date(now - 1000 * 60 * 8).toISOString(),
        summary: '카페라떼 x 1',
        amount: 5000,
        status: 'making',
      },
      {
        id: `o-${now}`,
        createdAt: new Date(now - 1000 * 60 * 2).toISOString(),
        summary: '아메리카노(HOT) x 2',
        amount: 8000,
        status: 'done',
      },
    ]
  })

  const pushToast = useCallback((t) => {
    setToast({ durationMs: 2400, ...t })
  }, [])

  const dismissToast = useCallback(() => setToast(null), [])

  const inventorySnapshot = useMemo(() => new Map(inventory), [inventory])

  function createOrder(cartItems, totalAmount) {
    if (!cartItems || cartItems.length === 0) return { ok: false, message: '장바구니가 비어 있어요.' }

    const { byMenuId } = summarizeCart(cartItems)
    const insufficient = []

    for (const [menuId, needQty] of byMenuId.entries()) {
      const current = inventorySnapshot.get(menuId)
      if (typeof current === 'number' && current < needQty) {
        const name = MENU.find((m) => m.id === menuId)?.name ?? menuId
        insufficient.push(`${name} (재고 ${current}개)`)
      }
    }

    if (insufficient.length > 0) {
      return { ok: false, message: `재고가 부족합니다: ${insufficient.join(', ')}` }
    }

    const summary = cartItems.map((it) => `${it.displayName} x ${it.qty}`).join(' / ')
    const id = `o-${Date.now()}`
    const createdAt = new Date().toISOString()

    setOrders((prev) => [{ id, createdAt, summary, amount: totalAmount, status: 'received' }, ...prev])

    setInventory((prev) => {
      const next = new Map(prev)
      for (const [menuId, needQty] of byMenuId.entries()) {
        if (!next.has(menuId)) continue
        next.set(menuId, Math.max(0, (next.get(menuId) ?? 0) - needQty))
      }
      return next
    })

    pushToast({ type: 'success', message: `주문 접수 완료: ${formatKRW(totalAmount)}` })
    return { ok: true }
  }

  return (
    <div className="page">
      <Header activeTab={activeTab} onChangeTab={setActiveTab} />
      <Toast toast={toast} onDismiss={dismissToast} />

      <main className="main">
        {activeTab === 'order' ? (
          <OrderPage menu={MENU} cart={cart} setCart={setCart} onToast={pushToast} onCreateOrder={createOrder} />
        ) : (
          <AdminPage menu={MENU} inventory={inventory} setInventory={setInventory} orders={orders} setOrders={setOrders} onToast={pushToast} />
        )}
      </main>
    </div>
  )
}

export default App
