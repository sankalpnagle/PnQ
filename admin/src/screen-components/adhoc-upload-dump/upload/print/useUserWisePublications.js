import { useEffect, useState } from "react";
import { getUserWisePub } from "../../../../api/adhocUploadDump/upload/print";

// simple cache store in memory
let cachedPublications = null;

const useUserWisePublications = () => {
  const [details, setDetails] = useState({
    loading: true,
    data: [],
  });

  useEffect(() => {
    const fetchData = async () => {
      // if already cached, use that
      if (cachedPublications) {
        setDetails({ loading: false, data: cachedPublications });
        return;
      }

      try {
        setDetails((prev) => ({ ...prev, loading: true }));
        const response = await getUserWisePub();
        cachedPublications = response; // cache it
        setDetails({ loading: false, data: response });
      } catch (err) {
        setDetails({ loading: false, data: [] });
        console.error("Error fetching publications:", err);
      }
    };

    fetchData();
  }, []);

  return details;
};

export default useUserWisePublications;
