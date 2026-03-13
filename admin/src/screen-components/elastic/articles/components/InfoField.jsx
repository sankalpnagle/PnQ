import { useMemo } from 'react';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { camelCaseToSentenceCase, isBoolean, isDateString, isEmpty } from '../../../../utils/functions';
import { LiaExternalLinkAltSolid } from 'react-icons/lia';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';

function InfoField(props) {
    const { data = {}, title = '', formatKey = '' } = props;

    const dataEntries = useMemo(
        () =>
            Object.entries(data).map(([rawKey, value]) => {
                let parsedValue = value;

                if (isDateString(value)) parsedValue = format(new Date(value), formatKey);

                if (isBoolean(value)) parsedValue = value ? 'Yes' : 'No';

                const key = camelCaseToSentenceCase(rawKey);
                return { key, value: parsedValue.toString() };
            }),
        [data, formatKey]
    );

    return (
        <Box>
            <Typography variant='h6' component='h2' fontWeight={500} color='text.primary'>
                {title}
            </Typography>
            {isEmpty(data)
                ? null
                : dataEntries.map(({ key, value }) => (
                      <Grid container spacing={2} key={key}>
                          <Grid item xs>
                              <Typography variant='subtitle2' fontWeight={500} color='text.primary'>
                                  {key}
                              </Typography>
                          </Grid>
                          <Grid item xs>
                              {key === 'Link' ? (
                                  <Typography
                                      component={Link}
                                      to={value}
                                      target='_blank'
                                      color='info'
                                      fontSize={14}
                                      sx={{ textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                                      Open <LiaExternalLinkAltSolid />
                                  </Typography>
                              ) : (
                                  <Typography variant='body2' color='text.secondary'>
                                      {value}
                                  </Typography>
                              )}
                          </Grid>
                      </Grid>
                  ))}
        </Box>
    );
}

export default InfoField;

InfoField.propTypes = {
    data: PropTypes.object.isRequired,
    title: PropTypes.string.isRequired,
    formatKey: PropTypes.string.isRequired,
};
