import { differenceInDays } from "date-fns";

/**
 * Returns subscription alert information based on the subscription end date.
 * @param {string|Date} subToDate - Subscription end date
 * @returns {object|null} Alert object with severity, color, bg, text or null
 */
const getSubscriptionAlert = (subToDate) => {
    if (!subToDate) return null;
    const today = new Date();
    const endDate = new Date(subToDate);
    const daysRemaining = differenceInDays(endDate, today);

    if (daysRemaining < 0) {
        return {
            severity: "error",
            color: "#dc2626",
            bg: "rgba(220,38,38,0.08)",
            text: `Subscription expired ${Math.abs(daysRemaining)} day(s) ago`,
        };
    }
    if (daysRemaining <= 30) {
        return {
            severity: "error",
            color: "#dc2626",
            bg: "rgba(220,38,38,0.08)",
            text: `Expiring soon — ${daysRemaining} day(s) remaining`,
        };
    }
    if (daysRemaining <= 90) {
        return {
            severity: "warning",
            color: "#ea580c",
            bg: "rgba(234,88,12,0.07)",
            text: `${daysRemaining} day(s) remaining`,
        };
    }
    // Subscription is healthy (more than 90 days) — no warning needed
    return null;
};

export default getSubscriptionAlert;
