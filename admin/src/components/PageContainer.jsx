import { Container, Stack, Typography } from '@mui/material';
import Box from '@mui/material/Box';
import PropTypes from 'prop-types';
import { Fragment } from 'react';
import { Link } from 'react-router-dom';

export default function PageContainer(props) {
    return (
        <Fragment>
            <Box sx={{ pt: 5, pb: 8 }}>
                <Container maxWidth='lg'>
                    <Stack spacing={2.4} alignItems='center' justifyContent='center'>
                        <Link to='/'>
                            <img src='/elastic.png' alt='elastic-logo' style={{ alignSelf: 'center' }} width={80} height={80} />
                        </Link>
                        <Stack spacing={1} alignItems='center' justifyContent='center'>
                            <Typography variant='h4' component='h2' fontSize={28}>
                                {props.title || 'Elastic Diagnostics Tool'}
                            </Typography>
                            <Typography variant='body1' color='text.secondary' gutterBottom>
                                The art of diagnosis lies in the ability to listen, observe, and interpret what is not always obvious.
                            </Typography>
                        </Stack>
                    </Stack>
                    {props.children}
                </Container>
            </Box>
        </Fragment>
    );
}

PageContainer.propTypes = {
    title: PropTypes.string.isRequired,
    children: PropTypes.node.isRequired,
};
