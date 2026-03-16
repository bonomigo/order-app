import pg from 'pg'

const { Pool } = pg

let pool

export function getPool() {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL
    if (!connectionString || typeof connectionString !== 'string') {
      throw new Error('DATABASE_URL is not set')
    }
    // 빈 비밀번호( :@ )면 pg에서 SASL 오류가 나므로 안내
    if (connectionString.includes(':@') || /:\s*@/.test(connectionString)) {
      throw new Error('DATABASE_URL에 비밀번호가 비어 있습니다. 예: postgres://order_app:비밀번호@localhost:5432/order_app')
    }
    const isLocal = /localhost|127\.0\.0\.1/.test(connectionString)
    const ssl = isLocal ? false : { rejectUnauthorized: false }
    pool = new Pool({ connectionString, ssl })
  }
  return pool
}

export async function dbHealthcheck() {
  const p = getPool()
  const result = await p.query('select 1 as ok')
  return result.rows?.[0]?.ok === 1
}

