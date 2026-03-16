/**
 * 주문·주문항목 전체 삭제 (관리자 주문 현황 비우기)
 * 실행: node scripts/clear-orders.js
 */
import 'dotenv/config'
import { getPool } from '../src/db.js'

const pool = getPool()
const r = await pool.query('DELETE FROM orders')
console.log('삭제된 주문 수:', r.rowCount)
await pool.end()
