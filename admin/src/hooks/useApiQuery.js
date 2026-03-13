// hooks/useApiQuery.js
import { useQuery } from "@tanstack/react-query";

export const useApiQuery = ({
  key,
  apiFn,
  params,
  enabled = true,
  options = {},
}) => {
  return useQuery({
    queryKey: params ? [key, params] : [key],
    queryFn: () => apiFn(params),
    enabled,
    ...options,
  });
};
