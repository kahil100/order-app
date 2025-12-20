export default function Header({ currentView, onNavigate }) {
  return (
    <header className="header">
      <div className="logo">Beautiful – COZY APP</div>
      <nav className="nav">
        <button 
          className={`nav-btn ${currentView === 'order' ? 'active' : ''}`}
          onClick={() => onNavigate('order')}
        >
          주문하기
        </button>
        <button 
          className={`nav-btn ${currentView === 'admin' ? 'active' : ''}`}
          onClick={() => onNavigate('admin')}
        >
          관리자
        </button>
      </nav>
    </header>
  );
}
