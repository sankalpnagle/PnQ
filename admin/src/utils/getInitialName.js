export function getInitials(userName) {
  const parts = userName.split(/[^a-zA-Z]/);
  if (parts.length === 1) {
    return userName.slice(0, 2).toUpperCase();
  } else {
    const firstInitial = parts[0][0];
    const lastInitial = parts[parts.length - 1]
      ? parts[parts.length - 1][0]
      : parts[0][1];
    return (firstInitial + lastInitial).toUpperCase();
  }
}
