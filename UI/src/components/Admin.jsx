import { useState } from 'react';

export default function Admin({ inventory, onUpdateInventory, orders, onUpdateOrderStatus }) {
  // 대시보드 통계 계산
  const stats = {
    total: orders.length,
    received: orders.filter(o => o.status === '주문 접수').length,
    preparing: orders.filter(o => o.status === '제조 중').length,
    completed: orders.filter(o => o.status === '제조 완료').length,
  };

  return (
    <div className="admin-container">
      {/* 1. 관리자 대시보드 */}
      <section className="admin-section dashboard-section">
        <h3>관리자 대시보드</h3>
        <div className="dashboard-stats">
          <div className="stat-item">
            <span className="stat-label">총 주문</span>
            <span className="stat-value">{stats.total}</span>
          </div>
          <div className="stat-divider">/</div>
          <div className="stat-item">
            <span className="stat-label">주문 접수</span>
            <span className="stat-value">{stats.received}</span>
          </div>
          <div className="stat-divider">/</div>
          <div className="stat-item">
            <span className="stat-label">제조 중</span>
            <span className="stat-value">{stats.preparing}</span>
          </div>
          <div className="stat-divider">/</div>
          <div className="stat-item">
            <span className="stat-label">제조 완료</span>
            <span className="stat-value">{stats.completed}</span>
          </div>
        </div>
      </section>

      {/* 2. 재고 현황 */}
      <section className="admin-section inventory-section">
        <h3>재고 현황</h3>
        <div className="inventory-grid">
          {inventory.map((item) => {
            let statusText = '정상';
            let statusClass = 'normal';
            if (item.quantity === 0) {
              statusText = '품절';
              statusClass = 'sold-out';
            } else if (item.quantity < 5) {
              statusText = '주의';
              statusClass = 'warning';
            }

            return (
              <div key={item.id} className={`inventory-card ${statusClass}`}>
                <h4 className="inv-name">{item.name}</h4>
                <div className="inv-status-badge">{statusText}</div>
                <div className="inv-quantity">
                  <span className="qty-count">{item.quantity !== undefined ? item.quantity : item.stock_quantity}개</span>
                  <div className="qty-controls">
                    <button onClick={() => onUpdateInventory(item.id, -1)}>-</button>
                    <button onClick={() => onUpdateInventory(item.id, 1)}>+</button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. 주문 현황 */}
      <section className="admin-section order-section">
        <h3>주문 현황</h3>
        <div className="order-list">
          {orders.length === 0 ? (
            <p className="no-orders">접수된 주문이 없습니다.</p>
          ) : (
            orders.map((order) => (
              <div key={order.id} className="order-card">
                <div className="order-header">
                  <span className="order-time">{order.timestamp}</span>
                  <span className={`order-status status-${order.status === '주문 접수' ? 'received' : order.status === '제조 중' ? 'preparing' : 'completed'}`}>
                    {order.status}
                  </span>
                </div>
                <div className="order-items">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="order-item-line">
                      {item.name} ({item.options.shot ? '샷추가 ' : ''}{item.options.syrup ? '시럽추가' : ''}) x {item.quantity}
                    </div>
                  ))}
                </div>
                <div className="order-footer">
                  <span className="order-total">{order.totalAmount.toLocaleString()}원</span>
                  {order.status === '주문 접수' && (
                    <button 
                      className="status-btn btn-start"
                      onClick={() => onUpdateOrderStatus(order.id, '제조 중')}
                    >
                      제조 시작
                    </button>
                  )}
                  {order.status === '제조 중' && (
                    <button 
                      className="status-btn btn-complete"
                      onClick={() => onUpdateOrderStatus(order.id, '제조 완료')}
                    >
                      제조 완료
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

