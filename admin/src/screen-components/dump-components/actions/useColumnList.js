import { useEffect, useState } from "react";
import axiosInstance from "../../../../axiosConfig";

// Simple in-memory cache
const columnCache = {};

const useColumnList = (mediaType) => {
  const [columnList, setColumnList] = useState({
    printColumns: [],
    onlineColumns: [],
  });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetchColumns = async () => {
      if (columnCache[mediaType]) {
        setColumnList(columnCache[mediaType]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await axiosInstance.get(
          `/dumpColumnList?listType=${mediaType}`
        );
        const data = response.data.responseData.data;

        const newColumnList = {
          printColumns: data || [],
          onlineColumns: data || [],
        };

        columnCache[mediaType] = newColumnList;
        setColumnList(newColumnList);
      } catch (error) {
        console.error("Error fetching columns:", error);
      } finally {
        setLoading(false);
      }
    };

    if (mediaType) {
      fetchColumns();
    }
  }, [mediaType]);

  return {
    data:
      mediaType === "print"
        ? columnList.printColumns
        : columnList.onlineColumns,
    loading,
  };
};

export default useColumnList;
