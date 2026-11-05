const currencyFormatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
});

const numberFormatter = new Intl.NumberFormat("en-IN");

export function formatCurrency(value) {
    const amount = Number(value ?? 0);
    return currencyFormatter.format(Number.isFinite(amount) ? amount : 0);
}

export function formatNumber(value) {
    const amount = Number(value ?? 0);
    return numberFormatter.format(Number.isFinite(amount) ? amount : 0);
}

export function formatEntryFee(value) {
    const fee = Number(value ?? 0);
    return fee <= 0 ? "Free" : formatCurrency(fee);
}

function parseDate(value) {
    if (!value) {
        return null;
    }

    if (value instanceof Date) {
        return Number.isNaN(value.getTime()) ? null : value;
    }

    const isoDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value));

    if (isoDate) {
        return new Date(
            Number(isoDate[1]),
            Number(isoDate[2]) - 1,
            Number(isoDate[3])
        );
    }

    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatDate(value, options = {}) {
    const date = parseDate(value);

    if (!date) {
        return "—";
    }

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        ...options
    });
}

export function formatDateRange(startDate, endDate) {
    if (!startDate && !endDate) {
        return "Dates not set";
    }

    if (!endDate) {
        return formatDate(startDate);
    }

    if (!startDate) {
        return formatDate(endDate);
    }

    return `${formatDate(startDate)} — ${formatDate(endDate)}`;
}

export function getDurationDays(startDate, endDate) {
    const start = parseDate(startDate);
    const end = parseDate(endDate);

    if (!start || !end || end < start) {
        return 0;
    }

    const oneDay = 1000 * 60 * 60 * 24;
    return Math.round((end - start) / oneDay) + 1;
}

export function getNights(checkInDate, checkOutDate) {
    const start = parseDate(checkInDate);
    const end = parseDate(checkOutDate);

    if (!start || !end || end <= start) {
        return 0;
    }

    const oneDay = 1000 * 60 * 60 * 24;
    return Math.round((end - start) / oneDay);
}

export function toNumberOrNull(value) {
    if (value === "" || value === null || value === undefined) {
        return null;
    }

    const number = Number(value);
    return Number.isFinite(number) ? number : null;
}

export function toExternalUrl(value) {
    if (!value) {
        return "";
    }

    return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

export function getErrorMessage(error) {
    return error?.message || "Something went wrong. Please try again.";
}
