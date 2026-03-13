import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../constants/queryKeys';
import axiosInstance from '../../../axiosConfig';

export async function getArticleData(payload) {
    if (!payload.articleIds || !payload.articleType) return {};

    const response = await axiosInstance.get(`/elastic/search`, { params: payload });
    return response.data.data;
}

export function useGetArticleData(payload) {
    return useQuery({
        queryKey: [queryKeys.search, payload],
        queryFn: () => getArticleData(payload),
        // Enable query when required fields are present
        // This ensures the query updates automatically when filters change
        // enabled: !!(payload.articleIds && payload.articleType && payload.clientId),
        enabled: false,
    });
}
