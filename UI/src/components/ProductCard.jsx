import { useState } from 'react';

export default function ProductCard({ product, onAddToCart, isSoldOut }) {
  const [options, setOptions] = useState({
    shot: false,
    syrup: false,
  });

  const handleOptionChange = (e) => {
    const { name, checked } = e.target;
    setOptions((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  const handleAddToCart = () => {
    if (isSoldOut) return;
    onAddToCart(product, options);
    // 옵션 초기화
    setOptions({ shot: false, syrup: false });
  };

  return (
    <div className={`product-card ${isSoldOut ? 'sold-out-card' : ''}`}>
      <div className="product-image-container">
        <img src={product.image} alt={product.name} className="product-image" />
        {isSoldOut && <div className="sold-out-overlay">SOLD OUT</div>}
      </div>
      <h3 className="product-name">{product.name}</h3>
      <p className="product-price">{product.price.toLocaleString()}원</p>
      <p className="product-desc">{product.description}</p>
      
      <div className="product-options">
        <label>
          <input
            type="checkbox"
            name="shot"
            checked={options.shot}
            onChange={handleOptionChange}
            disabled={isSoldOut}
          />
          샷 추가 (+500원)
        </label>
        <label>
          <input
            type="checkbox"
            name="syrup"
            checked={options.syrup}
            onChange={handleOptionChange}
            disabled={isSoldOut}
          />
          시럽 추가 (+0원)
        </label>
      </div>

      <button 
        className="add-btn" 
        onClick={handleAddToCart}
        disabled={isSoldOut}
      >
        {isSoldOut ? '품절' : '담기'}
      </button>
    </div>
  );
}
