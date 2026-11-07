import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

function AppLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/login", { replace: true });
    };

    return (
        <div className="app-shell">
            <header className="topbar">
                <div className="topbar-inner">
                    <Link to="/trips" className="topbar-brand">
                        <span className="brand-mark" aria-hidden="true">✦</span>
                        <span>Journi</span>
                    </Link>

                    <nav className="topnav" aria-label="Main navigation">
                        <NavLink
                            to="/trips"
                            end
                            className={({ isActive }) =>
                                `topnav-link${isActive ? " active" : ""}`
                            }
                        >
                            My Trips
                        </NavLink>

                        <NavLink
                            to="/trips/new"
                            className={({ isActive }) =>
                                `topnav-link${isActive ? " active" : ""}`
                            }
                        >
                            + Plan a Trip
                        </NavLink>
                    </nav>

                    <div className="topbar-user">
                        <span className="user-chip" title="Signed in">
                            <span aria-hidden="true">✦</span>
                            {user?.username}
                        </span>

                        <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={handleLogout}
                        >
                            Log out
                        </button>
                    </div>
                </div>
            </header>

            <main className="app-main">
                <Outlet />
            </main>
        </div>
    );
}

export default AppLayout;
