export const getSelectedPublications = (
  extractedCities,
  cityId,
  isId = false
) => {
  const city = extractedCities.find((c) => c.cityId == Number(cityId));

  if (!city || !Array.isArray(city.publicationGroups)) return [];

  return city.publicationGroups.map((pg) => (isId ? pg.pubGroupId : pg.name));
};
