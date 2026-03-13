import { useEffect, useState, useCallback } from "react";
import axiosInstance from "../../../../axiosConfig";
import { format } from "date-fns";
import _ from "lodash";

const useDebouncedUsers = (fromDate, toDate, endpoint) => {
  const [usersData, setUsersData] = useState([]);

  const fetchUsersData = async () => {
    try {
      const onlineParams = {
        fromDate: format(fromDate, "yyyy-MM-dd hh:mm"),
        toDate: format(toDate, "yyyy-MM-dd hh:mm"),
      };
      const printParams = {
        fromDate: format(fromDate, "yyyy-MM-dd"),
        toDate: format(toDate, "yyyy-MM-dd"),
      };
      const params =
        endpoint === "/qc1UserListOnline" ? onlineParams : printParams;
      const { data } = await axiosInstance.get(endpoint, {
        params,
      });
      setUsersData(data?.responseData?.data?.result || []);
    } catch (error) {
      console.error("Error fetching users:", error);
      setUsersData([]);
    }
  };

  const debouncedFetch = useCallback(_.debounce(fetchUsersData, 1000), [
    fromDate,
    toDate,
  ]);

  useEffect(() => {
    debouncedFetch();

    return () => {
      debouncedFetch.cancel();
    };
  }, [debouncedFetch]);

  return usersData;
};

export default useDebouncedUsers;
