import { Link, useParams } from "react-router-dom";

function TripDetails() {
    const { id } = useParams();

    return (
        <div className="page">
            <h1>Trip Details</h1>

            <div className="trip-card">
                <h2>Goa Trip</h2>

                <p>
                    <strong>Trip ID:</strong> {id}
                </p>

                <p>
                    <strong>Start Date:</strong> 20 September
                </p>

                <p>
                    <strong>End Date:</strong> 25 September
                </p>

                <p>
                    <strong>Description:</strong>
                    <br />
                    A fun trip to Goa with friends.
                </p>
            </div>

            <Link to="/trips">
                ← Back to My Trips
            </Link>
        </div>
    );
}

export default TripDetails;