import { useState } from "react";
import { useNavigate } from "react-router-dom";

function CreateTrip() {
    const navigate = useNavigate();

    const [tripName, setTripName] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [description, setDescription] = useState("");

    function handleSubmit(e) {
        e.preventDefault();

        console.log("Trip Created:");
        console.log({
            tripName,
            startDate,
            endDate,
            description,
        });

        navigate("/trips/1");
    }

    return (
        <div className="page">
            <h1>Create Trip</h1>

            <form onSubmit={handleSubmit} className="trip-form">

                <label>Trip Name</label>

                <input
                    type="text"
                    placeholder="Goa Trip"
                    value={tripName}
                    onChange={(e) => setTripName(e.target.value)}
                />

                <label>Start Date</label>

                <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                />

                <label>End Date</label>

                <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                />

                <label>Description</label>

                <textarea
                    placeholder="Tell something about your trip..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />

                <button type="submit" className="button">
                    Create Trip
                </button>

            </form>

            <br />

            <Link to="/trips">
                ← Back to My Trips
            </Link>
        </div>
    );
}

export default CreateTrip;