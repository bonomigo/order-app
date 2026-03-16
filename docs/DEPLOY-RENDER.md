# Render.com 배포 가이드

배포 순서: **1. 데이터베이스 → 2. 백엔드 → 3. 마이그레이션 → 4. 프론트엔드**

---

## 1. 데이터베이스 (PostgreSQL)

1. [Render Dashboard](https://dashboard.render.com) → **New +** → **PostgreSQL**
2. 설정:
   - **Name**: `order-app-db` (원하는 이름)
   - **Region**: 본인과 가까운 지역
   - **Plan**: Free 또는 유료
3. **Create Database** 클릭
4. 생성 후 **Connections**에서 다음 정보 확인·복사:
   - **Internal Database URL** (같은 Render 내 서비스용, 나중에 백엔드에서 사용)
   - **External Database URL** (외부에서 접속·마이그레이션용)

> ⚠️ Free DB는 약 90일 후 삭제될 수 있음. 상시 사용 시 유료 플랜 권장.

---

## 2. 백엔드 (Web Service)

1. **New +** → **Web Service**
2. 저장소 연결 (GitHub/GitLab 등) 후 **order-app** 저장소 선택
3. 설정:
   - **Name**: `order-app-api` (원하는 이름)
   - **Region**: DB와 동일 권장
   - **Root Directory**: `server`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free 또는 유료

4. **Environment** 변수 추가:

   | Key            | Value |
   |----------------|--------|
   | `DATABASE_URL` | 1단계에서 복사한 **Internal Database URL** (같은 Render 네트워크용) |
   | `UI_ORIGIN`    | (선택) 프론트 URL. 예: `https://order-app.onrender.com` — 넣으면 CORS를 해당 도메인만 허용. 비우면 모든 origin 허용. |

5. **Create Web Service** 클릭
6. 배포가 끝나면 **URL** 확인 (예: `https://order-app-api.onrender.com`) → **이 주소를 4단계에서 사용**

---

## 3. 데이터베이스 마이그레이션

백엔드가 한 번이라도 배포된 상태에서, **로컬 PC**에서 마이그레이션 실행.

1. 로컬에서 `server/.env`에 **External Database URL** 설정:
   ```env
   DATABASE_URL=postgres://...   # Render DB의 External URL
   ```
2. 터미널에서 실행:
   ```bash
   cd server && node scripts/run-migrations.js
   ```
3. `Ran: 001_schema.sql` 등이 순서대로 출력되면 성공.

> Render 백엔드 서비스에 **Release Command**로 마이그레이션을 넣을 수도 있음:  
> **Settings** → **Build & Deploy** → **Release Command**: `node scripts/run-migrations.js`  
> (이렇게 하면 배포할 때마다 마이그레이션이 실행됨. 이미 적용된 스크립트는 멱등하게 두었으므로 보통 문제 없음.)

---

## 4. 프론트엔드 (Static Site)

1. **New +** → **Static Site**
2. 같은 저장소 **order-app** 선택
3. 설정:
   - **Name**: `order-app` (원하는 이름)
   - **Root Directory**: `ui`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
   - **Plan**: Free 또는 유료

4. **Environment** 변수 추가 (빌드 시점에 사용됨):

   | Key                 | Value |
   |---------------------|--------|
   | `VITE_API_ORIGIN`   | 2단계 백엔드 URL (예: `https://order-app-api.onrender.com`) |

   - 반드시 `https://` 포함, 끝에 슬래시 없이 입력.

5. **Create Static Site** 클릭
6. 배포가 끝나면 나오는 URL(예: `https://order-app.onrender.com`)이 실제 서비스 주소.

---

## 배포 순서 요약

| 순서 | 단계           | 설명 |
|------|----------------|------|
| 1    | PostgreSQL 생성 | Internal/External URL 확보 |
| 2    | 백엔드 Web Service | Root: `server`, `DATABASE_URL` = Internal URL |
| 3    | 마이그레이션 실행 | 로컬에서 `DATABASE_URL`=External URL로 `run-migrations.js` 실행 |
| 4    | 프론트엔드 Static Site | Root: `ui`, `VITE_API_ORIGIN` = 백엔드 URL |

---

## 체크리스트

- [ ] DB 생성 후 Internal URL을 백엔드 `DATABASE_URL`에 넣음
- [ ] 백엔드 배포 성공 후 URL 확인
- [ ] 로컬에서 External URL로 마이그레이션 실행 완료
- [ ] 프론트엔드에 `VITE_API_ORIGIN` = 백엔드 URL 설정 후 배포
- [ ] 브라우저에서 프론트 URL 접속 → 메뉴 로드·주문·관리자 탭 동작 확인

---

## 참고

- **Free Web Service**: 약 15분 미사용 시 sleep → 첫 요청 시 지연 가능. 필요 시 유료 플랜 사용.
- **CORS**: 백엔드에서 프론트 도메인을 허용해 두었는지 확인. (다른 도메인이면 `server/src/app.js` CORS 설정 수정 필요.)
