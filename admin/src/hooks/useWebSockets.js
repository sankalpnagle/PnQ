import { useEffect, useState } from "react";
const useWebSocket = (url) => {
  const [jobUpdates, setJobUpdates] = useState([]);
  useEffect(() => {
    const ws = new WebSocket(url);
    ws.onopen = () => {
      console.log("Sidd Connected");
    };
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setJobUpdates((prev) => [
        ...prev.filter((job) => job.jobId !== data.jobId),
        data,
      ]);
    };
    ws.onclose = () => {
      console.log("Tushar Disconnected");
    };
    return () => {
      ws.close();
    };
  }, [url]);
  return jobUpdates;
};
export default useWebSocket;
