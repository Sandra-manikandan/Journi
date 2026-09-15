import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function Trips() {

    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        fetch("http://localhost:8080/api/trips")

            .then((response) => {

                if (!response.ok) {
                    throw new Error("Failed to fetch trips");
                }

                return response.json();
            })

            .then((data) => {
                setTrips(data);
            })

            .catch((error) => {
                console.error(error);
                setError("Could not load your trips.");
            })

            .finally(() => {
                setLoading(false);
            });

    }, []);

    return (
        <div className="trips-page">

            <div className="trips-header">

                <div>
                    <p className="eyebrow">YOUR JOURNEYS</p>

                    <h1>My Trips</h1>

                    <p className="subtitle">
                        Your adventures, all in one place.
                    </p>
                </div>

                <Link
                    to="/create-trip"
                    className="create-trip-button"
                >
                    + New Trip
                </Link>

            </div>


            {loading && (
                <p className="status-message">
                    Loading your trips...
                </p>
            )}


            {error && (
                <p className="error-message">
                    {error}
                </p>
            )}


            {!loading && !error && trips.length === 0 && (

                <div className="empty-state">

                    <div className="empty-icon">✦</div>

                    <h2>No trips yet</h2>

                    <p>
                        Start planning your first adventure.
                    </p>

                    <Link
                        to="/create-trip"
                        className="create-trip-button"
                    >
                        Create your first trip
                    </Link>

                </div>

            )}


            <div className="trip-grid">

                {trips.map((trip) => (

                    <div className="trip-card" key={trip.id}>

                        <div className="trip-card-top">

                            <span className="trip-number">
                                TRIP {trip.id}
                            </span>

                            <span className="trip-arrow">
                                →
                            </span>

                        </div>

                        <h2>{trip.name}</h2>

                        <p className="destination">
                            📍 {trip.destination}
                        </p>

                        <div className="trip-details">

                            <div>
                                <span>DATES</span>

                                <strong>
                                    {trip.startDate} — {trip.endDate}
                                </strong>
                            </div>

                            <div>
                                <span>BUDGET</span>

                                <strong>
                                    ₹{trip.budget}
                                </strong>
                            </div>

                        </div>

                    </div>

                ))}

            </div>

            <Link
                to="/"
                className="home-link"
            >
                ← Back to Home
            </Link>

        </div>
    );
}

export default Trips;