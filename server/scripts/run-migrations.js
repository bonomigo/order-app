/**
 * DB 마이그레이션 실행 (순서대로)
 * 실행: node scripts/run-migrations.js
 */
import 'dotenv/config'
import { getPool } from '../src/db.js'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { join, dirname } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const migrationsDir = join(__dirname, 'migrations')

const files = ['001_schema.sql', '002_seed.sql', '003_update_menu_images.sql', '004_remove_extra_menus.sql', '005_clear_orders.sql']

const pool = getPool()
for (const f of files) {
  const sql = readFileSync(join(migrationsDir, f), 'utf8')
  await pool.query(sql)
  console.log('Ran:', f)
}
console.log('Migrations done.')
await pool.end()
