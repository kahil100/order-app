export const products = [
  {
    id: 1,
    name: '아메리카노(ICE)',
    price: 4000,
    description: '시원하고 깔끔한 아이스 아메리카노',
    image: 'https://images.unsplash.com/photo-1517959105821-eaf2591984ca?q=80&w=500&auto=format&fit=crop'
  },
  {
    id: 2,
    name: '아메리카노(HOT)',
    price: 4000,
    description: '따뜻하고 깊은 풍미의 핫 아메리카노',
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=500&auto=format&fit=crop'
  },
  {
    id: 3,
    name: '카페라떼',
    price: 5000,
    description: '부드러운 우유와 에스프레소의 조화',
    image: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=500&auto=format&fit=crop'
  },
  {
    id: 4,
    name: '카푸치노',
    price: 5000,
    description: '풍부한 거품을 즐기는 카푸치노',
    image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?q=80&w=500&auto=format&fit=crop'
  },
  {
    id: 5,
    name: '바닐라 라떼',
    price: 5500,
    description: '달콤한 바닐라 향이 가득한 라떼',
    image: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?q=80&w=500&auto=format&fit=crop'
  },
  {
    id: 6,
    name: '카라멜 마키아또',
    price: 5500,
    description: '달콤한 카라멜 소스와 우유의 만남',
    image: 'https://images.unsplash.com/photo-1600093463592-8e36ae95ef56?q=80&w=500&auto=format&fit=crop'
  }
];

export const initialInventory = products.map(product => ({
  id: product.id,
  name: product.name,
  quantity: 10 // 초기 재고 10개
}));

