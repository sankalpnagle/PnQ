import { useState, useCallback, useRef, useMemo } from 'react';
import PropTypes from 'prop-types';
import { Box, TextField, Button, InputAdornment, IconButton, Tooltip, Typography } from '@mui/material';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import ClearIcon from '@mui/icons-material/Clear';
import * as XLSX from 'xlsx';
import { snack } from '../../@core/providers/SnackProvider';

const IDInputSection = ({ mediaType, value, onChange }) => {
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef(null);

    const parseIds = useCallback(text => {
        if (!text) return [];

        // Split by comma, newline, or space and filter out empty strings
        const ids = text
            .split(/[,\n\s]+/)
            .map(id => id.trim())
            .filter(id => id.length > 0)
            .map(id => {
                // Remove any non-numeric characters except for potential ID formats
                const numericId = id.replace(/[^0-9]/g, '');
                return numericId;
            })
            .filter(id => id.length > 0);

        // Remove duplicates
        return [...new Set(ids)];
    }, []);

    const handleTextChange = event => {
        const newValue = event.target.value;
        const parsed = parseIds(newValue);
        onChange(newValue, parsed);
    };

    const handleClear = () => {
        onChange('', []);
    };

    const handleFileUpload = useCallback(
        async file => {
            if (!file) return;

            const fileExtension = file.name.split('.').pop().toLowerCase();
            if (!['xlsx', 'xls', 'csv'].includes(fileExtension)) {
                snack.error('Please upload a valid Excel file (.xlsx, .xls) or CSV file');
                return;
            }

            try {
                const data = await file.arrayBuffer();
                const workbook = XLSX.read(data, { type: 'array' });

                // Get the first sheet
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];

                // Convert to JSON
                const jsonData = XLSX.utils.sheet_to_json(worksheet, {
                    header: 1,
                    defval: '',
                });

                // Extract IDs from first column (or all columns if no header)
                const ids = [];
                jsonData.forEach(row => {
                    if (Array.isArray(row)) {
                        row.forEach(cell => {
                            if (cell && cell.toString().trim()) {
                                const numericId = cell
                                    .toString()
                                    .trim()
                                    .replace(/[^0-9]/g, '');
                                if (numericId) {
                                    ids.push(numericId);
                                }
                            }
                        });
                    }
                });

                // Remove duplicates
                const uniqueIds = [...new Set(ids)];

                if (uniqueIds.length === 0) {
                    snack.error('No valid IDs found in the Excel file');
                    return;
                }

                // Update the input
                const idsText = uniqueIds.join(', ');
                onChange(idsText, uniqueIds);
                snack.success(`Successfully loaded ${uniqueIds.length} IDs from Excel`);
            } catch (error) {
                console.error('Error reading Excel file:', error);
                snack.error('Error reading Excel file. Please check the file format.');
            }
        },
        [onChange]
    );

    const handleFileInputChange = event => {
        const file = event.target.files?.[0];
        if (file) {
            handleFileUpload(file);
        }
        // Reset input so same file can be selected again
        event.target.value = '';
    };

    const handleDragOver = event => {
        event.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = event => {
        event.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = event => {
        event.preventDefault();
        setIsDragging(false);

        const file = event.dataTransfer.files?.[0];
        if (file) {
            handleFileUpload(file);
        }
    };

    const placeholder = useMemo(() => {
        return mediaType === 'print'
            ? 'Enter Article IDs (comma/space/newline) or drag & drop Excel file'
            : 'Enter Social Feed IDs (comma/space/newline) or drag & drop Excel file';
    }, [mediaType]);

    const label = useMemo(() => {
        return mediaType === 'print' ? 'Article IDs' : 'Social Feed IDs';
    }, [mediaType]);

    return (
        <Box
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            sx={{
                position: 'relative',
                width: '100%',
                maxWidth: '100%',
                boxSizing: 'border-box',
                '& .MuiTextField-root': {
                    borderColor: isDragging ? 'primary.main' : undefined,
                    width: '100%',
                },
            }}>
            <input
                type='file'
                accept='.xlsx,.xls,.csv'
                onChange={handleFileInputChange}
                style={{ display: 'none' }}
                ref={fileInputRef}
                id={`excel-upload-${mediaType}`}
            />
            <TextField
                fullWidth
                multiline
                rows={2}
                value={value}
                onChange={handleTextChange}
                placeholder={placeholder}
                label={label}
                variant='outlined'
                size='small'
                sx={{
                    width: '100%',
                    maxWidth: '100%',
                    '& .MuiInputBase-root': {
                        width: '100%',
                    },
                }}
                InputProps={{
                    endAdornment: (
                        <InputAdornment position='end'>
                            <Tooltip title='Upload Excel/CSV file'>
                                <IconButton edge='end' onClick={() => fileInputRef.current?.click()} size='small' sx={{ mr: value ? 0.5 : 0 }}>
                                    <UploadFileIcon fontSize='small' />
                                </IconButton>
                            </Tooltip>
                            {value && (
                                <Tooltip title='Clear'>
                                    <IconButton edge='end' onClick={handleClear} size='small'>
                                        <ClearIcon fontSize='small' />
                                    </IconButton>
                                </Tooltip>
                            )}
                        </InputAdornment>
                    ),
                    sx: {
                        borderColor: isDragging ? 'primary.main' : undefined,
                    },
                }}
            />
            {isDragging && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        bgcolor: 'primary.light',
                        opacity: 0.1,
                        borderRadius: 1.5,
                        pointerEvents: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1,
                    }}>
                    <Typography
                        variant='caption'
                        sx={{
                            fontWeight: 600,
                            color: 'primary.main',
                            bgcolor: 'background.paper',
                            px: 1.5,
                            py: 0.5,
                            borderRadius: 1,
                        }}>
                        Drop file here
                    </Typography>
                </Box>
            )}
        </Box>
    );
};

IDInputSection.propTypes = {
    mediaType: PropTypes.oneOf(['print', 'online']).isRequired,
    value: PropTypes.string.isRequired,
    onChange: PropTypes.func.isRequired,
};

export default IDInputSection;
