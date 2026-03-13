import { Accordion, AccordionDetails, AccordionSummary, Divider, Stack, Tooltip, Typography, Box } from '@mui/material';
import { ROW_HIGHLIGHT_COLORS } from '../../../../constants/colors';
import { IoMdArrowDropdown } from 'react-icons/io';
import { BsXCircleFill } from 'react-icons/bs';
import PropTypes from 'prop-types';

function Children(props) {
    const { data = [], articleId = '' } = props;

    const isArticleIdIncluded = data?.some(item => item.articleId === articleId);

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
                            Children
                        </Typography>

                        {isArticleIdIncluded && (
                            <Tooltip title="The article is categorized under the children's section.">
                                <BsXCircleFill size={16} color='red' />
                            </Tooltip>
                        )}
                    </Stack>
                </AccordionSummary>
                <AccordionDetails>
                    {data?.map((item, index) => (
                        <Stack key={item?.articleId}>
                            <Stack
                                direction='row'
                                spacing={1.5}
                                alignItems='flex-start'
                                borderRadius='12px'
                                sx={{ backgroundColor: isArticleIdIncluded ? ROW_HIGHLIGHT_COLORS.danger : 'transparent' }}>
                                <Box minWidth={32} textAlign='right'>
                                    <Typography variant='h6' component='h2' fontWeight={500} color='text.primary'>
                                        {index + 1}.
                                    </Typography>
                                </Box>

                                <Box flexGrow={1}>
                                    <Typography variant='h6' component='h2' fontWeight={500} color='text.primary' textTransform='capitalize'>
                                        {item.articleId}
                                    </Typography>

                                    <Stack direction='row' spacing={1} alignItems='center' mb={0.5}>
                                        <Typography variant='subtitle2' fontWeight={500} color='text.primary'>
                                            Article ID
                                        </Typography>

                                        <Typography variant='body2' color='text.secondary'>
                                            {item.articleId}
                                        </Typography>
                                    </Stack>
                                    <Stack direction='row' spacing={1} alignItems='center' mb={0.5}>
                                        <Typography variant='subtitle2' fontWeight={500} color='text.primary'>
                                            Publication ID
                                        </Typography>

                                        <Typography variant='body2' color='text.secondary'>
                                            {item.publicationId}
                                        </Typography>
                                    </Stack>
                                    <Stack direction='row' spacing={1} alignItems='center' mb={0.5}>
                                        <Typography variant='subtitle2' fontWeight={500} color='text.primary'>
                                            Publication Name
                                        </Typography>

                                        <Typography variant='body2' color='text.secondary'>
                                            {item.publicationName}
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
                                            {item?.city}
                                        </Typography>
                                    </Stack>
                                </Box>
                            </Stack>
                            {index !== data?.length - 1 && <Divider sx={{ my: 2 }} variant='middle' />}
                        </Stack>
                    ))}
                </AccordionDetails>
            </Accordion>
        </Stack>
    );
}

export default Children;

Children.propTypes = {
    data: PropTypes.array.isRequired,
    articleId: PropTypes.string.isRequired,
};
