import { Link } from "react-router-dom";

function Trips() {
    return (
        <div className="page">
            <h1>My Trips</h1>

            <Link to="/create-trip" className="button">
                + Create New Trip
            </Link>

            <div className="trip-card">
                <h2>Goa Trip</h2>

                <p>20 Sep - 25 Sep</p>

                <Link to="/trips/1">
                    View Trip →
                </Link>
            </div>

            <br />

            <Link to="/">
                ← Back to Home
            </Link>
        </div>
    );
}

export default Trips;