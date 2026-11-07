import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { tripsApi } from "../api/client";
import PageHeader from "../components/PageHeader";
import TripForm from "../components/TripForm";
import { ErrorBanner, Loading } from "../components/Feedback";
import { getErrorMessage } from "../utils/format";

function EditTrip() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [trip, setTrip] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");

    const loadTrip = useCallback(async () => {
        setLoading(true);
        setLoadError("");

        try {
            const data = await tripsApi.get(id);
            setTrip(data);
        } catch (requestError) {
            setLoadError(getErrorMessage(requestError));
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadTrip();
    }, [loadTrip]);

    const handleSubmit = async (updatedTrip) => {
        setSaving(true);
        setSaveError("");

        try {
            await tripsApi.update(id, updatedTrip);
            navigate(`/trips/${id}`);
        } catch (requestError) {
            setSaveError(getErrorMessage(requestError));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="form-page">
            <PageHeader
                eyebrow="EDIT TRIP"
                title={trip?.name || "Edit trip"}
                subtitle="Update the details, or mark the trip as a success to unlock its journal."
                backTo={`/trips/${id}`}
                backLabel="Back to trip"
            />

            {loading && <Loading label="Loading trip..." />}
            {loadError && <ErrorBanner message={loadError} onRetry={loadTrip} />}

            {!loading && !loadError && trip && (
                <div className="form-layout">
                    <div className="form-card">
                        <TripForm
                            key={trip.id}
                            initialData={trip}
                            onSubmit={handleSubmit}
                            submitting={saving}
                            serverError={saveError}
                            submitLabel="Save changes"
                            cancelTo={`/trips/${id}`}
                        />
                    </div>

                    <aside className="tips-card tips-card-danger">
                        <p className="eyebrow">A SMALL NOTE</p>
                        <h3>Changing details won't erase your plans</h3>
                        <p className="tips-note">
                            Stays, places, food, transport and expenses stay attached
                            to the trip when you change its name, dates, partners or
                            budget. Journal entries stay too.
                        </p>
                    </aside>
                </div>
            )}
        </div>
    );
}

export default EditTrip;
