# COZY - 백엔드 (Server)

Express.js 기반 API 서버입니다.

## 요구 사항
- Node.js 18+ (권장 20)
- npm

## 설치 및 실행

```bash
cd /home/mpcho/Working/cursor-test/order-app/server
npm install

# 개발 서버 (자동 재시작)
npm run dev

# 프로덕션 실행
npm start
```

## 데이터베이스 (PostgreSQL)

1. **DB/사용자 생성** (최초 1회)
   ```bash
   sudo -u postgres psql -f scripts/db-setup.sql
   ```
2. **`.env` 설정**
   - `.env.example`을 복사해 `.env`를 만들고 `DATABASE_URL`을 위에서 만든 사용자/DB에 맞게 설정
   - 예: `DATABASE_URL=postgres://order_app:order_app_password@localhost:5432/order_app`
3. **연결 확인**
   ```bash
   node scripts/check-db.js
   ```
   - `DB 연결 성공`이 나오면 정상입니다.

## 환경 변수
- `.env`를 만들어 사용하세요. 예시는 `.env.example` 참고
- `DATABASE_URL`: PostgreSQL 연결 문자열 (필수)

