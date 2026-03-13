import { format } from "date-fns";
import { arrayToString } from "../../../utils/arrayToString";

export const getParams = (
  value,
  fromDate,
  toDate,
  selectedPrintAndOnline,
  selectedClients,
  usernames,
  selectedHeaders,
  withCompetition,
  threshHold
) => {
  switch (value) {
    case 0:
      return {
        media: selectedPrintAndOnline.join(","),
        fromDate: format(fromDate, "yyyy-MM-dd"),
        toDate: format(toDate, "yyy-MM-dd"),
        clientIds: selectedClients?.join(","),
        usernames: usernames.join(","),
        qc1: selectedHeaders.includes("qc1"),
        qc2: selectedHeaders.includes("qc2"),
        competition: withCompetition ? "Y" : "N",
      };
    case 1:
      return {
        usernames: usernames.join(","),
        fromDate: format(fromDate, "yyyy-MM-dd"),
        toDate: format(toDate, "yyy-MM-dd"),
      };
    case 2:
      return {
        usernames: arrayToString(usernames),
        fromDate: format(fromDate, "yyyy-MM-dd"),
        toDate: format(toDate, "yyy-MM-dd"),
        qc1: selectedHeaders.includes("qc1"),
        qc2: selectedHeaders.includes("qc2"),
        threshold: threshHold,
      };
    case 3:
      return {
        fromDate: format(fromDate, "yyyy-MM-dd"),
        toDate: format(toDate, "yyy-MM-dd"),
      };
    default:
      throw new Error("Invalid value");
  }
};
