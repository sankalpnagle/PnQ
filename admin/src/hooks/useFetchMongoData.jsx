// import { useEffect, useState } from "react";
// import axiosInstance from "../../axiosConfig";

// const useFetchMongoData = (endpoint) => {
//   const [data, setData] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const res = await axiosInstance.get(endpoint);
//         setData(res.data);
//       } catch (error) {
//         setError(error.message || "An error occurred");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchData();
//   }, [endpoint]);

//   return { data, loading, error };
// };

// export default useFetchMongoData;

// hooks/useFetchMongoData.ts
import useSWR from "swr";
import axiosInstance from "../../axiosConfig";

const fetcher = (url) => axiosInstance.get(url).then((res) => res.data);

const useFetchMongoData = (endpoint, shouldFetch = true) => {
  const { data, error, isLoading } = useSWR(
    shouldFetch ? endpoint : null,
    fetcher
  );

  return {
    data,
    loading: isLoading,
    error: error?.message || null,
  };
};

export default useFetchMongoData;
