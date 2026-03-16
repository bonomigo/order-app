-- 메뉴 이미지 파일명 반영 (아메리카노 ICE/HOT, 카페라떼)

UPDATE menus SET image_url = 'americano-ice.jpg' WHERE id = 'americano-ice';
UPDATE menus SET image_url = 'americano-hot.jpg' WHERE id = 'americano-hot';
UPDATE menus SET image_url = 'caffe-latte.jpg' WHERE id = 'cafelatte';
