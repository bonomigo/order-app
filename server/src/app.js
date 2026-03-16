import cors from 'cors'
import express from 'express'
import { dbHealthcheck } from './db.js'

export function createApp() {
  const app = express()

  app.use(
    cors({
      origin: process.env.UI_ORIGIN || true,
      credentials: false,
    }),
  )
  app.use(express.json())

  app.get('/', (_req, res) => {
    res.json({
      app: 'COZY',
      message: '커피 주문 앱 API',
      links: {
        health: '/health',
        healthDb: '/health/db',
      },
    })
  })

  app.get('/health', (_req, res) => {
    res.json({ ok: true })
  })

  app.get('/health/db', async (_req, res) => {
    try {
      const ok = await dbHealthcheck()
      res.json({ ok })
    } catch (e) {
      res.status(500).json({ ok: false, error: e?.message ?? 'db healthcheck failed' })
    }
  })

  // TODO: PRD의 API 설계에 맞춰 라우트 추가
  // GET /api/menus
  // POST /api/orders
  // GET /api/orders
  // GET /api/orders/:orderId
  // PATCH /api/orders/:orderId/status
  // GET /api/inventory
  // PATCH /api/menus/:menuId/stock

  return app
}

