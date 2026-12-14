function Layout({ page, onNavigate, selectedTrip, children }) {
    const navigation = [
        { id: 'home', label: 'Home' },
        { id: 'trips', label: 'My Trips' }
    ];

    return (
        <div className="app-layout">
            <aside className="sidebar">
                <div className="brand">
                    HERMES<span>TRIP</span>
                </div>

                <p className="nav-label">Navigation</p>

                <nav aria-label="Main navigation">
                    {navigation.map(item => (
                        <button
                            key={item.id}
                            className={`nav-item ${
                                page === item.id ? 'active' : ''
                            }`}
                            aria-current={
                                page === item.id ? 'page' : undefined
                            }
                            onClick={() => onNavigate(item.id)}
                        >
                            {item.label}
                        </button>
                    ))}

                    <hr />

                    <p className="nav-label">Trip Workspace</p>

                    {[
                        { id: 'overview', label: 'Trip Overview' },
                        { id: 'itinerary', label: 'Itinerary' },
                        { id: 'expenses', label: 'Expenses' },
                        { id: 'budget', label: 'Budget' }
                    ].map(item => (
                        <button
                            key={item.id}
                            className={`nav-item ${
                                page === item.id ? 'active' : ''
                            }`}
                            aria-current={
                                page === item.id ? 'page' : undefined
                            }
                            disabled={!selectedTrip}
                            onClick={() => onNavigate(item.id)}
                        >
                            {item.label}
                        </button>
                    ))}
                </nav>
            </aside>

            <div className="main-workspace">
                <header className="topbar">
                    COMMAND CENTER / {page.toUpperCase()}
                </header>

                <main className="page-content">
                    {children}
                </main>

                <footer className="app-footer">
                    HERMESTRIP EXPEDITION SYSTEMS
                </footer>
            </div>
        </div>
    );
}

export default Layout;
