/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useMemo } from "react";
import useStore from "../store/store";

const useSettings = () => {
  const { clientData = [], fetchClientData } = useStore();
  // fetching client data only when data is not there
  useEffect(() => {
    if (!clientData.length) {
      fetchClientData();
    }
  }, [clientData.length]);

  const selectedClient = localStorage.getItem("my-client");
  const priorityClients = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("priority-clients")) || [];
    } catch (error) {
      console.error("Error parsing priority-clients from localStorage:", error);
      return [];
    }
  }, []);
  // stored values
  const dates = localStorage.getItem("dates");
  const commonSettings = JSON.parse(localStorage.getItem("common"));
  let qcDefaults = {};

  try {
    const rawQcDefaults = JSON.parse(localStorage.getItem("qcDone") || "{}");
    qcDefaults =
      rawQcDefaults && typeof rawQcDefaults === "object" ? rawQcDefaults : {};
  } catch (e) {
    console.error("Invalid qcDone data in localStorage:", e);
    qcDefaults = {};
  }

  // ✅ defaultMaster (selected client)
  let defaultMaster = null;
  try {
    const rawDefault = localStorage.getItem("defaultMaster");
    defaultMaster = rawDefault || null;
  } catch (e) {
    console.error("Invalid defaultMaster data in localStorage:", e);
    defaultMaster = null;
  }

  // ✅ masterPriority (priority clients)
  const masterPriority = useMemo(() => {
    try {
      const rawPriority = localStorage.getItem("masterPriority");
      return rawPriority ? JSON.parse(rawPriority) : [];
    } catch (error) {
      console.error("Invalid masterPriority data in localStorage:", error);
      return [];
    }
  }, []);

  const clients = useMemo(() => {
    if (!clientData) return [];

    return clientData.sort((a, b) => {
      const priorityA = priorityClients.find(
        (c) => c.clientId === a.clientId
      )?.priority;
      const priorityB = priorityClients.find(
        (c) => c.clientId === b.clientId
      )?.priority;

      if (priorityA && priorityB) {
        return priorityA - priorityB;
      } else if (priorityA) {
        return -1;
      } else if (priorityB) {
        return 1;
      } else {
        return a.clientName.localeCompare(b.clientName);
      }
    });
  }, [clientData, priorityClients]);

  const settings = {
    selectedClient: selectedClient ? JSON.parse(selectedClient) : null,
    priorityClients: clients || [],
    dates: dates ? JSON.parse(dates) : {},
    filterTopPosition: commonSettings?.filterPosition || "top",
    autoFetchArticles: commonSettings?.autoFetchArticles || "on",
    qcDefaults: qcDefaults || {},
    defaultMaster,
    masterPriority,
  };

  return {
    ...settings,
  };
};

export default useSettings;
