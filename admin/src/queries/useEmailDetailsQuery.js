import { useQuery } from "@tanstack/react-query";
import { emailDetails } from "../api/clientmaster/emailDetails";

const queryKey = (clientId) => ["emailDetails", clientId];

export const useEmailDetailsQuery = (clientId, options = {}) =>
  useQuery({
    queryKey: queryKey(clientId),
    queryFn: async () => {
      if (!clientId) return [];
      const response = await emailDetails(clientId);
      return response?.data?.responseData?.data || [];
    },
    enabled: Boolean(clientId),
    staleTime: 1000 * 60 * 5,
    cacheTime: 1000 * 60 * 30,
    ...options,
  });

export const invalidateEmailDetails = (queryClient, clientId) =>
  queryClient.invalidateQueries({ queryKey: queryKey(clientId) });

