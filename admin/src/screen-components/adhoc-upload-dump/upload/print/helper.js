export function getObj(mapArray = [], id, key) {
  return mapArray.find((i) => i[key] === id);
}

// get language from publication
export function getIdFromLanguage(languageArray = [], lang) {
  return (
    languageArray.find((l) => l.name?.toUpperCase() === lang?.toUpperCase())
      ?.id || null
  );
}
