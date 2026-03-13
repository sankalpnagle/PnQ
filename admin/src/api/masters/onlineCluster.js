import axiosInstance from "../../../axiosConfig";

// Fetch online cluster master
export const getOnlineClusterMaster = async (text) => {
  const params = {
    clusterType: "online",
  };
  if (text) {
    params.searchText = text;
  }

  const response = await axiosInstance.get("/clusterMaster", { params });
  if (response.data.apiStatus.statusCode === 1) {
    return response.data.responseData.data || [];
  } else {
    return response.data.apiStatus.message;
  }
};

//Delete online clusters
export const deleteOnlineClusters = async (clusterIds) => {
  const params = {
    clusterIds: clusterIds.join(","),
  };

  const response = await axiosInstance.delete("/deleteCluster", { params });
  return response.data;
};

export const getClusterDetails = async (type, clusterId) => {
  const params = { clusterType: type, clusterId };
  const response = await axiosInstance.get("/clusterDetails", { params });
  return response.data.responseData.data;
};

export const createCluster = async (type, name, data) => {
  const requestData = {
    clusterType: type,
    clusterName: name,
    ...(type === "print"
      ? { printClusterData: data }
      : { publicationList: data }),
  };

  const response = await axiosInstance.post("/createCluster", requestData);
  return response.data;
};

export const updateOnlineCluster = async ({
  clusterId,
  clusterName,
  initialState,
  selectedPublications,
}) => {
  const requestData = {
    clusterType: "online",
    clusterId,
  };

  // Name change
  if (initialState.clusterName !== clusterName) {
    requestData.clusterName = clusterName;
  }

  // Detect added/removed publications
  const initialIds = initialState.publicationList.map((pub) => pub.id);
  const selectedIds = selectedPublications.map((pub) => pub.publicationId);

  const removed = initialIds.filter((id) => !selectedIds.includes(id));
  const added = selectedIds.filter((id) => !initialIds.includes(id));

  if (removed.length > 0) {
    requestData.removedPublications = removed.join(",");
  }

  if (added.length > 0) {
    requestData.addedPublications = added.map((id) => ({
      publicationId: id,
      publicationName: selectedPublications.find(
        (pub) => pub.publicationId === id
      )?.publicationName,
    }));
  }

  const response = await axiosInstance.post(
    `/updateClusterDetails`,
    requestData
  );
  return response.data;
};
