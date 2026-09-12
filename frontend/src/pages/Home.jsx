```jsx
import { Link } from "react-router-dom";
import "../Home.css";

function Home() {
    return (
        <div className="app">

            {/* Sidebar */}
            <aside className="sidebar">

                <div className="logo">
                    <span>✦</span>
                    Journi
                </div>

                <nav>

                    <Link to="/" className="active">
                        ⌂ <span>Home</span>
                    </Link>

                    <Link to="/trips">
                        ▣ <span>My Trips</span>
                    </Link>

                    <Link to="#">
                        ⚙ <span>Settings</span>
                    </Link>

                </nav>

                <div className="sidebar-bottom">
                    <p>Travel more.</p>
                    <p>Remember more.</p>
                </div>

            </aside>


            {/* Main content */}
            <main className="main">

                {/* Top bar */}
                <header className="topbar">

                    <div>
                        <p className="small-title">YOUR JOURNEY</p>
                        <h1>My Trips</h1>
                    </div>

                    <Link to="/create-trip" className="create-btn">
                        + Create Trip
                    </Link>

                </header>


                {/* Welcome */}
                <section className="welcome">

                    <div>
                        <p className="hello">
                            Hello, traveller ✨
                        </p>

                        <h2>
                            Where are you going next?
                        </h2>

                        <p>
                            Keep your trips, places and memories beautifully organized.
                        </p>
                    </div>

                    <div className="travel-icon">
                        ✈
                    </div>

                </section>


                {/* Trips */}
                <section className="trips">

                    <div className="section-heading">
                        <h2>Upcoming trips</h2>
                        <span>3 trips</span>
                    </div>


                    {/* Goa */}
                    <Link to="/trips/1" className="trip-card">

                        <div className="trip-image goa"></div>

                        <div className="trip-info">

                            <h3>Goa Trip</h3>

                            <p>
                                15 Oct 2026 — 18 Oct 2026
                            </p>

                            <p>
                                4 days · ₹15,000 estimated
                            </p>

                        </div>

                        <div className="arrow">
                            →
                        </div>

                    </Link>


                    {/* Munnar */}
                    <Link to="/trips/2" className="trip-card">

                        <div className="trip-image munnar"></div>

                        <div className="trip-info">

                            <h3>Munnar Trip</h3>

                            <p>
                                20 Dec 2026 — 22 Dec 2026
                            </p>

                            <p>
                                3 days · ₹8,000 estimated
                            </p>

                        </div>

                        <div className="arrow">
                            →
                        </div>

                    </Link>


                    {/* Bangalore */}
                    <Link to="/trips/3" className="trip-card">

                        <div className="trip-image bangalore"></div>

                        <div className="trip-info">

                            <h3>Bangalore Trip</h3>

                            <p>
                                10 Jan 2027 — 12 Jan 2027
                            </p>

                            <p>
                                3 days · ₹9,000 estimated
                            </p>

                        </div>

                        <div className="arrow">
                            →
                        </div>

                    </Link>

                </section>

            </main>

        </div>
    );
}

export default Home;
```
