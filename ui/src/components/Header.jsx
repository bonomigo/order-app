export function Header({ activeTab, onChangeTab }) {
  return (
    <header className="header">
      <div className="header__inner">
        <div className="brand">COZY</div>
        <nav className="tabs" aria-label="메인 탭">
          <button
            type="button"
            className={`tab ${activeTab === 'order' ? 'tab--active' : ''}`}
            onClick={() => onChangeTab('order')}
          >
            주문하기
          </button>
          <button
            type="button"
            className={`tab ${activeTab === 'admin' ? 'tab--active' : ''}`}
            onClick={() => onChangeTab('admin')}
          >
            관리자
          </button>
        </nav>
      </div>
    </header>
  )
}

