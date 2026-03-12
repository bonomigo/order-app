import cors from 'cors'
import express from 'express'

export function createApp() {
  const app = express()

  app.use(
    cors({
      origin: process.env.UI_ORIGIN || true,
      credentials: false,
    }),
  )
  app.use(express.json())

  app.get('/health', (_req, res) => {
    res.json({ ok: true })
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

