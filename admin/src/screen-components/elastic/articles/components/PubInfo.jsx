import { Accordion, AccordionDetails, AccordionSummary, Divider, Stack, Tooltip, Typography, Box, Button, CircularProgress } from '@mui/material';
import { IoMdArrowDropdown } from 'react-icons/io';
import { toTitleCase } from '../../../../utils/functions';
import { BsCheckCircleFill, BsXCircleFill } from 'react-icons/bs';
import PropTypes from 'prop-types';
import { IoIosAdd } from 'react-icons/io';
import { AiOutlineSync } from 'react-icons/ai';
import useStore from '../../../../store/store';
import { useApiMutation } from '../../../../hooks/useApiMutation';
import { syncClient } from '../../../../api/elasticSync/elasticSync';
import { snack } from '../../../../@core/providers/SnackProvider';
import EditAddModal from '../../../client-master/EditAddModal';
import { useState } from 'react';

function PubInfo(props) {
    const {
        data = [],
        articleType = '',
        isSyncRequired = false,
        publicationInfo = {},
        isCompanyTagAvailable = false,
        isCompanyTagSyncRequired = false,
    } = props;
    const clientId = useStore(state => state.clientId);
    const [open, setOpen] = useState(false);

    const handleOpen = () => setOpen(true);

    const handleClose = () => setOpen(prev => !prev);

    const syncClientMutation = useApiMutation(syncClient, {
        onSuccess: data => {
            snack.success(data?.message || 'Client synced successfully');
        },
        onError: error => {
            console.error('Error syncing client:', error);
            snack.error(error?.response?.data?.message || 'Failed to sync client');
        },
    });

    const handleSyncClient = () => {
        if (!clientId) {
            snack.error('Select a client before syncing');
            return;
        }

        syncClientMutation.mutate({ client_id: clientId });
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
                            Client&apos;s Publication Matched
                        </Typography>

                        {data?.length > 0 ? (
                            <Tooltip title='Client publication matched with one or more publications'>
                                <BsCheckCircleFill size={16} color='green' />
                            </Tooltip>
                        ) : (
                            <Tooltip title="Client publication didn\'t match any publication">
                                <BsXCircleFill size={16} color='red' />
                            </Tooltip>
                        )}
                    </Stack>
                </AccordionSummary>
                <AccordionDetails>
                    {data?.length > 0 ? (
                        data?.map((item, index) => (
                            <Stack key={item?.companyId ?? index}>
                                <Stack direction='row' spacing={1.5} alignItems='flex-start'>
                                    <Box minWidth={32} textAlign='right'>
                                        <Typography variant='h6' component='h2' fontWeight={500} color='text.primary'>
                                            {index + 1}.
                                        </Typography>
                                    </Box>
                                    {articleType === 'print' ? (
                                        <Box flexGrow={1}>
                                            <Typography variant='h6' component='h2' fontWeight={500} color='text.primary' textTransform='capitalize'>
                                                {toTitleCase(item.companyName || '')}
                                            </Typography>

                                            <Stack direction='row' spacing={1} alignItems='center' mb={0.5}>
                                                <Typography variant='subtitle2' fontWeight={500} color='text.primary'>
                                                    Company ID
                                                </Typography>

                                                <Typography variant='body2' color='text.secondary'>
                                                    {item?.companyId}
                                                </Typography>
                                            </Stack>
                                            <Stack direction='row' spacing={1} alignItems='center' mb={0.5}>
                                                <Typography variant='subtitle2' fontWeight={500} color='text.primary'>
                                                    Company Name
                                                </Typography>

                                                <Typography variant='body2' color='text.secondary'>
                                                    {toTitleCase(item.companyName || '')}
                                                </Typography>
                                            </Stack>
                                            <Stack direction='row' spacing={1} alignItems='center' mb={0.5}>
                                                <Typography variant='subtitle2' fontWeight={500} color='text.primary'>
                                                    City ID
                                                </Typography>

                                                <Typography variant='body2' color='text.secondary'>
                                                    {item?.cityId}
                                                </Typography>
                                            </Stack>
                                            <Stack direction='row' spacing={1} alignItems='center' mb={0.5}>
                                                <Typography variant='subtitle2' fontWeight={500} color='text.primary'>
                                                    City Name
                                                </Typography>

                                                <Typography variant='body2' color='text.secondary'>
                                                    {item?.cityName}
                                                </Typography>
                                            </Stack>
                                            <Stack direction='row' spacing={1} alignItems='center' mb={0.5}>
                                                <Typography variant='subtitle2' fontWeight={500} color='text.primary'>
                                                    Publication Group ID
                                                </Typography>

                                                <Typography variant='body2' color='text.secondary'>
                                                    {item?.pubGroupId}
                                                </Typography>
                                            </Stack>
                                            <Stack direction='row' spacing={1} alignItems='center' mb={0.5}>
                                                <Typography variant='subtitle2' fontWeight={500} color='text.primary'>
                                                    Publication Name
                                                </Typography>

                                                <Typography variant='body2' color='text.secondary'>
                                                    {item?.pubGroupName}
                                                </Typography>
                                            </Stack>
                                        </Box>
                                    ) : (
                                        <Box flexGrow={1}>
                                            <Typography variant='h6' component='h2' fontWeight={500} color='text.primary' textTransform='capitalize'>
                                                {toTitleCase(item?.publicationName)}
                                            </Typography>
                                            <Stack direction='row' spacing={1} alignItems='center' mb={0.5}>
                                                <Typography variant='subtitle2' fontWeight={500} color='text.primary'>
                                                    Publication Name
                                                </Typography>

                                                <Typography variant='body2' color='text.secondary'>
                                                    {item?.publicationName}
                                                </Typography>
                                            </Stack>
                                        </Box>
                                    )}
                                </Stack>
                                {index !== data?.length - 1 && <Divider sx={{ my: 2 }} variant='middle' />}
                            </Stack>
                        ))
                    ) : isSyncRequired ? (
                        <Stack alignItems='center' justifyContent='center' gap={1} mb={2}>
                            <Typography variant='subtitle1'>
                                The publication &lsquo;<b>{publicationInfo?.name}</b>&rsquo; available in the client&rsquo;s publication list but not
                                synced yet.
                            </Typography>
                            <Typography variant='body2' color='text.secondary'>
                                Please sync it using the <b>Publication Sync</b> button.
                            </Typography>
                            <Button
                                variant='contained'
                                size='small'
                                color='primary'
                                sx={{ textTransform: 'none', mt: 1 }}
                                startIcon={syncClientMutation.isPending ? <CircularProgress size={16} color='inherit' /> : <AiOutlineSync />}
                                disabled={syncClientMutation.isPending}
                                onClick={handleSyncClient}>
                                Publication Sync
                            </Button>
                        </Stack>
                    ) : (
                        <Stack alignItems='center' justifyContent='center' gap={1} mb={2}>
                            <Typography variant='subtitle1'>
                                The publication &lsquo;<b>{publicationInfo?.name}</b>&rsquo; not available in the client&rsquo;s publication list.
                            </Typography>

                            <Typography variant='body2' color='text.secondary'>
                                {articleType === 'print' && !isCompanyTagAvailable && !isCompanyTagSyncRequired
                                    ? 'Add a company tag to the article before adding a publication.'
                                    : 'Please add it using the Add Publication button.'}
                            </Typography>

                            <Button
                                variant='contained'
                                size='small'
                                color='primary'
                                sx={{ textTransform: 'none', mt: 1 }}
                                disabled={articleType === 'print' && !isCompanyTagAvailable && !isCompanyTagSyncRequired}
                                startIcon={<IoIosAdd />}
                                onClick={handleOpen}>
                                Add Publication
                            </Button>
                        </Stack>
                    )}
                </AccordionDetails>
            </Accordion>

            <EditAddModal open={open} onClose={handleClose} row={{ clientId, isActive: 'Y' }} />
        </Stack>
    );
}

export default PubInfo;

PubInfo.propTypes = {
    data: PropTypes.array.isRequired,
    articleType: PropTypes.string.isRequired,
    isSyncRequired: PropTypes.bool.isRequired,
    publicationInfo: PropTypes.object.isRequired,
    isCompanyTagAvailable: PropTypes.bool.isRequired,
    isCompanyTagSyncRequired: PropTypes.bool.isRequired,
};
