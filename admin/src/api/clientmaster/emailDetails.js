import axiosInstance from "../../../axiosConfig";

export const emailDetails = async (clientId) => {
  const response = await axiosInstance.get(
    `/emailDetails?clientId=${clientId}`
  );
  return response;
};

export const updateEmailDetails = async (requestData) => {
  const response = await axiosInstance.post("/updateEmailDetails", requestData);

  return response;
};

export const removeClientEmails = async (clientId, emails = []) => {
  const params = {
    clientId,
    emails: emails.join(","),
  };
  const response = await axiosInstance.delete(`/removeClientEmails`, {
    params,
  });

  return response;
};
