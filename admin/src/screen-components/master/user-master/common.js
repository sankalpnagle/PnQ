export const generatePassword = (userName, loginName) => {
  // Remove spaces and convert to lowercase for consistency
  const cleanLoginName = loginName.replace(/\s+/g, "").toLowerCase();

  // Character sets for password generation
  const specialChars = "!@#$%^&*";
  const numbers = "0123456789";
  const upperCase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lowerCase = "abcdefghijklmnopqrstuvwxyz";

  // Generate random components
  const randomSpecialChar =
    specialChars[Math.floor(Math.random() * specialChars.length)];

  // Take first 4 characters from login name
  const loginNamePart = cleanLoginName.substring(
    0,
    Math.min(4, cleanLoginName.length)
  );

  // Generate random alphanumeric characters to fill the length
  const randomChars = [];
  for (let i = 0; i < 6; i++) {
    const charset = numbers + lowerCase + upperCase;
    randomChars.push(charset[Math.floor(Math.random() * charset.length)]);
  }

  // Combine parts: special char + random chars + underscore + login name part
  const password =
    randomSpecialChar + randomChars.join("") + "_" + loginNamePart;

  return password;
};
