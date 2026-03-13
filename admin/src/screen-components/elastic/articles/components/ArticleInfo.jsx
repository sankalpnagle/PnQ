import { Accordion, AccordionDetails, AccordionSummary, Grid, Paper, Stack, Typography } from '@mui/material';
import { IoMdArrowDropdown } from 'react-icons/io';
import InfoField from './InfoField';
import AuditInfo from './AuditInfo';
import PropTypes from 'prop-types';

function ArticleInfo(props) {
    const { articleInfo = {}, pubInfo = {}, auditInfo = {}, formatKey } = props;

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
                    <Typography variant='h6' component='h2' fontWeight={500}>
                        Article Information
                    </Typography>
                </AccordionSummary>
                <AccordionDetails>
                    <Paper sx={{ width: '100%', mb: 2 }}>
                        <Grid container gap={2} p={2}>
                            <Grid item xs={12} md>
                                <InfoField title='Article' data={articleInfo} formatKey={formatKey} />
                            </Grid>
                            <Grid item xs={12} md>
                                <InfoField title='Publication' data={pubInfo} formatKey={formatKey} />
                            </Grid>
                        </Grid>
                    </Paper>
                    <Typography variant='h6' component='h2' fontWeight={500} mb={2}>
                        Audit Information
                    </Typography>
                    <AuditInfo auditInfo={auditInfo} />
                </AccordionDetails>
            </Accordion>
        </Stack>
    );
}

export default ArticleInfo;

ArticleInfo.propTypes = {
    articleInfo: PropTypes.object.isRequired,
    pubInfo: PropTypes.object.isRequired,
    auditInfo: PropTypes.object.isRequired,
    formatKey: PropTypes.string.isRequired,
};
