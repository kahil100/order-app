import { useState, useEffect } from 'react';
import './App.css';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import Cart from './components/Cart';
import Admin from './components/Admin';

function App() {
  const [currentView, setCurrentView] = useState('order'); 
  const [cartItems, setCartItems] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);

  // Fetch Data from API
  const fetchMenus = async () => {
    try {
      const response = await fetch('/api/menus');
      if (response.ok) {
        const data = await response.json();
        const mappedData = data.map(item => ({
          ...item,
          quantity: item.stock_quantity // Frontend expects `quantity` for stock
        }));
        setMenuItems(mappedData);
      }
    } catch (error) {
      console.error('Failed to fetch menus:', error);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/orders');
      if (response.ok) {
        const data = await response.json();
        const mappedOrders = data.map(order => ({
            ...order,
            timestamp: new Date(order.ordered_at).toLocaleString(),
            totalAmount: order.total_amount
        }));
        setOrders(mappedOrders);
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    }
  };

  useEffect(() => {
    fetchMenus();
    fetchOrders();
  }, []);

  const handleAddToCart = (product, selectedOptions) => {
    // 1. 현재 재고 확인
    const menuItem = menuItems.find(i => i.id === product.id);
    const currentStock = menuItem ? menuItem.quantity : 0;

    // 2. 이미 장바구니에 담긴 수량 확인
    const cartItemCount = cartItems
      .filter(item => item.id === product.id)
      .reduce((sum, item) => sum + item.quantity, 0);

    // 3. 재고 체크
    if (cartItemCount + 1 > currentStock) {
      alert(`재고가 부족합니다. (현재 재고: ${currentStock}개, 장바구니: ${cartItemCount}개)`);
      return;
    }

    // Calculate Price dynamically based on options
    // product.options is available from backend [{name, price}, ...]
    // selectedOptions is { "Option Name": true, ... }
    let optionPrice = 0;
    if (product.options) {
      product.options.forEach(opt => {
        if (selectedOptions[opt.name]) {
          optionPrice += opt.price;
        }
      });
    }

    const newItemPrice = product.price + optionPrice;
    
    const newItem = {
      ...product,
      options: selectedOptions, // Store selected options object
      pricePerUnit: newItemPrice,
      totalPrice: newItemPrice, 
      quantity: 1,
    };

    setCartItems((prevItems) => {
      // Check for identical item (same ID and same options)
      const existingItemIndex = prevItems.findIndex(
        (item) => {
          if (item.id !== newItem.id) return false;
          // Compare options objects
          const keys1 = Object.keys(item.options).sort();
          const keys2 = Object.keys(newItem.options).sort();
          if (keys1.length !== keys2.length) return false;
          return keys1.every(key => item.options[key] === newItem.options[key]);
        }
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

      if (newQuantity <= 0) {
        return updatedItems.filter((_, i) => i !== index);
      }

      if (delta > 0) {
        const menuItem = menuItems.find(i => i.id === item.id);
        const currentStock = menuItem ? menuItem.quantity : 0;
        
        const otherItemsCount = prevItems
          .filter((it, i) => i !== index && it.id === item.id)
          .reduce((sum, it) => sum + it.quantity, 0);
        
        if (otherItemsCount + newQuantity > currentStock) {
          alert(`재고가 부족합니다. (최대 주문 가능 수량: ${currentStock}개)`);
          return prevItems;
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

  const handleOrder = async () => {
    if (cartItems.length === 0) {
      alert('장바구니에 상품을 담아주세요.');
      return;
    }

    const payload = {
      items: cartItems.map(item => ({
        id: item.id,
        name: item.name,
        quantity: item.quantity,
        options: item.options,
        price: item.pricePerUnit,
        totalPrice: item.totalPrice
      })),
      totalAmount: cartItems.reduce((sum, item) => sum + item.totalPrice, 0)
    };

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        alert('주문이 접수되었습니다!');
        setCartItems([]);
        fetchMenus();
        fetchOrders();
      } else {
        const err = await response.json();
        alert(`주문 실패: ${err.error}`);
      }
    } catch (error) {
      console.error('Order failed:', error);
      alert('주문 처리 중 오류가 발생했습니다.');
    }
  };

  const handleUpdateInventory = async (id, delta) => {
    try {
      const response = await fetch(`/api/menus/${id}/stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delta }),
      });

      if (response.ok) {
        fetchMenus(); 
      } else {
        alert('재고 수정 실패');
      }
    } catch (error) {
      console.error('Failed to update inventory:', error);
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        fetchOrders(); 
      } else {
        alert('상태 변경 실패');
      }
    } catch (error) {
      console.error('Failed to update status:', error);
    }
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
              {menuItems.map((product) => {
                 const isSoldOut = product.quantity <= 0;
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
          inventory={menuItems} 
          onUpdateInventory={handleUpdateInventory}
          orders={orders}
          onUpdateOrderStatus={handleUpdateOrderStatus}
        />
      )}
    </div>
  );
}

export default App;
