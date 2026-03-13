import { useEffect, useState } from "react";
import axiosInstance from "../../axiosConfig";

/**
 * Hook to fetch country IDs assigned to a client using the clientWiseCountries API.
 * The API returns an array of countryIds (e.g. [91, 1, 44]).
 *
 * @param {string} clientId - The selected client ID
 * @returns {{ clientCountryIds: Array, loading: boolean }}
 */
const useClientCountries = (clientId) => {
    const [clientCountryIds, setClientCountryIds] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!clientId) {
            setClientCountryIds([]);
            return;
        }

        let cancelled = false;
        const fetchClientCountries = async () => {
            setLoading(true);
            try {
                const response = await axiosInstance.get("/clientWiseCountries", {
                    params: { clientId },
                });
                const ids = response?.data?.responseData?.data || [];
                if (!cancelled) {
                    setClientCountryIds(ids);
                }
            } catch (error) {
                console.error("Failed to fetch client countries:", error);
                if (!cancelled) {
                    setClientCountryIds([]);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchClientCountries();

        return () => {
            cancelled = true;
        };
    }, [clientId]);

    return {
        clientCountryIds,
        loading,
    };
};

export default useClientCountries;
