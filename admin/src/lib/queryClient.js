import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false, // prevent refetch when tab focuses
      retry: 1, // retry failed queries once
      staleTime: 1000 * 60, // data is fresh for 1 min
    },
  },
});
