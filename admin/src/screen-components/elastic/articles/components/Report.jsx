import { Button, Card, CircularProgress, Stack, Typography } from '@mui/material';
import { useMemo } from 'react';
import { isEmpty } from '../../../../utils/helpers';
import { format } from 'date-fns';
import { IoGlobeOutline, IoNewspaperOutline } from 'react-icons/io5';
import CompanyTag from '../components/CompanyTag';
import PubInfo from '../components/PubInfo';
import Children from '../components/Children';
import PropTypes from 'prop-types';
import ArticleInfo from './ArticleInfo';

function Report(props) {
    const { data = [], isLoading = false, refetch = () => {} } = props;

    const formatKey = useMemo(() => (data?.articleType === 'print' ? 'MMM d, yyyy' : 'MMM d, yyyy, h:mm a'), [data?.articleType]);

    if (isLoading) {
        return (
            <Card sx={{ height: '100%', wordBreak: 'break-word', display: 'flex', flexDirection: 'column', p: 2.5 }}>
                <Stack spacing={1} justifyContent='center' alignItems='center' mb={3}>
                    <CircularProgress size={20} />
                    <Typography variant='subtitle1'>Loading...</Typography>
                    <Typography variant='body2' color='text.secondary'>
                        Please wait while we fetch the article data
                    </Typography>
                </Stack>
            </Card>
        );
    }

    return isEmpty(data) ? (
        <Card sx={{ height: '100%', wordBreak: 'break-word', display: 'flex', flexDirection: 'column', p: 2.5 }}>
            <Stack justifyContent='center' alignItems='center' mb={3}>
                <Typography variant='subtitle1'>No Article Found</Typography>
                <Typography variant='body2' color='text.secondary'>
                    Please select a client, company and provide article id to view data
                </Typography>
            </Stack>
        </Card>
    ) : (
        data.map(item => (
            <Card key={item.articleId} sx={{ height: '100%', wordBreak: 'break-word', display: 'flex', flexDirection: 'column', p: 2.5 }}>
                <Stack direction={'row'} spacing={2} justifyContent='space-between' alignItems='center' mb={2}>
                    <Button
                        variant='outlined'
                        sx={{ borderColor: 'divider', textTransform: 'capitalize' }}
                        startIcon={item?.articleType === 'print' ? <IoNewspaperOutline /> : <IoGlobeOutline />}>
                        {item?.articleType} Article
                    </Button>

                    <Typography variant='h6' component='h2'>
                        {item?.articleId}
                    </Typography>

                    <Typography variant='body2' color='text.secondary' minWidth={120} textAlign='right'>
                        {item?.articleInfo?.articleDate && format(new Date(item?.articleInfo?.articleDate), formatKey)}
                    </Typography>
                </Stack>

                <Typography variant='h6' component='h2' fontWeight={500} color='text.primary' mt={2}>
                    {item?.articleData?.headlines}
                </Typography>
                <Typography variant='body2' color='text.secondary' lineHeight={'20px'} mb={3}>
                    {item?.articleData?.summary}
                </Typography>

                <CompanyTag
                    data={item?.companyTag}
                    isSyncRequired={item?.isCompanySyncRequired ?? false}
                    refetch={refetch}
                    articleId={item?.articleId}
                    articleType={item?.articleType}
                />

                <PubInfo
                    data={item?.clientPubInfo}
                    isSyncRequired={item?.isPubSyncRequired ?? false}
                    articleType={item?.articleType}
                    articleId={item?.articleId}
                    publicationInfo={item?.publicationInfo}
                    isCompanyTagAvailable={item?.companyTag?.length > 0}
                    isCompanyTagSyncRequired={item?.isCompanyTagSyncRequired ?? false}
                />

                {item?.children?.length > 0 && item?.articleType === 'print' && <Children data={item?.children} articleId={item?.articleId} />}

                <ArticleInfo articleInfo={item?.articleInfo} pubInfo={item?.publicationInfo} auditInfo={item?.auditInfo} formatKey={formatKey} />
            </Card>
        ))
    );
}

export default Report;

Report.propTypes = {
    data: PropTypes.array.isRequired,
    isLoading: PropTypes.bool.isRequired,
    refetch: PropTypes.func.isRequired,
};
