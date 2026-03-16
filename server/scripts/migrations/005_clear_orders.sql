-- 주문 현황 초기화 (order_items는 orders ON DELETE CASCADE로 함께 삭제됨)

DELETE FROM orders;
