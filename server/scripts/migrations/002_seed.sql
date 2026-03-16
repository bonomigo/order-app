-- 초기 메뉴·옵션 (아메리카노 ICE/HOT, 카페라떼만)

INSERT INTO menus (id, name, description, price, image_url, stock_qty) VALUES
  ('americano-ice', '아메리카노(ICE)', '간단한 설명...', 4000, 'americano-ice.jpg', 10),
  ('americano-hot', '아메리카노(HOT)', '간단한 설명...', 4000, 'americano-hot.jpg', 10),
  ('cafelatte', '카페라떼', '간단한 설명...', 5000, 'caffe-latte.jpg', 10)
ON CONFLICT (id) DO NOTHING;

INSERT INTO options (id, menu_id, name, price) VALUES
  ('shot', 'americano-ice', '샷 추가', 500),
  ('syrup', 'americano-ice', '시럽 추가', 0),
  ('shot', 'americano-hot', '샷 추가', 500),
  ('syrup', 'americano-hot', '시럽 추가', 0),
  ('shot', 'cafelatte', '샷 추가', 500),
  ('syrup', 'cafelatte', '시럽 추가', 0)
ON CONFLICT (id, menu_id) DO NOTHING;
