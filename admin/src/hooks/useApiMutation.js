import { useMutation } from "@tanstack/react-query";
import { snack } from "../@core/providers/SnackProvider";

export const useApiMutation = (apiFnOrOptions, options = {}) => {
  // Handle both patterns: useApiMutation(apiFn, options) and useApiMutation({ mutationFn, ... })
  let mutationFn, customOnError, restOptions;

  if (typeof apiFnOrOptions === "function") {
    // Pattern 1: useApiMutation(apiFn, options)
    mutationFn = apiFnOrOptions;
    customOnError = options.onError;
    restOptions = options;
  } else {
    // Pattern 2: useApiMutation({ mutationFn, ... })
    mutationFn = apiFnOrOptions.mutationFn || apiFnOrOptions.apiFn;
    customOnError = apiFnOrOptions.onError;
    restOptions = apiFnOrOptions;
  }

  return useMutation({
    mutationFn,
    onError: (error) => {
      if (customOnError) {
        customOnError(error);
      } else {
        snack.error(error?.message || "Something went wrong.");
      }
    },
    ...restOptions,
  });
};
