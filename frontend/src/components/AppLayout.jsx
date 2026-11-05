import { NavLink, Link, Outlet } from "react-router-dom";

function AppLayout() {
    return (
        <div className="app-shell">
            <aside className="sidebar">
                <Link to="/" className="brand">
                    <span className="brand-mark">✦</span>
                    <span>Journi</span>
                </Link>

                <nav className="sidebar-nav" aria-label="Main navigation">
                    <NavLink
                        to="/"
                        end
                        className={({ isActive }) =>
                            `sidebar-link${isActive ? " active" : ""}`
                        }
                    >
                        <span className="nav-icon">⌂</span>
                        <span>Home</span>
                    </NavLink>

                    <NavLink
                        to="/trips"
                        className={({ isActive }) =>
                            `sidebar-link${isActive ? " active" : ""}`
                        }
                    >
                        <span className="nav-icon">▣</span>
                        <span>My Trips</span>
                    </NavLink>

                    <NavLink
                        to="/create-trip"
                        className={({ isActive }) =>
                            `sidebar-link${isActive ? " active" : ""}`
                        }
                    >
                        <span className="nav-icon">＋</span>
                        <span>Plan a Trip</span>
                    </NavLink>
                </nav>

                <div className="sidebar-quote">
                    <span className="quote-mark">“</span>
                    <p>Travel more.</p>
                    <p>Remember more.</p>
                </div>
            </aside>

            <main className="app-main">
                <Outlet />
            </main>
        </div>
    );
}

export default AppLayout;
