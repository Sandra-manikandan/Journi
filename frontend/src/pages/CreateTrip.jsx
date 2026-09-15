import { useState } from "react";
import { useNavigate } from "react-router-dom";

function CreateTrip() {

    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [destination, setDestination] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [budget, setBudget] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {

        e.preventDefault();

        setLoading(true);
        setError("");

        const trip = {
            name: name,
            destination: destination,
            startDate: startDate,
            endDate: endDate,
            budget: Number(budget)
        };

        try {

            const response = await fetch(
                "http://localhost:8080/api/trips",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(trip)
                }
            );

            if (!response.ok) {
                throw new Error("Failed to create trip");
            }

            const data = await response.json();

            console.log("Trip created:", data);

            navigate("/trips");

        } catch (error) {

            console.error(error);

            setError("Could not create trip. Please try again.");

        } finally {

            setLoading(false);

        }
    };

    return (
        <div className="create-page">

            <div className="form-container">

                <div className="form-header">
                    <p className="eyebrow">PLAN SOMETHING BEAUTIFUL</p>

                    <h1>Create a trip</h1>

                    <p>
                        Add the basic details of your next adventure.
                    </p>
                </div>

                {error && (
                    <p className="error-message">
                        {error}
                    </p>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="form-group">
                        <label>Trip name</label>

                        <input
                            type="text"
                            placeholder="Goa Trip"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Destination</label>

                        <input
                            type="text"
                            placeholder="Goa, India"
                            value={destination}
                            onChange={(e) => setDestination(e.target.value)}
                            required
                        />
                    </div>

                    <div className="date-row">

                        <div className="form-group">
                            <label>Start date</label>

                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>End date</label>

                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                required
                            />
                        </div>

                    </div>

                    <div className="form-group">
                        <label>Budget</label>

                        <input
                            type="number"
                            placeholder="15000"
                            value={budget}
                            onChange={(e) => setBudget(e.target.value)}
                            min="0"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="create-button"
                        disabled={loading}
                    >
                        {loading ? "Creating..." : "Create Trip →"}
                    </button>

                </form>

                <button
                    className="back-button"
                    onClick={() => navigate("/trips")}
                >
                    ← Back to My Trips
                </button>

            </div>

        </div>
    );
}

export default CreateTrip;