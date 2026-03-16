import express from 'express'
import { getPool } from '../db.js'

const router = express.Router()

router.post('/', postOrder)
router.get('/', getOrders)
router.get('/:orderId', getOrderById)
router.patch('/:orderId/status', patchOrderStatus)

export default router

async function postOrder(req, res, next) {
  try {
    const { items } = req.body || {}
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'items 배열이 필요합니다.' })
    }

    const pool = getPool()

    const menusRes = await pool.query(
      'SELECT m.id, m.name, m.price, m.stock_qty FROM menus m WHERE m.id = ANY($1)',
      [items.map((i) => i.menuId)]
    )
    const menuMap = Object.fromEntries(menusRes.rows.map((r) => [r.id, r]))

    const optsRes = await pool.query('SELECT id, menu_id, name, price FROM options')
    const optsByMenu = {}
    for (const o of optsRes.rows) {
      if (!optsByMenu[o.menu_id]) optsByMenu[o.menu_id] = []
      optsByMenu[o.menu_id].push({ id: o.id, name: o.name, price: Number(o.price) })
    }

    const insufficient = []
    for (const it of items) {
      const menu = menuMap[it.menuId]
      if (!menu) {
        insufficient.push(`메뉴 ID ${it.menuId} 없음`)
        continue
      }
      const need = Number(it.qty) || 0
      if (need < 1) continue
      if (menu.stock_qty < need) insufficient.push(`${menu.name} (재고 ${menu.stock_qty}개)`)
    }
    if (insufficient.length > 0) {
      return res.status(409).json({ error: '재고 부족', details: insufficient })
    }

    const client = await pool.connect()
    try {
      await client.query('BEGIN')

      const orderIdRes = await client.query(
        `INSERT INTO orders (total_amount) VALUES (0) RETURNING id`
      )
      const orderId = orderIdRes.rows[0].id

      let totalAmount = 0
      for (const it of items) {
        const menu = menuMap[it.menuId]
        const optionIds = Array.isArray(it.optionIds) ? it.optionIds : []
        const opts = (optsByMenu[menu.id] || []).filter((o) => optionIds.includes(o.id))
        const addOn = opts.reduce((s, o) => s + o.price, 0)
        const unitPrice = menu.price + addOn
        const qty = Math.max(1, Number(it.qty))
        const lineAmount = unitPrice * qty
        totalAmount += lineAmount

        const optionsSnap = opts.map((o) => ({
          optionId: o.id,
          optionNameSnapshot: o.name,
          optionPrice: o.price,
        }))

        await client.query(
          `INSERT INTO order_items (order_id, menu_id, menu_name_snapshot, unit_price, qty, line_amount, options)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [orderId, menu.id, menu.name, unitPrice, qty, lineAmount, JSON.stringify(optionsSnap)]
        )

        await client.query(
          'UPDATE menus SET stock_qty = GREATEST(0, stock_qty - $1), updated_at = now() WHERE id = $2',
          [qty, menu.id]
        )
      }

      await client.query('UPDATE orders SET total_amount = $1, updated_at = now() WHERE id = $2', [
        totalAmount,
        orderId,
      ])
      await client.query('COMMIT')

      const order = await pool.query(
        `SELECT id, ordered_at AS "orderedAt", status, total_amount AS "totalAmount" FROM orders WHERE id = $1`,
        [orderId]
      )
      res.status(201).json(order.rows[0])
    } catch (e) {
      await client.query('ROLLBACK')
      throw e
    } finally {
      client.release()
    }
  } catch (e) {
    next(e)
  }
}

async function getOrders(req, res, next) {
  try {
    const { status } = req.query
    const pool = getPool()
    let q = `SELECT id, ordered_at AS "orderedAt", status, total_amount AS "totalAmount", created_at AS "createdAt"
             FROM orders ORDER BY ordered_at DESC`
    const params = []
    if (status) {
      q = `SELECT id, ordered_at AS "orderedAt", status, total_amount AS "totalAmount", created_at AS "createdAt"
           FROM orders WHERE status = $1 ORDER BY ordered_at DESC`
      params.push(status)
    }
    const r = await pool.query(q, params)
    const orders = r.rows.map((o) => ({
      ...o,
      totalAmount: Number(o.totalAmount),
      status: o.status?.toLowerCase(),
    }))

    const itemsRes = await pool.query(
      `SELECT order_id, menu_name_snapshot, qty, line_amount, options
       FROM order_items WHERE order_id = ANY($1) ORDER BY order_id`,
      [orders.map((x) => x.id)]
    )
    const byOrder = {}
    for (const row of itemsRes.rows) {
      const oid = row.order_id
      if (!byOrder[oid]) byOrder[oid] = []
      const opts = (row.options || []).map((x) => x.optionNameSnapshot || x.name).filter(Boolean)
      const name = opts.length ? `${row.menu_name_snapshot} (${opts.join(', ')})` : row.menu_name_snapshot
      byOrder[oid].push(`${name} x ${row.qty}`)
    }

    const list = orders.map((o) => ({
      id: o.id,
      createdAt: o.createdAt,
      orderedAt: o.orderedAt,
      summary: (byOrder[o.id] || []).join(' / '),
      amount: o.totalAmount,
      status: o.status?.toLowerCase(),
    }))
    res.json(list)
  } catch (e) {
    next(e)
  }
}

async function getOrderById(req, res, next) {
  try {
    const { orderId } = req.params
    const pool = getPool()
    const orderRes = await pool.query(
      `SELECT id, ordered_at AS "orderedAt", status, total_amount AS "totalAmount" FROM orders WHERE id = $1`,
      [orderId]
    )
    if (orderRes.rows.length === 0) return res.status(404).json({ error: '주문을 찾을 수 없습니다.' })
    const order = orderRes.rows[0]
    const itemsRes = await pool.query(
      `SELECT menu_id AS "menuId", menu_name_snapshot AS "menuNameSnapshot", unit_price AS "unitPrice", qty, line_amount AS "lineAmount", options
       FROM order_items WHERE order_id = $1`,
      [orderId]
    )
    res.json({
      id: order.id,
      orderedAt: order.orderedAt,
      status: order.status?.toLowerCase(),
      totalAmount: Number(order.totalAmount),
      items: itemsRes.rows.map((r) => ({
        menuId: r.menuId,
        menuNameSnapshot: r.menuNameSnapshot,
        unitPrice: Number(r.unitPrice),
        qty: Number(r.qty),
        lineAmount: Number(r.lineAmount),
        options: r.options || [],
      })),
    })
  } catch (e) {
    next(e)
  }
}

async function patchOrderStatus(req, res, next) {
  try {
    const { orderId } = req.params
    const { status } = req.body || {}
    const s = String(status).toUpperCase()
    if (s !== 'MAKING' && s !== 'DONE') {
      return res.status(400).json({ error: 'status는 MAKING 또는 DONE이어야 합니다.' })
    }
    const pool = getPool()
    const r = await pool.query(
      `UPDATE orders SET status = $1, updated_at = now() WHERE id = $2 RETURNING id, status`,
      [s, orderId]
    )
    if (r.rows.length === 0) return res.status(404).json({ error: '주문을 찾을 수 없습니다.' })
    res.json({ id: r.rows[0].id, status: r.rows[0].status?.toLowerCase() })
  } catch (e) {
    next(e)
  }
}
