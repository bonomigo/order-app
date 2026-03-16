import express from 'express'
import { getPool } from '../db.js'

const router = express.Router()

router.get('/', getMenus)
router.patch('/:menuId/stock', patchMenuStock)

export default router
export async function getInventory(req, res, next) {
  try {
    const pool = getPool()
    const r = await pool.query(
      'SELECT id AS "menuId", name, stock_qty AS "stockQty" FROM menus ORDER BY id'
    )
    res.json(r.rows.map((x) => ({ menuId: x.menuId, name: x.name, stockQty: Number(x.stockQty) })))
  } catch (e) {
    next(e)
  }
}

function getMenus(req, res, next) {
  const pool = getPool()
  pool
    .query(
      `SELECT m.id, m.name, m.description, m.price, m.image_url AS "imageUrl", m.stock_qty AS "stockQty"
       FROM menus m ORDER BY m.id`
    )
    .then((menusRes) => {
      const menus = menusRes.rows
      return pool.query('SELECT id, menu_id AS "menuId", name, price FROM options ORDER BY menu_id, id').then((optsRes) => {
        const byMenu = {}
        for (const row of optsRes.rows) {
          if (!byMenu[row.menuId]) byMenu[row.menuId] = []
          byMenu[row.menuId].push({ id: row.id, name: row.name, price: Number(row.price) })
        }
        const out = menus.map((m) => ({
          id: m.id,
          name: m.name,
          description: m.description || '',
          price: Number(m.price),
          imageUrl: m.imageUrl || '',
          stockQty: Number(m.stockQty),
          options: byMenu[m.id] || [],
        }))
        res.json(out)
      })
    })
    .catch(next)
}

async function patchMenuStock(req, res, next) {
  try {
    const { menuId } = req.params
    const { delta, stockQty } = req.body || {}
    const pool = getPool()

    if (delta !== undefined) {
      const r = await pool.query(
        `UPDATE menus SET stock_qty = GREATEST(0, stock_qty + $1), updated_at = now() WHERE id = $2 RETURNING id, stock_qty AS "stockQty"`,
        [Number(delta), menuId]
      )
      if (r.rows.length === 0) return res.status(404).json({ error: '메뉴를 찾을 수 없습니다.' })
      return res.json(r.rows[0])
    }
    if (stockQty !== undefined) {
      const qty = Math.max(0, Number(stockQty))
      const r = await pool.query(
        `UPDATE menus SET stock_qty = $1, updated_at = now() WHERE id = $2 RETURNING id, stock_qty AS "stockQty"`,
        [qty, menuId]
      )
      if (r.rows.length === 0) return res.status(404).json({ error: '메뉴를 찾을 수 없습니다.' })
      return res.json(r.rows[0])
    }
    return res.status(400).json({ error: 'delta 또는 stockQty가 필요합니다.' })
  } catch (e) {
    next(e)
  }
}
