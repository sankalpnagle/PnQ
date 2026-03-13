import React, { useState, useEffect } from "react";
import {
    Modal,
    Box,
    Typography,
    Tabs,
    Tab,
    Button,
    IconButton,
    List,
    ListItem,
    ListItemText,
    ListItemIcon,
    TextField,
    Divider,
    Switch,
    FormControlLabel,
    Paper,
    ToggleButtonGroup,
    ToggleButton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    Tooltip,
} from "@mui/material";
import {
    Close as CloseIcon,
    DragIndicator as DragIcon,
    Save as SaveIcon,
    Restore as RestoreIcon,
    ViewList as ViewListIcon,
    ViewModule as ViewModuleIcon,
    Visibility as VisibilityIcon,
    Edit as EditIcon,

    AttachFile as AttachFileIcon,
    MoreVert as MoreVertIcon,
    OpenInNew as OpenInNewIcon,
    PictureAsPdf as PictureAsPdfIcon,
    EditAttributesOutlined as EditAttributesIcon,
    ContentCopy as ContentCopyIcon,
} from "@mui/icons-material";
import NameChip from "../../@core/NameChip";
import ShinyThumbnail from "../../screen-components/qc1/printPage/components/ThumbnailShine";
import CopyButton from "../../@core/CopyButton";
import { format } from "date-fns";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { qc1PrintColumns, qc1OnlineColumns } from "../../constants/tableColumns";
import toast from "react-hot-toast";

const style = {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: "95vw",
    maxWidth: 1400,
    maxHeight: "90vh",
    bgcolor: "background.paper",
    boxShadow: 24,
    p: 4,
    borderRadius: 2,
    display: "flex",
    flexDirection: "column",
};

const getDummyData = (tabIndex) => {
    // Dummy data matching QC1 columns
    const base = {
        headline: "Sample Headline of a News Article that might be long enough to wrap lines in the table cell for preview.",
        head_summary: "This is a sample summary of the article. It usually contains a brief overview of the content, key points, and sometimes the lead paragraph. It helps users decide if they want to read the full article.",
        summary: "This is a sample summary of the article. It usually contains a brief overview of the content, key points, and sometimes the lead paragraph.",
        journalist: "John Doe",
        publication: "The Daily News",
        publication_name: "The Daily News",
        url: "",
        link: "",
        articleDate: new Date(),
        article_date: "2023-01-01",
        qc1on: new Date(),
        qc1by: "Admin",
        qcDone: "Yes",
        article_id: "12345",
        main_id: "Main123",
        text: "Full text content would appear here, potentially very long...",
        thumbnail: "https://ik.imagekit.io/ryyfwnt2f/pnqImage/20260204/99CHANDIGARH-20260204-LOKSATYA-0009-065147_09.jpg?tr=w-250,h-250,c-fill,fo-auto&cb=1770195264308",
        similar_articles: "Yes",
        stitch_articles: "No",
        qcpartial_on: new Date(),
        qcpartial_by: "Editor",
        page_number: "5",
        pdfSize: "1.2 MB",
        uploadTime: "2023-01-01 10:00",
        classification: "Positive",
        socialFeedId: "Social123",
        action: "view_edit", // Dummy value for action column
    };
    return [base, base, base];
};


