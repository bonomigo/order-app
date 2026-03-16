/**
 * DB 연결 확인 스크립트
 * 실행: node scripts/check-db.js (server 폴더에서, .env 필요)
 */
import 'dotenv/config'
import { dbHealthcheck } from '../src/db.js'

const ok = await dbHealthcheck()
console.log(ok ? 'DB 연결 성공' : 'DB 연결 실패')
process.exit(ok ? 0 : 1)
