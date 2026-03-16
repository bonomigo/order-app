import imgAmericanoIce from '../assets/menu/americano-ice.jpg'
import imgAmericanoHot from '../assets/menu/americano-hot.jpg'
import imgCafeLatte from '../assets/menu/caffe-latte.jpg'

export const MENU = [
  {
    id: 'americano-ice',
    name: '아메리카노(ICE)',
    imageSrc: imgAmericanoIce,
    price: 4000,
    description: '간단한 설명...',
    options: [
      { id: 'shot', name: '샷 추가', price: 500 },
      { id: 'syrup', name: '시럽 추가', price: 0 },
    ],
  },
  {
    id: 'americano-hot',
    name: '아메리카노(HOT)',
    imageSrc: imgAmericanoHot,
    price: 4000,
    description: '간단한 설명...',
    options: [
      { id: 'shot', name: '샷 추가', price: 500 },
      { id: 'syrup', name: '시럽 추가', price: 0 },
    ],
  },
  {
    id: 'cafelatte',
    name: '카페라떼',
    imageSrc: imgCafeLatte,
    price: 5000,
    description: '간단한 설명...',
    options: [
      { id: 'shot', name: '샷 추가', price: 500 },
      { id: 'syrup', name: '시럽 추가', price: 0 },
    ],
  },
]

export const ADMIN_STOCK_MENU_IDS = ['americano-ice', 'americano-hot', 'cafelatte']

/** API 메뉴에 로컬 이미지 붙일 때 사용 (id -> import된 이미지) */
export const MENU_IMAGES = {
  'americano-ice': imgAmericanoIce,
  'americano-hot': imgAmericanoHot,
  cafelatte: imgCafeLatte,
}
