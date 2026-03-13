import PageContainer from '../../components/PageContainer';
import { useMemo } from 'react';
import ArticleField from '../../screen-components/elastic/articles/components/ArticleField';
import ArticleReport from '../../screen-components/elastic/articles/components/Report';
import { Stack } from '@mui/material';
import useStore from '../../store/store';
import { useGetArticleData } from '../../api/elastic-diagnose/article';

function Articles() {
    const clientId = useStore(state => state.clientId);
    const articleIds = useStore(state => state.articleIds);
    const articleType = useStore(state => state.articleType);
    const payload = useMemo(() => ({ clientId, articleIds, articleType }), [clientId, articleIds, articleType]);
    const { data, refetch, isLoading } = useGetArticleData(payload);

    return (
        <PageContainer title='Print & Social Feed Articles'>
            <Stack spacing={3} sx={{ mt: 6 }}>
                <ArticleField refetch={refetch} isLoading={isLoading} />
                <ArticleReport data={data} isLoading={isLoading} refetch={refetch} />
            </Stack>
        </PageContainer>
    );
}

export default Articles;
