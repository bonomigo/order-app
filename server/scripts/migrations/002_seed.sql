-- 초기 메뉴·옵션 (프론트와 동일한 id 사용)

INSERT INTO menus (id, name, description, price, image_url, stock_qty) VALUES
  ('americano-ice', '아메리카노(ICE)', '간단한 설명...', 4000, '', 10),
  ('americano-hot', '아메리카노(HOT)', '간단한 설명...', 4000, '', 10),
  ('cafelatte', '카페라떼', '간단한 설명...', 5000, '', 10),
  ('vanilla-latte', '바닐라 라떼', '달콤한 바닐라 향이 은은해요.', 5500, '', 10),
  ('mocha', '카페모카', '초코와 커피의 밸런스.', 5800, '', 10),
  ('coldbrew', '콜드브루', '부드럽고 진한 풍미.', 5200, '', 10)
ON CONFLICT (id) DO NOTHING;

INSERT INTO options (id, menu_id, name, price) VALUES
  ('shot', 'americano-ice', '샷 추가', 500),
  ('syrup', 'americano-ice', '시럽 추가', 0),
  ('shot', 'americano-hot', '샷 추가', 500),
  ('syrup', 'americano-hot', '시럽 추가', 0),
  ('shot', 'cafelatte', '샷 추가', 500),
  ('syrup', 'cafelatte', '시럽 추가', 0),
  ('shot', 'vanilla-latte', '샷 추가', 500),
  ('syrup', 'vanilla-latte', '시럽 추가', 0),
  ('shot', 'mocha', '샷 추가', 500),
  ('syrup', 'mocha', '시럽 추가', 0),
  ('shot', 'coldbrew', '샷 추가', 500),
  ('syrup', 'coldbrew', '시럽 추가', 0)
ON CONFLICT (id, menu_id) DO NOTHING;
