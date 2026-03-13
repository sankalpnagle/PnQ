import { useCallback, useMemo, useState } from 'react';
import {
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    FormControl,
    Button,
    Box,
    Grid,
    CircularProgress,
    Autocomplete,
    Typography,
    Chip,
} from '@mui/material';
import useStore from '../../../../store/store';
import { CiSearch } from 'react-icons/ci';
import { IoNewspaperOutline, IoGlobeOutline } from 'react-icons/io5';
import useSettings from '../../../../hooks/useSettings';
import PropTypes from 'prop-types';

function ArticleField(props) {
    const { refetch = () => {}, isLoading = false } = props;
    const articleId = useStore(state => state.articleIds);
    const articleType = useStore(state => state.articleType);
    const { priorityClients } = useSettings();
    const clientId = useStore(state => state.clientId);
    const updateElasticFilters = useStore(state => state.updateElasticFilters);

    // Use the client list for O(1) lookup
    const selectedClient = useMemo(() => {
        if (!clientId || !priorityClients || priorityClients.length === 0) return null;
        return priorityClients.find(client => client.clientId === clientId) || null;
    }, [clientId, priorityClients]);

    const articleIds = useMemo(() => {
        if (!articleId) return [];

        return articleId
            .split(',')
            .map(id => id.trim())
            .filter(Boolean);
    }, [articleId]);

    const [articleInput, setArticleInput] = useState('');

    const parseArticleValues = useCallback(value => {
        if (!value) return [];

        const valuesArray = Array.isArray(value) ? value : [value];
        const unique = new Set();
        const parsed = [];

        valuesArray.forEach(item => {
            if (typeof item !== 'string') return;

            item.split(/[\s,]+/)
                .map(part => part.trim())
                .filter(Boolean)
                .forEach(part => {
                    if (/^\d+$/.test(part) && !unique.has(part)) {
                        unique.add(part);
                        parsed.push(part);
                    }
                });
        });

        return parsed;
    }, []);

    const hasParsableArticleInput = useMemo(() => parseArticleValues(articleInput).length > 0, [articleInput, parseArticleValues]);

    const updateArticleIds = useCallback(
        ids => {
            updateElasticFilters({ type: 'articleIds', payload: ids });
        },
        [updateElasticFilters]
    );

    const handleArticleIdsChange = useCallback(
        (_, newValue) => {
            const sanitized = parseArticleValues(newValue);

            if (sanitized.join(',') !== articleIds.join(',')) {
                updateArticleIds(sanitized);
            }

            setArticleInput('');
        },
        [articleIds, parseArticleValues, updateArticleIds]
    );

    const handleArticleInputChange = useCallback((_, newInputValue) => {
        if (newInputValue === '' || /^[\d,\s]*$/.test(newInputValue)) {
            setArticleInput(newInputValue);
        }
    }, []);

    const handleAddArticleId = useCallback(() => {
        const parsedValues = parseArticleValues(articleInput);

        if (parsedValues.length === 0) {
            return;
        }

        const existingSet = new Set(articleIds);
        const merged = [...articleIds];

        parsedValues.forEach(value => {
            if (!existingSet.has(value)) {
                existingSet.add(value);
                merged.push(value);
            }
        });

        if (merged.join(',') !== articleIds.join(',')) {
            updateArticleIds(merged);
        }

        setArticleInput('');
    }, [articleIds, articleInput, parseArticleValues, updateArticleIds]);

    const handleClientChange = useCallback(
        (event, newValue) => {
            if (newValue) {
                updateElasticFilters({ type: 'clientId', payload: [newValue.clientId] });
            } else {
                updateElasticFilters({ type: 'clientId', payload: [] });
                updateElasticFilters({ type: 'companyIds', payload: [] });
            }
        },
        [updateElasticFilters]
    );

    return (
        <Grid container gap={1} alignItems='center'>
            {/* Article ID Input */}
            <Grid item xs>
                <Autocomplete
                    multiple
                    freeSolo
                    fullWidth
                    size='small'
                    options={[]}
                    value={articleIds}
                    inputValue={articleInput}
                    onInputChange={handleArticleInputChange}
                    onChange={handleArticleIdsChange}
                    filterSelectedOptions
                    renderTags={(value, getTagProps) =>
                        value.map((option, index) => (
                            <Chip
                                {...getTagProps({ index })}
                                key={option}
                                label={option}
                                size='small'
                                onMouseDown={event => event.stopPropagation()}
                            />
                        ))
                    }
                    renderInput={params => (
                        <TextField
                            {...params}
                            placeholder='Article IDs'
                            autoComplete='off'
                            inputProps={{
                                ...params.inputProps,
                                inputMode: 'numeric',
                                pattern: '[0-9, ]*',
                            }}
                            InputProps={{
                                ...params.InputProps,
                                endAdornment: (
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        {/* {params.InputProps.endAdornment} */}
                                        <Button
                                            size='small'
                                            variant='outlined'
                                            onMouseDown={event => event.preventDefault()}
                                            onClick={handleAddArticleId}
                                            disabled={!hasParsableArticleInput}>
                                            Add
                                        </Button>
                                    </Box>
                                ),
                            }}
                            onKeyDown={event => {
                                if (event.key === 'Enter') {
                                    event.preventDefault();
                                    handleAddArticleId();
                                }
                            }}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    paddingRight: '6px !important',
                                    '&:hover fieldset': {
                                        borderColor: 'primary.light',
                                    },
                                    '&.Mui-focused fieldset': {
                                        borderWidth: 2,
                                    },
                                },
                            }}
                        />
                    )}
                />
            </Grid>
            <Grid item xs>
                <Autocomplete
                    value={selectedClient}
                    onChange={handleClientChange}
                    options={priorityClients}
                    getOptionLabel={option => option.clientName}
                    isOptionEqualToValue={(option, value) => option.clientId === value.clientId}
                    size='small'
                    renderInput={params => <TextField {...params} placeholder='Search clients...' />}
                    renderOption={(props, option) => {
                        // eslint-disable-next-line react/prop-types
                        const { key, ...otherProps } = props;
                        return (
                            <Box component='li' key={key + option.clientId} {...otherProps}>
                                <Typography variant='body1'>{option.clientName}</Typography>
                            </Box>
                        );
                    }}
                    noOptionsText='No clients found'
                    clearOnEscape
                    selectOnFocus
                    handleHomeEndKeys
                />
            </Grid>

            {/* Article Type Selection */}
            <Grid item xs='auto'>
                <FormControl>
                    <ToggleButtonGroup
                        value={articleType || null}
                        exclusive
                        onChange={(_, value) => {
                            if (value) updateElasticFilters({ type: 'articleType', payload: [value] });
                        }}
                        size='small'
                        color='primary'
                        sx={{
                            '& .MuiToggleButtonGroup-grouped': {
                                borderRadius: 2,
                                mx: 0.5,
                                px: 1.25,
                            },
                        }}>
                        <ToggleButton value='print'>
                            <IoNewspaperOutline style={{ marginRight: 6 }} />
                            Print
                        </ToggleButton>
                        <ToggleButton value='online'>
                            <IoGlobeOutline style={{ marginRight: 6 }} />
                            Online
                        </ToggleButton>
                    </ToggleButtonGroup>
                </FormControl>
            </Grid>

            {/* Search Button */}
            <Grid item xs='auto'>
                <Button
                    variant='contained'
                    onClick={refetch}
                    startIcon={isLoading ? <CircularProgress size={20} color='inherit' /> : <CiSearch />}
                    disabled={!(articleId && articleType && selectedClient)}
                    sx={{ borderRadius: 2, px: 3 }}>
                    Search
                </Button>
            </Grid>
        </Grid>
    );
}

export default ArticleField;

ArticleField.propTypes = {
    refetch: PropTypes.func.isRequired,
    isLoading: PropTypes.bool.isRequired,
};
