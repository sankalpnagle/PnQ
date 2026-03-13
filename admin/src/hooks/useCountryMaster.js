import { useEffect, useState } from "react";

// Module-level cache so the fetch only happens once across all components
let cachedCountries = null;
let fetchPromise = null;

const fetchCountryMaster = async () => {
    if (cachedCountries) return cachedCountries;

    if (!fetchPromise) {
        fetchPromise = fetch("/pnq.countryMaster.json")
            .then((res) => res.json())
            .then((data) => {
                // Extract only countryId and countryName, sort alphabetically
                cachedCountries = data
                    .map((item) => ({
                        countryId: item.countryId,
                        countryName: item.countryName,
                    }))
                    .sort((a, b) => a.countryName.localeCompare(b.countryName));
                return cachedCountries;
            })
            .catch((error) => {
                console.error("Failed to fetch country master:", error);
                fetchPromise = null;
                return [];
            });
    }

    return fetchPromise;
};

const useCountryMaster = () => {
    const [countries, setCountries] = useState(cachedCountries || []);
    const [loading, setLoading] = useState(!cachedCountries);

    useEffect(() => {
        if (cachedCountries) {
            setCountries(cachedCountries);
            setLoading(false);
            return;
        }

        let cancelled = false;

        fetchCountryMaster().then((data) => {
            if (!cancelled) {
                setCountries(data);
                setLoading(false);
            }
        });

        return () => {
            cancelled = true;
        };
    }, []);

    return { countries, loading };
};

export default useCountryMaster;
