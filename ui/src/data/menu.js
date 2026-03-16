import imgAmericanoIce from '../assets/menu/americano-ice.svg'
import imgAmericanoHot from '../assets/menu/americano-hot.svg'
import imgCafeLatte from '../assets/menu/cafelatte.svg'
import imgVanillaLatte from '../assets/menu/vanilla-latte.svg'
import imgMocha from '../assets/menu/mocha.svg'
import imgColdBrew from '../assets/menu/coldbrew.svg'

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
  {
    id: 'vanilla-latte',
    name: '바닐라 라떼',
    imageSrc: imgVanillaLatte,
    price: 5500,
    description: '달콤한 바닐라 향이 은은해요.',
    options: [
      { id: 'shot', name: '샷 추가', price: 500 },
      { id: 'syrup', name: '시럽 추가', price: 0 },
    ],
  },
  {
    id: 'mocha',
    name: '카페모카',
    imageSrc: imgMocha,
    price: 5800,
    description: '초코와 커피의 밸런스.',
    options: [
      { id: 'shot', name: '샷 추가', price: 500 },
      { id: 'syrup', name: '시럽 추가', price: 0 },
    ],
  },
  {
    id: 'coldbrew',
    name: '콜드브루',
    imageSrc: imgColdBrew,
    price: 5200,
    description: '부드럽고 진한 풍미.',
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
  'vanilla-latte': imgVanillaLatte,
  mocha: imgMocha,
  coldbrew: imgColdBrew,
}
