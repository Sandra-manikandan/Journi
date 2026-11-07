import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { tripsApi } from "../api/client";
import PageHeader from "../components/PageHeader";
import TripForm from "../components/TripForm";
import { getErrorMessage } from "../utils/format";

function CreateTrip() {
    const navigate = useNavigate();
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (trip) => {
        setSaving(true);
        setError("");

        try {
            const createdTrip = await tripsApi.create(trip);
            navigate(`/trips/${createdTrip.id}`);
        } catch (requestError) {
            setError(getErrorMessage(requestError));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="form-page">
            <PageHeader
                eyebrow="PLAN A TRIP"
                title="New trip"
                subtitle="Add the essentials now. You can fill in stays, places, food, transport, expenses and notes as the plan takes shape."
                backTo="/trips"
                backLabel="Back to my trips"
            />

            <div className="form-layout">
                <div className="form-card">
                    <TripForm
                        onSubmit={handleSubmit}
                        submitting={saving}
                        serverError={error}
                        submitLabel="Create trip"
                    />
                </div>

                <aside className="tips-card">
                    <p className="eyebrow">AFTER YOU CREATE IT</p>
                    <h3>Build the trip one piece at a time</h3>

                    <ul className="tips-list">
                        <li>
                            <span>01</span>
                            Add your stay and booking details.
                        </li>
                        <li>
                            <span>02</span>
                            Collect the places you want to visit.
                        </li>
                        <li>
                            <span>03</span>
                            Note food stops and transport.
                        </li>
                        <li>
                            <span>04</span>
                            Mark it a success later to open its journal.
                        </li>
                    </ul>

                    <p className="tips-note">
                        Journi keeps each account&apos;s trips completely separate.
                    </p>
                </aside>
            </div>
        </div>
    );
}

export default CreateTrip;
