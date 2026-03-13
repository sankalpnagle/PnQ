import axiosInstance from "../../../axiosConfig";

export const fetchClusterData = async (clusterId) => {
  const params = {
    clusterType: "print",
    clusterId,
  };

  const response = await axiosInstance.get(`/clusterDetails`, { params });
  const clusterData = response.data.responseData.data;

  return clusterData;
};

export const handleUpdateCluster = async ({
  clusterId,
  clusterName,
  initialState,
  selectedCities,
  selectedPublications,
}) => {
  const preparedPuData = selectedCities.map((city) => {
    const publicationGroups = selectedPublications.map((pub) => ({
      pubGroupId: pub.pubGroupId,
      name: pub.pubGroupName,
    }));

    return {
      cityId: city.cityId,
      cityName: city.cityName,
      publicationGroups,
    };
  });

  const requestData = {
    clusterType: "print",
    clusterId,
    printClusterData: preparedPuData,
  };

  if (initialState?.clusterName !== clusterName) {
    requestData.clusterName = clusterName;
  }

  const response = await axiosInstance.post(
    `/updateClusterDetails`,
    requestData
  );
  return response.data;
};

export const createPrintCluster = async ({
  clusterName,
  selectedCities,
  selectedPublications,
  isDataReady,
  mappedData,
}) => {
  const printClusterData = selectedCities.map((city) => {
    const publicationGroups = selectedPublications.map((pub) => ({
      pubGroupId: pub.pubGroupId,
      name: pub.pubGroupName,
    }));

    return {
      cityId: city.cityId,
      cityName: city.cityName,
      publicationGroups,
    };
  });

  const requestData = {
    clusterType: "print",
    clusterName,
    printClusterData: isDataReady ? mappedData : printClusterData,
  };

  const response = await axiosInstance.post("/createCluster", requestData);
  return response.data;
};

export const getClusterMaster = async (text) => {
  const params = {
    clusterType: "print",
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

export const deletePrintClusters = async (clusterIds) => {
  const params = {
    clusterIds: clusterIds.join(","),
  };

  const response = await axiosInstance.delete("/deleteCluster", { params });
  return response.data;
};

export const fetchCityWisePublications = async (cityId) => {
  const params = {
    cityId,
  };

  const response = await axiosInstance.get("/cityWisePrintPubs", { params });
  if (response.data.apiStatus.statusCode === 1) {
    return response.data.responseData.data.result || [];
  } else {
    return response.data.apiStatus.message;
  }
};
