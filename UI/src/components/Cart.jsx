export default function Cart({ items, totalAmount, onOrder, onQuantityChange }) {
  return (
    <div className="cart-container">
      <h3>장바구니</h3>
      <div className="cart-content">
        <div className="cart-items-column">
          {items.length === 0 ? (
            <p className="empty-cart">장바구니가 비어있습니다.</p>
          ) : (
            <ul className="cart-list">
              {items.map((item, index) => (
                <li key={index} className="cart-item">
                  <span className="item-name">
                    {item.name} 
                    <span className="item-options">
                      {/* Dynamic Option Rendering */}
                      {Object.entries(item.options).map(([optName, isChecked]) => (
                        isChecked && <span key={optName}> / {optName}</span>
                      ))}
                    </span>
                  </span>
                  <div className="item-quantity-control">
                    <button 
                      className="quantity-btn" 
                      onClick={() => onQuantityChange(index, -1)}
                      aria-label="Decrease quantity"
                    >
                      -
                    </button>
                    <span className="item-quantity">{item.quantity}</span>
                    <button 
                      className="quantity-btn" 
                      onClick={() => onQuantityChange(index, 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <span className="item-price">{item.totalPrice.toLocaleString()}원</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="cart-summary-column">
          <div className="total-amount">
            총 금액 <span className="amount">{totalAmount.toLocaleString()}원</span>
          </div>
          <button className="order-btn" onClick={onOrder}>
            주문하기
          </button>
        </div>
      </div>
    </div>
  );
}
