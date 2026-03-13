import axiosInstance from "../../../axiosConfig";

export const getWhatsAppSchedule = async () => {
  const response = await axiosInstance.get("/whatsappScheduler");
  return response.data.responseData.data || [];
};

export const getWhatsAppScheduleByClientId = async (clientId) => {
  const response = await axiosInstance.get(
    `/whatsappSchedulerByClientId?clientId=${clientId}`
  );
  // API returns the same shape as the list — a single object (or first item)
  return response.data.responseData.data?.[0] || response.data.responseData.data || null;
};

export const deleteWhatsAppSchedule = async (id) => {
  const response = await axiosInstance.delete(`/whatsappScheduler/${id}`);
  return response.data;
};

export const getUsersForClient = async (clientId) => {
  const response = await axiosInstance.get(
    `/getUserForClient?clientId=${clientId}`
  );
  return response.data.responseData.data || [];
};

export const addWhatsAppSchedule = async (data) => {
  const response = await axiosInstance.post("/addWhatsappSchedule", data);
  return response.data.data.message;
};

export const updateWhatsAppSchedule = async (data) => {
  const response = await axiosInstance.post(`/updateWhatsappSchedule`, data);
  return response.data.processStatus.message;
};