const QC1TableCustomizationModal = ({ open, handleClose }) => {
    const [tabValue, setTabValue] = useState(0);
    const [viewMode, setViewMode] = useState("table");
    const [isPreviewMode, setIsPreviewMode] = useState(false);
    const [printCols, setPrintCols] = useState([]);
    const [onlineCols, setOnlineCols] = useState([]);
    const [resizing, setResizing] = useState(null); // { index, startX, startWidth }

    useEffect(() => {
        if (open) {
            const savedPrint = localStorage.getItem("qc1PrintTableColumns");
            const savedOnline = localStorage.getItem("qc1OnlineTableColumns");

            let loadedPrint = savedPrint ? JSON.parse(savedPrint) : qc1PrintColumns;
            let loadedOnline = savedOnline ? JSON.parse(savedOnline) : qc1OnlineColumns;

            // Sanity check: If loaded columns look like QC2 (contain 'company'), reset them to QC1 defaults
            // QC2 has 'company' key, QC1 does not.
            const hasCompany = (cols) => cols.some(c => c.dataKey === 'company');

            if (hasCompany(loadedPrint)) {
                console.warn("Detected QC2 columns in QC1 Print settings. Resetting to default.");
                loadedPrint = qc1PrintColumns;
                localStorage.setItem("qc1PrintTableColumns", JSON.stringify(qc1PrintColumns));
            }

            if (hasCompany(loadedOnline)) {
                console.warn("Detected QC2 columns in QC1 Online settings. Resetting to default.");
                loadedOnline = qc1OnlineColumns;
                localStorage.setItem("qc1OnlineTableColumns", JSON.stringify(qc1OnlineColumns));
            }

            setPrintCols(loadedPrint);
            setOnlineCols(loadedOnline);
        }
    }, [open]);

    // Handle Live Resizing
    useEffect(() => {
        const handleMouseMove = (e) => {
            if (!resizing) return;
            const deltaX = e.clientX - resizing.startX;
            const newWidth = Math.max(30, resizing.startWidth + deltaX);

            const items = tabValue === 0 ? [...printCols] : [...onlineCols];
            items[resizing.index].width = newWidth;

            if (tabValue === 0) {
                setPrintCols(items);
            } else {
                setOnlineCols(items);
            }
        };

        const handleMouseUp = () => {
            setResizing(null);
        };

        if (resizing) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [resizing, printCols, onlineCols, tabValue]);

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    const handleViewModeChange = (event, newMode) => {
        if (newMode !== null) {
            setViewMode(newMode);
        }
    };

    const onDragEnd = (result) => {
        if (!result.destination) return;

        const items = tabValue === 0 ? [...printCols] : [...onlineCols];
        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);

        if (tabValue === 0) {
            setPrintCols(items);
        } else {
            setOnlineCols(items);
        }
    };

    const handleWidthChange = (index, newWidth) => {
        const items = tabValue === 0 ? [...printCols] : [...onlineCols];
        items[index].width = parseInt(newWidth) || 0;

        if (tabValue === 0) {
            setPrintCols(items);
        } else {
            setOnlineCols(items);
        }
    };

    const handleToggleVisibility = (index) => {
        const items = tabValue === 0 ? [...printCols] : [...onlineCols];
        items[index].hidden = !items[index].hidden;

        if (tabValue === 0) {
            setPrintCols(items);
        } else {
            setOnlineCols(items);
        }
    };

    const handleSave = () => {
        localStorage.setItem("qc1PrintTableColumns", JSON.stringify(printCols));
        localStorage.setItem("qc1OnlineTableColumns", JSON.stringify(onlineCols));
        toast.success("Table settings saved successfully!");
        handleClose();
        window.location.reload();
    };

    const handleReset = () => {
        if (tabValue === 0) {
            setPrintCols(qc1PrintColumns);
        } else {
            setOnlineCols(qc1OnlineColumns);
        }
        toast.success("Settings reset to default for this tab.");
    };

    const handleResizeStart = (e, index, width) => {
        e.preventDefault();
        e.stopPropagation();
        setResizing({
            index,
            startX: e.clientX,
            startWidth: width
        });
    };

    const dummyData = getDummyData(tabValue);
    const currentCols = tabValue === 0 ? printCols : onlineCols;

    const renderPreviewCell = (col, row) => {
        const val = row[col.dataKey];
        const key = col.dataKey.toLowerCase();

        if (key === 'action') {
            return (
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <IconButton size="small" color="primary"><EditAttributesIcon fontSize="small" /></IconButton>
                    <IconButton size="small" color="primary"><VisibilityIcon fontSize="small" /></IconButton>
                </Box>
            );
        }

        if (key === 'thumbnail') {
            return (
                <ShinyThumbnail src={val} />
            );
        }

        if (key === 'url' || key === 'link') {
            // For both QC1 Online and QC1 Print, show only copy button
            const handleCopy = (e) => {
                e.stopPropagation();
                navigator.clipboard.writeText(val);
                toast.success("Link copied!");
            };

            return (
                <Tooltip title="Copy URL">
                    <IconButton
                        onClick={handleCopy}
                        size="small"
                        color="primary"
                        sx={{
                            '&:hover': {
                                backgroundColor: 'primary.light',
                                color: 'white',
                            },
                        }}
                    >
                        <ContentCopyIcon fontSize="small" />
                    </IconButton>
                </Tooltip>
            );
        }

        if (key === 'qcdone') {
            return <NameChip name={val === "Yes" ? "Yes" : "No"} sx={{ bgcolor: val === "Yes" ? 'success.light' : 'error.light', color: val === "Yes" ? 'success.dark' : 'error.dark' }} />;
        }

        if (key.includes('qc1by') || key.includes('qcpartial_by') || key === 'journalist') {
            return <NameChip name={val} />;
        }

        if (key.includes('date') || key.includes('time') || key.includes('on')) {
            if (val instanceof Date) {
                return format(val, "yyyy-MM-dd HH:mm");
            }
            return val;
        }

        return <Typography variant="body2" sx={{ fontSize: '0.75rem' }} noWrap>{val}</Typography>;
    };

    return (
        <Modal open={open} onClose={handleClose}>
            <Box sx={style}>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2, alignItems: 'center' }}>
                    <Typography variant="h6">Customize QC1 Table Columns</Typography>
                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        <Button
                            variant={isPreviewMode ? "contained" : "outlined"}
                            color={isPreviewMode ? "success" : "primary"}
                            startIcon={isPreviewMode ? <EditIcon /> : <VisibilityIcon />}
                            onClick={() => setIsPreviewMode(!isPreviewMode)}
                            size="small"
                        >
                            {isPreviewMode ? "Back to Edit" : "Live Preview"}
                        </Button>
                        <IconButton onClick={handleClose} size="small">
                            <CloseIcon />
                        </IconButton>
                    </Box>
                </Box>

                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                    <Tabs value={tabValue} onChange={handleTabChange}>
                        <Tab label="QC1 Print" />
                        <Tab label="QC1 Online" />
                    </Tabs>

                    {!isPreviewMode && (
                        <ToggleButtonGroup
                            value={viewMode}
                            exclusive
                            onChange={handleViewModeChange}
                            size="small"
                            color="primary"
                        >
                            <ToggleButton value="list" aria-label="list view">
                                <ViewListIcon sx={{ mr: 1 }} /> List
                            </ToggleButton>
                            <ToggleButton value="table" aria-label="table view">
                                <ViewModuleIcon sx={{ mr: 1 }} /> Table Form
                            </ToggleButton>
                        </ToggleButtonGroup>
                    )}
                </Box>

                <Box sx={{ flexGrow: 1, overflowY: "auto", overflowX: "auto", mb: 2, p: 1 }}>
                    {isPreviewMode ? (
                        /* LIVE PREVIEW MODE */
                        <Box sx={{ minWidth: "max-content" }}>
                            <Typography variant="caption" color="textSecondary" sx={{ mb: 2, display: 'block' }}>
                                <b>Preview Mode:</b> This is how your table will look. You can resize columns here to fine-tune the look.
                            </Typography>
                            <DragDropContext onDragEnd={onDragEnd}>
                                <TableContainer component={Paper} variant="outlined" sx={{ overflowX: 'visible' }}>
                                    <Table size="small" stickyHeader>
                                        <TableHead>
                                            <Droppable droppableId="table-headers" direction="horizontal">
                                                {(provided) => (
                                                    <TableRow
                                                        ref={provided.innerRef}
                                                        {...provided.droppableProps}
                                                        sx={{ bgcolor: 'primary.main' }}
                                                    >
                                                        <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 50, borderRight: '1px solid rgba(255,255,255,0.2)' }}>#</TableCell>
                                                        {currentCols.map((col, index) => {
                                                            if (col.hidden) return null;
                                                            return (
                                                                <Draggable key={col.dataKey} draggableId={col.dataKey} index={index}>
                                                                    {(provided) => (
                                                                        <TableCell
                                                                            ref={provided.innerRef}
                                                                            {...provided.draggableProps}
                                                                            sx={{
                                                                                color: 'white',
                                                                                fontWeight: 'bold',
                                                                                width: col.width,
                                                                                minWidth: col.width,
                                                                                textAlign: 'center',
                                                                                borderRight: '1px solid rgba(255,255,255,0.2)',
                                                                                position: 'relative',
                                                                                p: 0,
                                                                                height: 40
                                                                            }}
                                                                        >
                                                                            <Box
                                                                                {...provided.dragHandleProps}
                                                                                sx={{
                                                                                    display: 'flex',
                                                                                    alignItems: 'center',
                                                                                    justifyContent: 'center',
                                                                                    gap: 1,
                                                                                    width: '100%',
                                                                                    height: '100%',
                                                                                    cursor: 'grab'
                                                                                }}
                                                                            >
                                                                                <DragIcon fontSize="small" />
                                                                                <Typography variant="body2" sx={{ fontWeight: 'bold', fontSize: '0.75rem' }}>
                                                                                    {col.label}
                                                                                </Typography>
                                                                            </Box>

                                                                            {/* Resize Handle */}
                                                                            <Box
                                                                                onMouseDown={(e) => handleResizeStart(e, index, col.width)}
                                                                                sx={{
                                                                                    position: 'absolute',
                                                                                    right: 0,
                                                                                    top: 0,
                                                                                    bottom: 0,
                                                                                    width: '5px',
                                                                                    cursor: 'col-resize',
                                                                                    '&:hover': {
                                                                                        bgcolor: 'secondary.main',
                                                                                    },
                                                                                    zIndex: 10
                                                                                }}
                                                                            />

                                                                            {/* Live Size Indicator */}
                                                                            {resizing?.index === index && (
                                                                                <Box sx={{
                                                                                    position: 'absolute',
                                                                                    top: -25,
                                                                                    left: '50%',
                                                                                    transform: 'translateX(-50%)',
                                                                                    bgcolor: 'secondary.main',
                                                                                    color: 'white',
                                                                                    px: 1,
                                                                                    borderRadius: 1,
                                                                                    fontSize: '0.7rem',
                                                                                    zIndex: 20
                                                                                }}>
                                                                                    {Math.round(col.width)}px
                                                                                </Box>
                                                                            )}
                                                                        </TableCell>
                                                                    )}
                                                                </Draggable>
                                                            );
                                                        })}
                                                        {provided.placeholder}
                                                    </TableRow>
                                                )}
                                            </Droppable>
                                        </TableHead>
                                        <TableBody>
                                            {dummyData.map((row, rowIndex) => (
                                                <TableRow key={`preview-${rowIndex}`} hover>
                                                    <TableCell sx={{ borderRight: '1px solid divider', textAlign: 'center', color: 'text.secondary' }}>
                                                        {rowIndex + 1}
                                                    </TableCell>
                                                    {currentCols.map((col) => {
                                                        if (col.hidden) return null;
                                                        return (
                                                            <TableCell
                                                                key={`preview-${rowIndex}-${col.dataKey}`}
                                                                sx={{
                                                                    borderRight: '1px solid divider',
                                                                    width: col.width,
                                                                    minWidth: col.width,
                                                                    maxWidth: col.width,
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis',
                                                                    whiteSpace: 'nowrap',
                                                                    p: 1,
                                                                    fontSize: '0.75rem',
                                                                }}
                                                            >
                                                                {renderPreviewCell(col, row)}
                                                            </TableCell>
                                                        );
                                                    })}
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </DragDropContext>
                        </Box>
                    ) : (
                        /* EDIT MODE */
                        viewMode === "list" ? (
                            <DragDropContext onDragEnd={onDragEnd}>
                                <Droppable droppableId="columns">
                                    {(provided) => (
                                        <List {...provided.droppableProps} ref={provided.innerRef} sx={{ maxWidth: 600, mx: "auto" }}>
                                            {currentCols.map((col, index) => (
                                                <Draggable
                                                    key={col.dataKey}
                                                    draggableId={col.dataKey}
                                                    index={index}
                                                >
                                                    {(provided) => (
                                                        <ListItem
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            sx={{
                                                                bgcolor: "background.paper",
                                                                mb: 1,
                                                                border: "1px solid",
                                                                borderColor: "divider",
                                                                borderRadius: 1,
                                                            }}
                                                        >
                                                            <ListItemIcon {...provided.dragHandleProps}>
                                                                <DragIcon />
                                                            </ListItemIcon>
                                                            <ListItemText
                                                                primary={col.label}
                                                                secondary={col.dataKey}
                                                                sx={{ width: "40%" }}
                                                            />
                                                            <Box
                                                                sx={{
                                                                    display: "flex",
                                                                    alignItems: "center",
                                                                    gap: 2,
                                                                }}
                                                            >
                                                                <TextField
                                                                    label="Width"
                                                                    type="number"
                                                                    size="small"
                                                                    value={col.width}
                                                                    onChange={(e) =>
                                                                        handleWidthChange(index, e.target.value)
                                                                    }
                                                                    sx={{ width: 80 }}
                                                                />
                                                                <FormControlLabel
                                                                    control={
                                                                        <Switch
                                                                            size="small"
                                                                            checked={!col.hidden}
                                                                            onChange={() => handleToggleVisibility(index)}
                                                                        />
                                                                    }
                                                                    label="Visible"
                                                                />
                                                            </Box>
                                                        </ListItem>
                                                    )}
                                                </Draggable>
                                            ))}
                                            {provided.placeholder}
                                        </List>
                                    )}
                                </Droppable>
                            </DragDropContext>
                        ) : (
                            <Box sx={{ minWidth: "max-content" }}>
                                <Typography variant="caption" color="textSecondary" sx={{ mb: 2, display: 'block' }}>
                                    <b>Edit Mode:</b> Adjust widths and visibility below. Switch to "Live Preview" to see the final look.
                                </Typography>

                                <DragDropContext onDragEnd={onDragEnd}>
                                    <TableContainer component={Paper} variant="outlined" sx={{ overflowX: 'visible' }}>
                                        <Table size="small">
                                            <TableHead>
                                                <Droppable droppableId="table-headers" direction="horizontal">
                                                    {(provided) => (
                                                        <TableRow
                                                            ref={provided.innerRef}
                                                            {...provided.droppableProps}
                                                            sx={{ bgcolor: 'primary.main' }}
                                                        >
                                                            <TableCell sx={{ color: 'white', fontWeight: 'bold', minWidth: 50, borderRight: '1px solid rgba(255,255,255,0.2)' }}>#</TableCell>
                                                            {currentCols.map((col, index) => (
                                                                <Draggable key={col.dataKey} draggableId={col.dataKey} index={index}>
                                                                    {(provided) => (
                                                                        <TableCell
                                                                            ref={provided.innerRef}
                                                                            {...provided.draggableProps}
                                                                            sx={{
                                                                                color: 'white',
                                                                                fontWeight: 'bold',
                                                                                width: col.width,
                                                                                minWidth: col.width,
                                                                                textAlign: 'center',
                                                                                borderRight: '1px solid rgba(255,255,255,0.2)',
                                                                                bgcolor: col.hidden ? 'rgba(0,0,0,0.2)' : 'inherit',
                                                                                position: 'relative',
                                                                                p: 0,
                                                                                height: 40
                                                                            }}
                                                                        >
                                                                            <Box
                                                                                {...provided.dragHandleProps}
                                                                                sx={{
                                                                                    display: 'flex',
                                                                                    alignItems: 'center',
                                                                                    justifyContent: 'center',
                                                                                    gap: 1,
                                                                                    width: '100%',
                                                                                    height: '100%',
                                                                                    cursor: 'grab'
                                                                                }}
                                                                            >
                                                                                <DragIcon fontSize="small" />
                                                                                <Typography variant="body2" sx={{ fontWeight: 'bold', fontSize: '0.75rem' }}>
                                                                                    {col.label}
                                                                                </Typography>
                                                                            </Box>

                                                                            {/* Resize Handle */}
                                                                            <Box
                                                                                onMouseDown={(e) => handleResizeStart(e, index, col.width)}
                                                                                sx={{
                                                                                    position: 'absolute',
                                                                                    right: 0,
                                                                                    top: 0,
                                                                                    bottom: 0,
                                                                                    width: '5px',
                                                                                    cursor: 'col-resize',
                                                                                    '&:hover': {
                                                                                        bgcolor: 'secondary.main',
                                                                                    },
                                                                                    zIndex: 10
                                                                                }}
                                                                            />

                                                                            {/* Live Size Indicator */}
                                                                            {resizing?.index === index && (
                                                                                <Box sx={{
                                                                                    position: 'absolute',
                                                                                    top: -25,
                                                                                    left: '50%',
                                                                                    transform: 'translateX(-50%)',
                                                                                    bgcolor: 'secondary.main',
                                                                                    color: 'white',
                                                                                    px: 1,
                                                                                    borderRadius: 1,
                                                                                    fontSize: '0.7rem',
                                                                                    zIndex: 20
                                                                                }}>
                                                                                    {Math.round(col.width)}px
                                                                                </Box>
                                                                            )}
                                                                        </TableCell>
                                                                    )}
                                                                </Draggable>
                                                            ))}
                                                            {provided.placeholder}
                                                        </TableRow>
                                                    )}
                                                </Droppable>
                                            </TableHead>
                                            <TableBody>
                                                {/* Width Row */}
                                                <TableRow sx={{ bgcolor: 'action.hover' }}>
                                                    <TableCell sx={{ fontWeight: 'bold', borderRight: '1px solid divider' }}>Width</TableCell>
                                                    {currentCols.map((col, index) => (
                                                        <TableCell key={`width-${col.dataKey}`} sx={{ borderRight: '1px solid divider', p: 1, width: col.width, minWidth: col.width }}>
                                                            <TextField
                                                                type="number"
                                                                size="small"
                                                                value={Math.round(col.width)}
                                                                onChange={(e) => handleWidthChange(index, e.target.value)}
                                                                sx={{ width: '100%', '& .MuiInputBase-input': { textAlign: 'center', fontSize: '0.75rem' } }}
                                                            />
                                                        </TableCell>
                                                    ))}
                                                </TableRow>
                                                {/* Visibility Row */}
                                                <TableRow>
                                                    <TableCell sx={{ fontWeight: 'bold', borderRight: '1px solid divider' }}>Visible</TableCell>
                                                    {currentCols.map((col, index) => (
                                                        <TableCell key={`vis-${col.dataKey}`} sx={{ borderRight: '1px solid divider', textAlign: 'center', width: col.width, minWidth: col.width }}>
                                                            <Switch
                                                                size="small"
                                                                checked={!col.hidden}
                                                                onChange={() => handleToggleVisibility(index)}
                                                            />
                                                        </TableCell>
                                                    ))}
                                                </TableRow>
                                                {/* DataKey Row */}
                                                <TableRow sx={{ bgcolor: 'action.hover' }}>
                                                    <TableCell sx={{ fontWeight: 'bold', borderRight: '1px solid divider' }}>Key</TableCell>
                                                    {currentCols.map((col) => (
                                                        <TableCell key={`key-${col.dataKey}`} sx={{ borderRight: '1px solid divider', textAlign: 'center', color: 'text.disabled', fontSize: '0.65rem', width: col.width, minWidth: col.width }}>
                                                            {col.dataKey}
                                                        </TableCell>
                                                    ))}
                                                </TableRow>
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </DragDropContext>
                            </Box>
                        )
                    )}
                </Box>

                <Divider sx={{ mb: 2 }} />

                <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
                    <Button
                        variant="outlined"
                        startIcon={<RestoreIcon />}
                        onClick={handleReset}
                    >
                        Reset Default
                    </Button>
                    <Button
                        variant="contained"
                        startIcon={<SaveIcon />}
                        onClick={handleSave}
                    >
                        Save Changes
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
};

export default QC1TableCustomizationModal;
