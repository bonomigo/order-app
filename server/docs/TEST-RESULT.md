# 서버·DB 테스트 결과

## 테스트 일시
최종 확인 시점 기준

## 1. 서버 기동
- **결과**: 성공
- 서버가 `PORT`(기본 4000)에서 정상 리스닝함

## 2. 엔드포인트

| 엔드포인트       | 결과   | 비고                    |
|------------------|--------|-------------------------|
| `GET /health`    | 성공   | `{"ok":true}` 반환      |
| `GET /health/db` | 실패   | DB 연결 오류 (아래 참고) |

## 3. DB 연결
- **결과**: 실패
- **오류**: `SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string`
- **의미**: `DATABASE_URL`의 비밀번호가 비어 있거나, 형식 문제로 pg 클라이언트에 문자열이 전달되지 않음

### 해결 방법
1. **`.env` 확인**
   - `DATABASE_URL=postgres://order_app:비밀번호@localhost:5432/order_app`
   - `order_app`과 `localhost` 사이에 **반드시 비밀번호**가 있어야 함 (빈 칸이면 안 됨).
2. **비밀번호 재설정 후 동일하게 맞추기**
   ```bash
   sudo -u postgres psql -c "ALTER USER order_app WITH PASSWORD 'order_app_password';"
   ```
   - `.env`: `DATABASE_URL=postgres://order_app:order_app_password@localhost:5432/order_app`
3. **연결 확인**
   ```bash
   node scripts/check-db.js
   ```
   - `DB 연결 성공`이 나오면 서버의 `GET /health/db`도 정상 동작함.

## 4. 요약
- 서버(Express)와 `/health`는 **정상 동작** 중.
- DB는 **`.env`의 `DATABASE_URL` 비밀번호를 문자열로 맞추면** 연결 가능.
