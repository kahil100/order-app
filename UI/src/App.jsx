import { useState, useEffect } from 'react';
import './App.css';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import Cart from './components/Cart';
import Admin from './components/Admin';
import { products, initialInventory } from './data/products';

function App() {
  const [currentView, setCurrentView] = useState('order'); 
  const [cartItems, setCartItems] = useState([]);
  
  // 로컬 스토리지에서 초기 상태 불러오기
  const [inventory, setInventory] = useState(() => {
    const saved = localStorage.getItem('inventory');
    return saved ? JSON.parse(saved) : initialInventory;
  });

  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem('orders');
    return saved ? JSON.parse(saved) : [];
  });

  // 상태 변경 시 로컬 스토리지 저장
  useEffect(() => {
    localStorage.setItem('inventory', JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem('orders', JSON.stringify(orders));
  }, [orders]);

  const handleAddToCart = (product, options) => {
    // 1. 현재 재고 확인
    const invItem = inventory.find(i => i.id === product.id);
    const currentStock = invItem ? invItem.quantity : 0;

    // 2. 이미 장바구니에 담긴 수량 확인 (옵션 달라도 같은 ID면 재고 공유)
    const cartItemCount = cartItems
      .filter(item => item.id === product.id)
      .reduce((sum, item) => sum + item.quantity, 0);

    // 3. 재고 체크 (현재 재고보다 담으려는 총량이 많으면 안됨)
    if (cartItemCount + 1 > currentStock) {
      alert(`재고가 부족합니다. (현재 재고: ${currentStock}개, 장바구니: ${cartItemCount}개)`);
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

      // 1. 수량 감소 시: 0 이하면 삭제
      if (newQuantity <= 0) {
        return updatedItems.filter((_, i) => i !== index);
      }

      // 2. 수량 증가 시: 재고 체크
      if (delta > 0) {
        const invItem = inventory.find(i => i.id === item.id);
        const currentStock = invItem ? invItem.quantity : 0;
        
        // 해당 상품의 장바구니 전체 수량 계산 (현재 변경하려는 아이템 제외하고 나머지 + 변경될 수량)
        const otherItemsCount = prevItems
          .filter((it, i) => i !== index && it.id === item.id)
          .reduce((sum, it) => sum + it.quantity, 0);
        
        if (otherItemsCount + newQuantity > currentStock) {
          alert(`재고가 부족합니다. (최대 주문 가능 수량: ${currentStock}개)`);
          return prevItems; // 변경 취소
        }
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

    // 최종 재고 재검증 (혹시 관리자가 그 사이 재고를 줄였을 수도 있음)
    for (const item of cartItems) {
      const invItem = inventory.find(i => i.id === item.id);
      const cartTotalQty = cartItems
        .filter(ci => ci.id === item.id)
        .reduce((sum, ci) => sum + ci.quantity, 0);

      if (!invItem || cartTotalQty > invItem.quantity) {
         alert(`'${item.name}' 상품의 재고가 부족하여 주문할 수 없습니다.`);
         return;
      }
    }

    // 주문 생성
    const newOrder = {
      id: Date.now(),
      items: cartItems,
      totalAmount: cartItems.reduce((sum, item) => sum + item.totalPrice, 0),
      status: '주문 접수',
      timestamp: new Date().toLocaleString(),
    };

    setOrders((prev) => [newOrder, ...prev]);
    
    // 재고 차감 로직
    const newInventory = [...inventory];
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

  const handleUpdateInventory = (id, delta) => {
    setInventory(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        return { ...item, quantity: newQty < 0 ? 0 : newQty };
      }
      return item;
    }));
  };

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
