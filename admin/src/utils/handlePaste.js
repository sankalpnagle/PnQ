export const handlePaste = (event) => {
  // Optionally, sanitize or manipulate pasted text if needed.
  const pastedText = event.clipboardData.getData("text");
  // Prevent default paste behavior to modify the pasted content (remove unnecessary newlines)
  event.preventDefault();
  const sanitizedText = pastedText.replace(/\n/g, " "); // Replaces any newlines with a space
  document.execCommand("insertText", false, sanitizedText);
};
