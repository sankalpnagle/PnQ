import { useEffect, useState } from "react";
import axiosInstance from "../../../../axiosConfig";

const useExistingCluster = (clientId) => {
  const [existingCluster, setExistingCluster] = useState({
    online: "",
    print: "",
  });

  useEffect(() => {
    const fetchCluster = async () => {
      try {
        const response = await axiosInstance.get(
          `/clientSettings?clientId=${clientId}`
        );
        const data = response.data.responseData.data;
        let clientInfo = data?.clientInfo;
        setExistingCluster({
          online: clientInfo?.onlineCluster,
          print: clientInfo?.printCluster,
        });
      } catch (error) {
        console.error(`Error while fetching cluster ${error.message}`);
      }
    };
    fetchCluster();
  }, [clientId]);

  return { online: existingCluster.online, print: existingCluster.print };
};

export default useExistingCluster;
