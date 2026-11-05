import { useCallback, useEffect, useState } from "react";
import { getErrorMessage } from "../utils/format";

/**
 * Loads a trip section (stays, places, food, transport, expenses, notes)
 * and exposes a reload function used after create/update/delete.
 */
export default function useTripResource(api, tripId) {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const load = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await api.list(tripId);
            setItems(Array.isArray(data) ? data : []);
        } catch (requestError) {
            setError(getErrorMessage(requestError));
        } finally {
            setLoading(false);
        }
    }, [api, tripId]);

    useEffect(() => {
        load();
    }, [load]);

    return {
        items,
        loading,
        error,
        reload: load,
        setItems
    };
}
