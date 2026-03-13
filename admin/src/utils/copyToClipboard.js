import { snack } from "../@core/providers/SnackProvider";

export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    snack.success("Copied to clipboard!");
  } catch (err) {
    snack.error("Failed to copy!");
    console.error("Clipboard error:", err);
  }
};
