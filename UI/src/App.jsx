import { useState } from 'react';
import './App.css';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import Cart from './components/Cart';
import Admin from './components/Admin';

function App() {
  const [currentView, setCurrentView] = useState('order'); // 'order' or 'admin'
  const [cartItems, setCartItems] = useState([]);
  
  // 초기 재고 상태 (관리자 화면용) - 모든 메뉴 10개로 초기화 가정
  const [inventory, setInventory] = useState([
    { id: 1, name: '아메리카노(ICE)', quantity: 10 },
    { id: 2, name: '아메리카노(HOT)', quantity: 10 },
    { id: 3, name: '카페라떼', quantity: 10 },
    { id: 4, name: '카푸치노', quantity: 10 },
    { id: 5, name: '바닐라 라떼', quantity: 10 },
    { id: 6, name: '카라멜 마키아또', quantity: 10 },
  ]);

  // 주문 내역 상태 (공유)
  const [orders, setOrders] = useState([]);

  const products = [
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

  const handleAddToCart = (product, options) => {
    // 재고 확인
    const invItem = inventory.find(i => i.id === product.id);
    if (invItem && invItem.quantity <= 0) {
      alert('품절된 상품입니다.');
      return;
    }

    const newItemPrice = product.price + (options.shot ? 500 : 0);
    const newItem = {
      ...product,
      options,
      pricePerUnit: newItemPrice,
      totalPrice: newItemPrice, 
      quantity: 1,
    };

    setCartItems((prevItems) => {
      const existingItemIndex = prevItems.findIndex(
        (item) =>
          item.id === newItem.id &&
          item.options.shot === newItem.options.shot &&
          item.options.syrup === newItem.options.syrup
      );

      if (existingItemIndex !== -1) {
        // 재고 확인 (장바구니에 담긴 수량 + 1 <= 재고량)
        // 여기서는 간단히 하기 위해 장바구니에 담을 때마다 전체 재고를 체크하진 않지만,
        // 실제로는 장바구니 수량도 고려해야 함. 일단 패스.
        const updatedItems = [...prevItems];
        const existingItem = updatedItems[existingItemIndex];
        updatedItems[existingItemIndex] = {
          ...existingItem,
          quantity: existingItem.quantity + 1,
          totalPrice: existingItem.pricePerUnit * (existingItem.quantity + 1),
        };
        return updatedItems;
      } else {
        return [...prevItems, newItem];
      }
    });
  };

  const handleQuantityChange = (index, delta) => {
    setCartItems((prevItems) => {
      const updatedItems = [...prevItems];
      const item = updatedItems[index];
      const newQuantity = item.quantity + delta;

      if (newQuantity <= 0) {
        return updatedItems.filter((_, i) => i !== index);
      }

      updatedItems[index] = {
        ...item,
        quantity: newQuantity,
        totalPrice: item.pricePerUnit * newQuantity,
      };
      return updatedItems;
    });
  };

  const handleOrder = () => {
    if (cartItems.length === 0) {
      alert('장바구니에 상품을 담아주세요.');
      return;
    }

    // 재고 차감 (주문 시점에 차감)
    let isStockEnough = true;
    const newInventory = [...inventory];
    
    // 재고 충분한지 체크
    // (복잡한 로직 생략: 메뉴별 총 수량 집계해서 비교해야 완벽하지만 여기선 단순화)
    
    // 주문 생성
    const newOrder = {
      id: Date.now(),
      items: cartItems,
      totalAmount: cartItems.reduce((sum, item) => sum + item.totalPrice, 0),
      status: '주문 접수',
      timestamp: new Date().toLocaleString(),
    };

    setOrders((prev) => [newOrder, ...prev]); // 최신 주문이 위로
    
    // 재고 감소 로직
    cartItems.forEach(item => {
       const invIndex = newInventory.findIndex(i => i.id === item.id);
       if(invIndex !== -1) {
         newInventory[invIndex].quantity = Math.max(0, newInventory[invIndex].quantity - item.quantity);
       }
    });
    setInventory(newInventory);

    alert('주문이 접수되었습니다!');
    setCartItems([]);
  };

  // 관리자: 재고 수정 핸들러
  const handleUpdateInventory = (id, delta) => {
    setInventory(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        return { ...item, quantity: newQty < 0 ? 0 : newQty };
      }
      return item;
    }));
  };

  // 관리자: 주문 상태 변경 핸들러
  const handleUpdateOrderStatus = (orderId, newStatus) => {
    setOrders(prev => prev.map(order => 
      order.id === orderId ? { ...order, status: newStatus } : order
    ));
  };

  return (
    <div className="app-container">
      <Header 
        currentView={currentView} 
        onNavigate={setCurrentView} 
      />
      
      {currentView === 'order' ? (
        <>
          <main className="main-content">
            <div className="product-grid">
              {products.map((product) => {
                 // 품절 체크
                 const inv = inventory.find(i => i.id === product.id);
                 const isSoldOut = inv && inv.quantity <= 0;
                 return (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={handleAddToCart}
                    isSoldOut={isSoldOut}
                  />
                 );
              })}
            </div>
          </main>

          <Cart 
            items={cartItems} 
            totalAmount={cartItems.reduce((sum, item) => sum + item.totalPrice, 0)} 
            onOrder={handleOrder}
            onQuantityChange={handleQuantityChange}
          />
        </>
      ) : (
        <Admin 
          inventory={inventory}
          onUpdateInventory={handleUpdateInventory}
          orders={orders}
          onUpdateOrderStatus={handleUpdateOrderStatus}
        />
      )}
    </div>
  );
}

export default App;
