const BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:8080/api").replace(/\/$/, "");

async function request(path, options = {}) {
    const { headers, ...rest } = options;

    const response = await fetch(`${BASE_URL}${path}`, {
        ...rest,
        headers: {
            "Content-Type": "application/json",
            ...(headers || {})
        }
    });

    if (response.status === 204) {
        return null;
    }

    const text = await response.text();
    let data = null;

    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = null;
        }
    }

    if (!response.ok) {
        const error = new Error(
            data?.message || `Something went wrong (${response.status}).`
        );

        error.status = response.status;
        error.fieldErrors = data?.errors || null;

        throw error;
    }

    return data;
}

function createSectionApi(path, itemPath) {
    return {
        list: (tripId) => request(`/trips/${tripId}/${path}`),

        create: (tripId, payload) =>
            request(`/trips/${tripId}/${path}`, {
                method: "POST",
                body: JSON.stringify(payload)
            }),

        update: (id, payload) =>
            request(`/${itemPath}/${id}`, {
                method: "PUT",
                body: JSON.stringify(payload)
            }),

        remove: (id) =>
            request(`/${itemPath}/${id}`, {
                method: "DELETE"
            })
    };
}

export const tripsApi = {
    list: () => request("/trips"),
    get: (id) => request(`/trips/${id}`),
    summary: (id) => request(`/trips/${id}/summary`),

    create: (payload) =>
        request("/trips", {
            method: "POST",
            body: JSON.stringify(payload)
        }),

    update: (id, payload) =>
        request(`/trips/${id}`, {
            method: "PUT",
            body: JSON.stringify(payload)
        }),

    remove: (id) =>
        request(`/trips/${id}`, {
            method: "DELETE"
        })
};

export const staysApi = createSectionApi("stays", "stays");
export const placesApi = createSectionApi("places", "places");
export const foodApi = createSectionApi("food", "food");
export const transportApi = createSectionApi("transport", "transport");
export const expensesApi = createSectionApi("expenses", "expenses");
export const notesApi = createSectionApi("notes", "notes");

export { BASE_URL };
