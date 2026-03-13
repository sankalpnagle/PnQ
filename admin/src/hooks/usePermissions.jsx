import { useEffect, useState } from "react";
import axiosInstance from "../../axiosConfig";

// ✅ simple in-memory cache shared by all hook calls
const permissionsCache = new Map();

const usePermissions = (screenId) => {
  const [buttonsPermission, setButtonsPermission] = useState(
    () => permissionsCache.get(screenId) || null
  );
  const [loading, setLoading] = useState(
    () => !permissionsCache.has(screenId) // if not cached, we’ll fetch
  );
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    // already cached → no API call, not loading
    if (permissionsCache.has(screenId)) {
      setButtonsPermission(permissionsCache.get(screenId));
      setLoading(false);
      return;
    }

    const fetchPermission = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await axiosInstance.get(
          `/buttonsPermissions?screenId=${screenId}`
        );

        if (response.data.responseData.statusCode === 1) {
          const data = response.data.responseData.data;
          permissionsCache.set(screenId, data); // cache result
          if (!cancelled) setButtonsPermission(data);
        }
      } catch (err) {
        if (!cancelled) setError(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchPermission();
    return () => {
      cancelled = true;
    };
  }, [screenId]);
  return { buttonsPermission, loading, error };
};

export default usePermissions;
