import { useState, useEffect } from 'react';

export default function ProductCard({ product, onAddToCart, isSoldOut }) {
  // product.options = [{id, name, price}, ...] from backend
  const [selectedOptions, setSelectedOptions] = useState({});

  // Initialize options state based on available options
  // e.g. { "샷 추가": false, "시럽 추가": false }
  // or store by ID { 1: false, 2: false }
  // Let's use name for compatibility with existing Cart/Order logic for now, 
  // or better, map IDs. 
  // The existing Cart logic expects `options` object like { shot: true/false, syrup: true/false }.
  // But now options are dynamic.
  // We need to refactor Cart to handle dynamic options or map them.
  // For simplicity and to match the "Dynamic Options" requirement, let's store selected option IDs or names.
  
  // Let's stick to the previous pattern for now but made dynamic:
  // selectedOptions = { [optionName]: boolean }
  
  // But wait, the previous logic was specific to 'shot' and 'syrup' keys.
  // We should adapt `handleOptionChange` to be generic.

  const handleOptionChange = (optionName, checked) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [optionName]: checked,
    }));
  };

  const handleAddToCart = () => {
    if (isSoldOut) return;
    
    // Convert selectedOptions to the format expected by App.jsx/Cart.jsx
    // Previously: { shot: boolean, syrup: boolean }
    // Now: { "샷 추가": boolean, "시럽 추가": boolean } 
    // We need to ensure App.jsx handles this. 
    // Actually, App.jsx just passes `options` object around and Cart.jsx displays it.
    // Cart.jsx looked like: {item.options.shot && ...}
    // We need to update Cart.jsx too to iterate over keys.
    
    onAddToCart(product, selectedOptions);
    
    // Reset
    setSelectedOptions({});
  };

  // Determine available options from product data
  const availableOptions = product.options || [];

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
        {availableOptions.map(opt => (
          <label key={opt.id}>
            <input
              type="checkbox"
              checked={!!selectedOptions[opt.name]} // Use name as key for now
              onChange={(e) => handleOptionChange(opt.name, e.target.checked)}
              disabled={isSoldOut}
            />
            {opt.name} (+{opt.price}원)
          </label>
        ))}
        {availableOptions.length === 0 && <span style={{color:'#aaa', fontSize:'12px'}}>옵션 없음</span>}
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
