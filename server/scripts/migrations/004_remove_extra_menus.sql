-- 제거 메뉴(바닐라 라떼, 카페모카, 콜드브루) 삭제
-- order_items가 menus를 참조하므로, 삭제 시 기존 주문 항목의 menu_id는 NULL로 둠

ALTER TABLE order_items ALTER COLUMN menu_id DROP NOT NULL;

ALTER TABLE order_items DROP CONSTRAINT IF EXISTS order_items_menu_id_fkey;

ALTER TABLE order_items
  ADD CONSTRAINT order_items_menu_id_fkey
  FOREIGN KEY (menu_id) REFERENCES menus(id) ON DELETE SET NULL;

DELETE FROM options WHERE menu_id IN ('vanilla-latte', 'mocha', 'coldbrew');

DELETE FROM menus WHERE id IN ('vanilla-latte', 'mocha', 'coldbrew');
