import { useCallback, useMemo, useState } from 'react';
import { Accordion, AccordionDetails, AccordionSummary, Box, Button, Chip, Divider, Stack, Tooltip, Typography } from '@mui/material';
import { toTitleCase } from '../../../../utils/functions';
import { BsCheckCircleFill, BsXCircleFill } from 'react-icons/bs';
import { IoMdArrowDropdown } from 'react-icons/io';
import useStore from '../../../../store/store';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../../../constants/queryKeys';
import { getArticleData } from '../../../../api/elastic-diagnose/article';
import { selectProps } from '../../../../utils/helpers';
import PropTypes from 'prop-types';
import { IoIosAdd } from 'react-icons/io';
import { AiOutlineSync } from 'react-icons/ai';
import { useApiMutation } from '../../../../hooks/useApiMutation';
import { refreshArticleBatch } from '../../../../api/elasticSync/elasticSync';
import { snack } from '../../../../@core/providers/SnackProvider';
import AddCompaniesModal from '../../../qc1/components/AddCompanyModal';

function CompanyTag(props) {
    const { data = [], refetch = () => {}, articleId = '', isSyncRequired = false, articleType = 'print' } = props;
    const selectedClient = useStore(state => state.clientId);
    const storeArticleIds = useStore(state => state.articleIds);
    const updateElasticFilters = useStore(state => state.updateElasticFilters);
    const get = useStore.getState;
    const queryClient = useQueryClient();
    const [open, setOpen] = useState(false);

    const articleIdList = useMemo(() => {
        if (!storeArticleIds) return [];
        return storeArticleIds
            .split(',')
            .map(id => id.trim())
            .filter(Boolean);
    }, [storeArticleIds]);

    const selectedRows = useMemo(() => (articleType === 'print' ? [{ articleId }] : [{ socialFeedId: articleId }]), [articleId, articleType]);

    const refreshArticleBatchMutation = useApiMutation(refreshArticleBatch, {
        onSuccess: data => {
            snack.success(data?.message || 'Articles refreshed successfully');
            refetch();
        },
        onError: error => {
            console.error('Error refreshing article batch:', error);
            snack.error(error?.response?.data?.message || 'Failed to refresh articles');
        },
    });

    const handleSyncAllArticles = useCallback(() => {
        if (!articleIdList.length) {
            snack.error('Add at least one article ID before syncing');
            return;
        }

        refreshArticleBatchMutation.mutate({ article_ids: articleIdList });
    }, [articleIdList, refreshArticleBatchMutation]);

    const handleClientClick = async clientId => {
        if (!clientId) return;

        updateElasticFilters({ type: 'clientId', payload: [clientId] });

        // Get the latest filter state immediately after update
        // Zustand state updates synchronously, so get() returns the updated state
        const currentState = get();
        const filters = {
            clientId: currentState.clientId,
            articleIds: currentState.articleIds,
            articleType: currentState.articleType,
        };

        // Create payload that matches ArticlePayload exactly for the API call
        // This must match exactly what useGetArticleData uses in page.tsx
        const payload = selectProps(filters, ['clientId', 'articleIds', 'articleType']);

        // Ensure required fields are present
        if (!payload.articleIds || !payload.articleType) {
            return;
        }

        // Fetch with updated payload immediately - this caches the data
        // The query key must match exactly what useGetArticleData uses
        const fetchedData = await queryClient.fetchQuery({
            queryKey: [queryKeys.search, payload],
            queryFn: () => getArticleData(payload),
        });

        // Explicitly set the query data so it's available when the query is enabled
        // This ensures the component sees the updated data immediately
        queryClient.setQueryData([queryKeys.search, payload], fetchedData);
        refetch();
    };

    return (
        <Stack mb={2}>
            <Accordion
                sx={{
                    '&.MuiPaper-root': {
                        backgroundColor: 'background.default',
                    },
                    '&.MuiAccordion-root:before': {
                        backgroundColor: 'transparent',
                    },
                    '&.Mui-expanded': {
                        marginTop: '0px !important',
                    },
                    borderRadius: '10px !important',
                    border: '1px solid',
                    borderColor: 'divider',
                }}>
                <AccordionSummary expandIcon={<IoMdArrowDropdown size={20} />}>
                    <Stack direction='row' spacing={1} alignItems='center'>
                        <Typography variant='h6' component='h2' fontWeight={500}>
                            Client&apos;s Company Tagged
                        </Typography>

                        {data?.length > 0 ? (
                            <Tooltip title='Client company matched with one or more companies'>
                                <BsCheckCircleFill size={16} color='green' />
                            </Tooltip>
                        ) : (
                            <Tooltip title="Client company didn\'t match any article company">
                                <BsXCircleFill size={16} color='red' />
                            </Tooltip>
                        )}
                    </Stack>
                </AccordionSummary>
                <AccordionDetails>
                    {data?.length > 0 ? (
                        data?.map((item, index) => (
                            <Stack key={item?.id}>
                                <Stack direction='row' spacing={1.5} alignItems='flex-start'>
                                    <Box minWidth={32} textAlign='right'>
                                        <Typography variant='h6' component='h2' fontWeight={500} color='text.primary'>
                                            {index + 1}.
                                        </Typography>
                                    </Box>
                                    <Box flexGrow={1}>
                                        <Typography variant='h6' component='h2' fontWeight={500} color='text.primary' textTransform='capitalize'>
                                            {toTitleCase(item?.name)}
                                        </Typography>

                                        <Stack direction='row' spacing={1} alignItems='center' mb={0.5}>
                                            <Typography variant='subtitle2' fontWeight={500} color='text.primary'>
                                                Company ID
                                            </Typography>

                                            <Typography variant='body2' color='text.secondary'>
                                                {item?.id}
                                            </Typography>
                                        </Stack>
                                        <Stack direction='row' spacing={1} alignItems='center' mb={0.5}>
                                            <Typography variant='subtitle2' fontWeight={500} color='text.primary'>
                                                Company Name
                                            </Typography>

                                            <Typography variant='body2' color='text.secondary'>
                                                {toTitleCase(item?.name)}
                                            </Typography>
                                        </Stack>
                                        <Stack direction='row' spacing={1} alignItems='center' mb={0.5}>
                                            <Typography variant='subtitle2' fontWeight={500} color='text.primary'>
                                                Client Article Tags
                                            </Typography>

                                            <Typography variant='body2' color='text.secondary'>
                                                {item?.clientArticleTag
                                                    ?.filter(tag => tag.clientId === selectedClient)
                                                    .map(tag => tag?.tags.join(', '))}
                                            </Typography>
                                        </Stack>
                                        <Stack direction='row' spacing={1} alignItems='center' mb={0.5}>
                                            <Typography variant='subtitle2' fontWeight={500} color='text.primary'>
                                                Keyword
                                            </Typography>

                                            <Typography variant='body2' color='text.secondary'>
                                                {item?.tagInfo?.keyword}
                                            </Typography>
                                        </Stack>

                                        <Typography variant='subtitle2' fontWeight={500} color='text.primary'>
                                            Detail Summary
                                            <Typography variant='body2' component='span' ml={1} color='text.secondary'>
                                                {item?.tagInfo?.detailSummary}
                                            </Typography>
                                        </Typography>
                                        <Stack direction='row' gap={1} alignItems='center' mb={0.5} flexWrap='wrap'>
                                            <Typography variant='subtitle2' fontWeight={500} color='text.primary'>
                                                Also available in:
                                            </Typography>
                                            {item?.relevantClients.map(client => (
                                                <Chip
                                                    key={client?.id}
                                                    label={toTitleCase(client?.name || '')}
                                                    variant='outlined'
                                                    color='primary'
                                                    size='small'
                                                    onClick={() => handleClientClick(client?.id)}
                                                    sx={{ cursor: 'pointer' }}
                                                />
                                            ))}
                                        </Stack>
                                    </Box>
                                </Stack>

                                {index !== data?.length - 1 && <Divider sx={{ my: 2 }} variant='middle' />}
                            </Stack>
                        ))
                    ) : isSyncRequired ? (
                        <Stack alignItems='center' justifyContent='center' gap={1} mb={2}>
                            <Typography variant='subtitle1'>Client&rsquo;s companies are available in database but not synced yet.</Typography>
                            <Typography variant='body2' color='text.secondary'>
                                Please sync it using the <b>Company Tag Sync</b> button.
                            </Typography>
                            <Button
                                variant='contained'
                                size='small'
                                color='primary'
                                sx={{ textTransform: 'none', mt: 1 }}
                                startIcon={<AiOutlineSync />}
                                disabled={refreshArticleBatchMutation.isPending}
                                onClick={handleSyncAllArticles}>
                                Company Tag Sync
                            </Button>
                        </Stack>
                    ) : (
                        <Stack alignItems='center' justifyContent='center' gap={1} mb={2}>
                            <Typography variant='subtitle1'>Client&rsquo;s companies are not available in the article {articleId}.</Typography>

                            <Typography variant='body2' color='text.secondary'>
                                Please add it using the <b>Add Company Tag</b> button.
                            </Typography>

                            <Button
                                variant='contained'
                                size='small'
                                color='primary'
                                sx={{ textTransform: 'none', mt: 1 }}
                                startIcon={<IoIosAdd />}
                                onClick={() => setOpen(true)}>
                                Add Company Tag
                            </Button>
                        </Stack>
                    )}
                </AccordionDetails>
            </Accordion>

            <AddCompaniesModal
                open={open}
                setOpen={setOpen}
                selectedRows={selectedRows}
                screen={articleType?.toLowerCase()}
                setSelectionModal={() => {}}
            />
        </Stack>
    );
}

export default CompanyTag;

CompanyTag.propTypes = {
    data: PropTypes.array.isRequired,
    refetch: PropTypes.func.isRequired,
    articleId: PropTypes.string.isRequired,
    isSyncRequired: PropTypes.bool.isRequired,
    articleType: PropTypes.string.isRequired,
};
