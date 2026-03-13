import { useMemo } from "react";

/**
 * useCityStats
 * Extracts city data from tableData and counts articles per city.
 * @param {Array} tableData - The list of articles
 * @returns {Array} - Array of objects { city: string, count: number }
 */
const useCityStats = (tableData) => {
    const cityStats = useMemo(() => {
        if (!tableData || !tableData.length) return [];

        const stats = {};

        tableData.forEach((item) => {
            const city = item?.uploadInfo?.city;
            if (city) {
                stats[city] = (stats[city] || 0) + 1;
            }
        });

        return Object.entries(stats).map(([city, count]) => ({
            city,
            count,
        })).sort((a, b) => b.count - a.count); // Sort by count descending
    }, [tableData]);

    return cityStats;
};

export default useCityStats;
