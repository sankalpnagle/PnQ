import { useEffect, useRef } from "react";
import useStore from "../store/store";

const useDropdowns = (publicationGroupId) => {
  const {
    pubGroupData,
    publicationData,
    subjectData,
    tonesData,
    prominenceData,
    categoryData,
    subcategoryData,
    cityData,
    publicationOnlineData,
    mailerLogicData,
    clientGroupData,
    languageData,
    stateData,
    allCompanyData,
    clientData,
    usersData,
    publicationPrintData,

    fetchPubGroupData,
    fetchPublicationData,
    fetchSubjectData,
    fetchTonesData,
    fetchProminenceData,
    fetchCategoryData,
    fetchSubcategoryData,
    fetchCityData,
    fetchPublicationOnlineData,
    fetchMailerLogicData,
    fetchClientGroupData,
    fetchLanguageData,
    fetchStateData,
    fetchAllCompanyData,
    fetchClientData,
    fetchUsersData,
    fetchPublicationPrintData,
  } = useStore();

  // Track fetched flags to prevent repeated fetches
  const hasFetched = useRef({
    pubGroupData: false,
    subjectData: false,
    tonesData: false,
    prominenceData: false,
    categoryData: false,
    subcategoryData: false,
    cityData: false,
    publicationOnlineData: false,
    mailerLogicData: false,
    clientGroupData: false,
    languageData: false,
    stateData: false,
    allCompanyData: false,
    clientData: false,
    usersData: false,
    publicationPrint: false,
  });

  useEffect(() => {
    if (!hasFetched.current.pubGroupData && !pubGroupData?.length) {
      fetchPubGroupData();
      hasFetched.current.pubGroupData = true;
    }
    if (!hasFetched.current.subjectData && !subjectData?.length) {
      fetchSubjectData();
      hasFetched.current.subjectData = true;
    }
    if (!hasFetched.current.tonesData && !tonesData?.length) {
      fetchTonesData();
      hasFetched.current.tonesData = true;
    }
    if (!hasFetched.current.prominenceData && !prominenceData?.length) {
      fetchProminenceData();
      hasFetched.current.prominenceData = true;
    }
    if (!hasFetched.current.categoryData && !categoryData?.length) {
      fetchCategoryData();
      hasFetched.current.categoryData = true;
    }
    if (!hasFetched.current.subcategoryData && !subcategoryData?.length) {
      fetchSubcategoryData();
      hasFetched.current.subcategoryData = true;
    }
    if (!hasFetched.current.cityData && !cityData?.length) {
      fetchCityData();
      hasFetched.current.cityData = true;
    }
    if (
      !hasFetched.current.publicationOnlineData &&
      !publicationOnlineData?.length
    ) {
      fetchPublicationOnlineData();
      hasFetched.current.publicationOnlineData = true;
    }
    if (!hasFetched.current.mailerLogicData && !mailerLogicData?.length) {
      fetchMailerLogicData();
      hasFetched.current.mailerLogicData = true;
    }

    if (!hasFetched.current.clientGroupData && !clientGroupData?.length) {
      fetchClientGroupData();
      hasFetched.current.clientGroupData = true;
    }
    if (!hasFetched.current.languageData && !languageData?.length) {
      fetchLanguageData();
      hasFetched.current.languageData = true;
    }
    if (!hasFetched.current.stateData && !stateData?.length) {
      fetchStateData();
      hasFetched.current.stateData = true;
    }
    if (!hasFetched.current.allCompanyData && !allCompanyData?.length) {
      fetchAllCompanyData();
      hasFetched.current.allCompanyData = true;
    }
    if (!hasFetched.current.clientData && !clientData?.length) {
      fetchClientData();
      hasFetched.current.clientData = true;
    }
    if (!hasFetched.current.usersData && !usersData?.length) {
      fetchUsersData();
      hasFetched.current.usersData = true;
    }
    if (!hasFetched.current.publicationPrint && !publicationData?.length) {
      fetchPublicationPrintData();
      hasFetched.current.publicationPrint = true;
    }
  }, [
    pubGroupData,
    subjectData,
    tonesData,
    prominenceData,
    categoryData,
    fetchPubGroupData,
    fetchSubjectData,
    fetchTonesData,
    fetchProminenceData,
    fetchCategoryData,
    subcategoryData,
    fetchSubcategoryData,
    fetchCityData,
    cityData,
    fetchPublicationOnlineData,
    publicationOnlineData,
    mailerLogicData,

    clientGroupData,
    fetchMailerLogicData,
    fetchClientGroupData,
    languageData,
    fetchLanguageData,
    stateData,
    fetchStateData,
    fetchAllCompanyData,
    allCompanyData,
    clientData,
    fetchClientData,
    usersData,
    fetchUsersData,
    publicationData,
    fetchPublicationPrintData,
  ]);

  return {
    pubGroupArray: pubGroupData || [],
    publicationArray: publicationData || [],
    subjectArray: subjectData || [],
    tonesArray: tonesData || [],
    prominenceArray: prominenceData || [],
    categoriesArray: categoryData || [],
    subcategoryArray: subcategoryData || [],
    cityArray: cityData || [],
    onlinePublicationArray: publicationOnlineData || [],
    mailerLogicArray: mailerLogicData || [],
    clientGroupArray: clientGroupData || [],
    languageArray: languageData || [],
    stateArray: stateData || [],
    companyArray: allCompanyData || [],
    clientsArray: clientData || [],
    usersArray: usersData || [],
    printPublicationArray: publicationData || [],
  };
};

export default useDropdowns;
