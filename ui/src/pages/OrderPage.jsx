import { useMemo, useState } from 'react'

import { formatKRW } from '../utils/format.js'
import { buildDisplayName, calcUnitPrice, cartKey } from '../utils/cart.js'

function optionLabel(opt) {
  const sign = opt.price >= 0 ? '+' : '-'
  return `${opt.name} (${sign}${formatKRW(Math.abs(opt.price))})`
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

function Cart({ items, total, onInc, onDec, onRemove, onSubmit }) {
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
                  <div className="cart__qtyControls" aria-label={`${it.displayName} 수량 조절`}>
                    <button type="button" className="btn btn--chip" onClick={() => onDec(it.key)}>
                      -
                    </button>
                    <div className="cart__qty">{it.qty}</div>
                    <button type="button" className="btn btn--chip" onClick={() => onInc(it.key)}>
                      +
                    </button>
                  </div>
                  <div className="cart__amount">{formatKRW(it.amount)}</div>
                  <div className="cart__remove">
                    <button type="button" className="btn btn--dangerGhost" onClick={() => onRemove(it.key)}>
                      삭제
                    </button>
                  </div>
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

export function OrderPage({ menu, cart, setCart, onToast, onCreateOrder }) {
  const cartItems = useMemo(() => Array.from(cart.values()), [cart])
  const total = useMemo(() => cartItems.reduce((sum, it) => sum + it.amount, 0), [cartItems])

  function addToCart(menuItem, optionIds) {
    const key = cartKey(menuItem.id, optionIds)
    const unit = calcUnitPrice(menuItem, optionIds)
    const displayName = buildDisplayName(menuItem, optionIds)

    setCart((prev) => {
      const next = new Map(prev)
      const existing = next.get(key)
      if (existing) {
        const qty = existing.qty + 1
        next.set(key, { ...existing, qty, amount: existing.unitPrice * qty })
      } else {
        next.set(key, {
          key,
          menuId: menuItem.id,
          displayName,
          unitPrice: unit,
          qty: 1,
          amount: unit,
        })
      }
      return next
    })

    onToast?.({ type: 'info', message: `${menuItem.name} 담았어요.` })
  }

  function inc(key) {
    setCart((prev) => {
      const next = new Map(prev)
      const it = next.get(key)
      if (!it) return prev
      const qty = it.qty + 1
      next.set(key, { ...it, qty, amount: it.unitPrice * qty })
      return next
    })
  }

  function dec(key) {
    setCart((prev) => {
      const next = new Map(prev)
      const it = next.get(key)
      if (!it) return prev
      const qty = it.qty - 1
      if (qty <= 0) next.delete(key)
      else next.set(key, { ...it, qty, amount: it.unitPrice * qty })
      return next
    })
  }

  function remove(key) {
    setCart((prev) => {
      const next = new Map(prev)
      next.delete(key)
      return next
    })
  }

  function submit() {
    const result = onCreateOrder?.(cartItems, total)
    if (result?.ok) {
      onToast?.({ type: 'success', message: `주문이 접수되었습니다. (${formatKRW(total)})` })
      setCart(new Map())
    } else if (result?.message) {
      onToast?.({ type: 'error', message: result.message, durationMs: 3200 })
    }
  }

  return (
    <>
      <section className="menu" aria-label="메뉴 목록">
        <div className="menu__grid">
          {menu.map((m) => (
            <MenuCard key={m.id} menu={m} onAdd={addToCart} />
          ))}
        </div>
      </section>

      <Cart
        items={cartItems}
        total={total}
        onInc={inc}
        onDec={dec}
        onRemove={remove}
        onSubmit={submit}
      />
    </>
  )
}

