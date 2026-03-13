import axiosInstance from "../../../axiosConfig";

export const addUser = async (user) => {
  const response = await axiosInstance.post("/addUser", user);
  return response.data.processStatus;
};

export const getUserData = async (params) => {
  const response = await axiosInstance.get("/getUserData", { params });
  return response.data.responseData.data;
};

export const updateUser = async (user) => {
  const response = await axiosInstance.post("/updateUser", user);
  return response.data.processStatus;
};

export const usersMasterList = async (params) => {
  const response = await axiosInstance.get("/usersMasterList", { params });
  return response.data.responseData.data;
};
