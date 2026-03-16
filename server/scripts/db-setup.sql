-- order-app DB 및 사용자 생성 (PostgreSQL 슈퍼유저로 실행)
-- 실행: sudo -u postgres psql -f server/scripts/db-setup.sql

-- 사용자: 없으면 생성, 있으면 비밀번호만 맞춤 (재실행 시 오류 없음)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'order_app') THEN
    CREATE USER order_app WITH PASSWORD 'mpchopw';
  ELSE
    ALTER USER order_app WITH PASSWORD 'mpchopw';
  END IF;
END $$;

-- DB: 없을 때만 생성 (있으면 이 줄은 아무 것도 실행하지 않음)
SELECT 'CREATE DATABASE order_app OWNER order_app'
WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = 'order_app')\gexec

GRANT ALL PRIVILEGES ON DATABASE order_app TO order_app;

\c order_app
GRANT ALL ON SCHEMA public TO order_app;
