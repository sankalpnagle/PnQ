// * decide the endpoint basis on selected tab
export const getEndpoint = (value) => {
  switch (value) {
    case 0:
      return "/userActivityReport";
    case 1:
      return "/userActivityLog";
    case 2:
      return "/usersEfforts";
    case 3:
      return "/totalEfforts";
    default:
      throw new Error("Invalid value");
  }
};
