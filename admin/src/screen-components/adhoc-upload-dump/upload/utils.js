export const getRecentTags = (TAGS_KEY) => {
  const stored = localStorage.getItem(TAGS_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const saveTag = (tag, TAGS_KEY) => {
  let tags = getRecentTags(TAGS_KEY);
  tags = tags.filter((t) => t !== tag);
  tags.unshift(tag);
  tags = tags.slice(0, 10); // only top 10
  localStorage.setItem(TAGS_KEY, JSON.stringify(tags));
};
