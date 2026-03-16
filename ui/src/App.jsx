import './App.css'

import { useCallback, useEffect, useMemo, useState } from 'react'

import * as api from './api.js'
import { Header } from './components/Header.jsx'
import { Toast } from './components/Toast.jsx'
import { MENU_IMAGES, ADMIN_STOCK_MENU_IDS } from './data/menu.js'
import { formatKRW } from './utils/format.js'
import { optionIdsFromCartKey } from './utils/cart.js'
import { AdminPage } from './pages/AdminPage.jsx'
import { OrderPage } from './pages/OrderPage.jsx'

function App() {
  const [activeTab, setActiveTab] = useState('order')
  const [cart, setCart] = useState(() => new Map())
  const [toast, setToast] = useState(null)

  const [menu, setMenu] = useState([])
  const [menuLoading, setMenuLoading] = useState(true)
  const [menuError, setMenuError] = useState(null)

  const [orders, setOrders] = useState([])
  const [inventory, setInventory] = useState(() => new Map())

  const pushToast = useCallback((t) => {
    setToast({ durationMs: 2400, ...t })
  }, [])
  const dismissToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    api
      .getMenus()
      .then((list) => {
        const allowed = new Set(ADMIN_STOCK_MENU_IDS)
        setMenu(
          list
            .filter((m) => allowed.has(m.id))
            .map((m) => ({
              ...m,
              imageSrc: MENU_IMAGES[m.id] || m.imageUrl || '',
            }))
        )
      })
      .catch((e) => setMenuError(e?.message || '메뉴를 불러오지 못했습니다.'))
      .finally(() => setMenuLoading(false))
  }, [])

  useEffect(() => {
    if (activeTab !== 'admin') return
    api.getOrders().then(setOrders).catch(() => pushToast({ type: 'error', message: '주문 목록을 불러오지 못했습니다.' }))
    api
      .getInventory()
      .then((list) => setInventory(new Map(list.map((x) => [x.menuId, x.stockQty]))))
      .catch(() => pushToast({ type: 'error', message: '재고를 불러오지 못했습니다.' }))
  }, [activeTab, pushToast])

  async function createOrder(cartItems, totalAmount) {
    if (!cartItems || cartItems.length === 0) return { ok: false, message: '장바구니가 비어 있어요.' }
    const items = cartItems.map((it) => ({
      menuId: it.menuId,
      qty: it.qty,
      optionIds: optionIdsFromCartKey(it.key),
    }))
    try {
      await api.postOrder({ items })
      pushToast({ type: 'success', message: `주문 접수 완료: ${formatKRW(totalAmount)}` })
      setCart(new Map())
      return { ok: true }
    } catch (e) {
      const msg = e?.data?.error || e?.message || '주문에 실패했습니다.'
      const details = e?.data?.details
      return { ok: false, message: details?.length ? `재고 부족: ${details.join(', ')}` : msg }
    }
  }

  function refetchAdmin() {
    if (activeTab !== 'admin') return
    api.getOrders().then(setOrders)
    api.getInventory().then((list) => setInventory(new Map(list.map((x) => [x.menuId, x.stockQty]))))
  }

  return (
    <div className="page">
      <Header activeTab={activeTab} onChangeTab={setActiveTab} />
      <Toast toast={toast} onDismiss={dismissToast} />

      <main className="main">
        {activeTab === 'order' ? (
          menuLoading ? (
            <p className="loading">메뉴를 불러오는 중...</p>
          ) : menuError ? (
            <p className="error">{menuError}</p>
          ) : (
            <OrderPage menu={menu} cart={cart} setCart={setCart} onToast={pushToast} onCreateOrder={createOrder} />
          )
        ) : (
          <AdminPage
            menu={menu}
            inventory={inventory}
            setInventory={setInventory}
            orders={orders}
            setOrders={setOrders}
            onToast={pushToast}
            refetchAdmin={refetchAdmin}
          />
        )}
      </main>
    </div>
  )
}

export default App
