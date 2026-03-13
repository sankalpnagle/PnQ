export const getSocialMediaFromTabValue = (tabValue) => {
  switch (tabValue) {
    case 0:
      return "xfeed";
    case 1:
      return "youtube";
    case 2:
      return "facebook";
    case 3:
      return "instagram";
    default:
      return "xfeed";
  }
};
