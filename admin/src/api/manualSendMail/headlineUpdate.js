import axiosInstanceJobServer from "../../../axiosJobServer";

export const findArticlesToUpdate = async (params) => {
  const response = await axiosInstanceJobServer.get("/findArticlesToUpdate", { params });
  return response.data;
};

export const updateHeadline = async (payload) => {
  const response = await axiosInstanceJobServer.put("/updateHeadline", payload);
  return response.data;
};
