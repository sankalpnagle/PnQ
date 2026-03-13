const countryCodeMap = {
  US: 92, // United States of America
  CH: 93, // Switzerland
  FR: 94, // France
  ES: 95, // Spain
  GB: 44, // United Kingdom
  IN: 91, // India
  NG: 96, // Nigeria
  SG: 65, // Singapore
};

export const getCountryIntegerCode = (countryCode) => {
  return countryCodeMap[countryCode.toUpperCase()] || "Country code not found";
};
