import { useEffect, useState } from "react";
import axiosInstanceJobServer from "../../../../axiosJobServer";

// In-memory cache outside the hook
let cachedClients = null;

const useClients = () => {
  const [states, setStates] = useState({
    data: [],
    loading: false,
    error: null,
  });

  useEffect(() => {
    const fetchActiveClients = async () => {
      if (cachedClients) {
        // Use cached data
        setStates({
          data: cachedClients,
          loading: false,
          error: null,
        });
        return;
      }

      setStates((prev) => ({
        ...prev,
        loading: true,
      }));

      try {
        const response = await axiosInstanceJobServer.get(
          `/activeMailerClients`
        );
        cachedClients = response.data.result;
        setStates({
          data: response.data.result || [],
          loading: false,
          error: null,
        });
      } catch (error) {
        setStates({
          data: [],
          loading: false,
          error: "Error while fetching clients.",
        });
      }
    };

    fetchActiveClients();
  }, []);

  return states;
};

export default useClients;
