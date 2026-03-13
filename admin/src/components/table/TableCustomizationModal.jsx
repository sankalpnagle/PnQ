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
} from "@mui/icons-material";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import { printColumns, onlineColumns } from "../../constants/tableColumns";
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
    if (tabIndex === 0) { // Print
        return [
            {
                company: "Tata Motors",
                headline: "Tata Motors shares jump 5% after strong Q3 results",
                publication: "Economic Times",
                link: "Link",
                author: "Ravi Kumar",
                keyword: "Automobile",
                headerSpace: "12",
                manualProminence: "High",
                space: "150",
                reportingTone: "Positive",
                reportingSubject: "Earnings",
                remarks: "Key article",
                detailSummary: "The company reported a significant increase in net profit...",
                category: "Business",
                subcategory: "Auto",
                headSummary: "Q3 Results",
                articleId: "ART-1001",
                articleDate: "2023-10-25",
                uploadDate: "2023-10-26",
                box: "Yes",
                boxValue: "5000",
                value: "Yes",
                photoValue: "2000",
                page: "3",
                pageValue: "15000",
                qc1By: "Admin",
                qc1On: "2023-10-26",
                qc2By: "Manager",
                qc2On: "2023-10-27",
                partialQcBy: "-",
                partialQcOn: "-"
            },
            {
                company: "Infosys",
                headline: "Infosys announces new AI initiative",
                publication: "Mint",
                link: "Link",
                author: "Sarah Jones",
                keyword: "IT Services",
                headerSpace: "10",
                manualProminence: "Medium",
                space: "120",
                reportingTone: "Neutral",
                reportingSubject: "Technology",
                remarks: "-",
                detailSummary: "Infosys to train 100k employees in generative AI...",
                category: "Technology",
                subcategory: "IT",
                headSummary: "AI Push",
                articleId: "ART-1002",
                articleDate: "2023-10-24",
                uploadDate: "2023-10-25",
                box: "No",
                boxValue: "0",
                value: "No",
                photoValue: "0",
                page: "5",
                pageValue: "8000",
                qc1By: "Editor",
                qc1On: "2023-10-25",
                qc2By: "-",
                qc2On: "-",
                partialQcBy: "-",
                partialQcOn: "-"
            },
            {
                company: "Reliance Ind",
                headline: "Reliance to expand retail footprint in rural India",
                publication: "Business Standard",
                link: "Link",
                author: "Amit Shah",
                keyword: "Retail",
                headerSpace: "15",
                manualProminence: "High",
                space: "200",
                reportingTone: "Positive",
                reportingSubject: "Expansion",
                remarks: "Strategic move",
                detailSummary: "Reliance Retail plans to open 500 new stores...",
                category: "Business",
                subcategory: "Retail",
                headSummary: "Retail Expansion",
                articleId: "ART-1003",
                articleDate: "2023-10-23",
                uploadDate: "2023-10-24",
                box: "Yes",
                boxValue: "6000",
                value: "Yes",
                photoValue: "2500",
                page: "1",
                pageValue: "25000",
                qc1By: "Admin",
                qc1On: "2023-10-24",
                qc2By: "Manager",
                qc2On: "2023-10-25",
                partialQcBy: "-",
                partialQcOn: "-"
            },
            {
                company: "HDFC Bank",
                headline: "HDFC Bank merges with HDFC Ltd",
                publication: "Financial Express",
                link: "Link",
                author: "Neha Gupta",
                keyword: "Banking",
                headerSpace: "14",
                manualProminence: "Very High",
                space: "180",
                reportingTone: "Neutral",
                reportingSubject: "Merger",
                remarks: "Mega merger",
                detailSummary: "The merger of HDFC Bank and HDFC Ltd is complete...",
                category: "Finance",
                subcategory: "Banking",
                headSummary: "Merger Update",
                articleId: "ART-1004",
                articleDate: "2023-10-22",
                uploadDate: "2023-10-23",
                box: "No",
                boxValue: "0",
                value: "No",
                photoValue: "0",
                page: "2",
                pageValue: "12000",
                qc1By: "Editor",
                qc1On: "2023-10-23",
                qc2By: "-",
                qc2On: "-",
                partialQcBy: "-",
                partialQcOn: "-"
            },
            {
                company: "TCS",
                headline: "TCS bags major deal from UK insurer",
                publication: "The Hindu",
                link: "Link",
                author: "Vikram Singh",
                keyword: "IT Services",
                headerSpace: "11",
                manualProminence: "Medium",
                space: "130",
                reportingTone: "Positive",
                reportingSubject: "Deal Win",
                remarks: "-",
                detailSummary: "TCS has secured a multi-year contract...",
                category: "Technology",
                subcategory: "IT",
                headSummary: "New Deal",
                articleId: "ART-1005",
                articleDate: "2023-10-21",
                uploadDate: "2023-10-22",
                box: "Yes",
                boxValue: "4000",
                value: "Yes",
                photoValue: "1500",
                page: "4",
                pageValue: "10000",
                qc1By: "Staff A",
                qc1On: "2023-10-22",
                qc2By: "Manager",
                qc2On: "2023-10-23",
                partialQcBy: "-",
                partialQcOn: "-"
            },
            {
                company: "Maruti Suzuki",
                headline: "Maruti to launch new EV in 2025",
                publication: "Times of India",
                link: "Link",
                author: "Rahul Dravid",
                keyword: "Automobile",
                headerSpace: "13",
                manualProminence: "High",
                space: "160",
                reportingTone: "Positive",
                reportingSubject: "Product Launch",
                remarks: "EV Strategy",
                detailSummary: "Maruti Suzuki outlined its EV roadmap...",
                category: "Business",
                subcategory: "Auto",
                headSummary: "EV Plans",
                articleId: "ART-1006",
                articleDate: "2023-10-20",
                uploadDate: "2023-10-21",
                box: "No",
                boxValue: "0",
                value: "Yes",
                photoValue: "3000",
                page: "6",
                pageValue: "9000",
                qc1By: "Admin",
                qc1On: "2023-10-21",
                qc2By: "-",
                qc2On: "-",
                partialQcBy: "-",
                partialQcOn: "-"
            },
            {
                company: "Wipro",
                headline: "Wipro CEO discusses future outlook",
                publication: "Economic Times",
                link: "Link",
                author: "Anjali Rao",
                keyword: "IT Services",
                headerSpace: "9",
                manualProminence: "Low",
                space: "100",
                reportingTone: "Neutral",
                reportingSubject: "Management",
                remarks: "-",
                detailSummary: "Wipro CEO remains cautiously optimistic...",
                category: "Technology",
                subcategory: "IT",
                headSummary: "CEO Interview",
                articleId: "ART-1007",
                articleDate: "2023-10-19",
                uploadDate: "2023-10-20",
                box: "No",
                boxValue: "0",
                value: "No",
                photoValue: "0",
                page: "8",
                pageValue: "6000",
                qc1By: "Editor",
                qc1On: "2023-10-20",
                qc2By: "-",
                qc2On: "-",
                partialQcBy: "-",
                partialQcOn: "-"
            },
            {
                company: "Adani Green",
                headline: "Adani Green commissions new solar plant",
                publication: "Mint",
                link: "Link",
                author: "Karan Johar",
                keyword: "Energy",
                headerSpace: "12",
                manualProminence: "Medium",
                space: "140",
                reportingTone: "Positive",
                reportingSubject: "Infrastructure",
                remarks: "Green Energy",
                detailSummary: "Adani Green Energy has commissioned a 150MW solar plant...",
                category: "Business",
                subcategory: "Energy",
                headSummary: "Solar Project",
                articleId: "ART-1008",
                articleDate: "2023-10-18",
                uploadDate: "2023-10-19",
                box: "Yes",
                boxValue: "4500",
                value: "Yes",
                photoValue: "1800",
                page: "7",
                pageValue: "9500",
                qc1By: "Staff B",
                qc1On: "2023-10-19",
                qc2By: "Manager",
                qc2On: "2023-10-20",
                partialQcBy: "-",
                partialQcOn: "-"
            },
            {
                company: "ICICI Bank",
                headline: "ICICI Bank launches new credit card",
                publication: "Business Standard",
                link: "Link",
                author: "Pooja Hegde",
                keyword: "Banking",
                headerSpace: "10",
                manualProminence: "Low",
                space: "110",
                reportingTone: "Neutral",
                reportingSubject: "Product",
                remarks: "-",
                detailSummary: "ICICI Bank has partnered with...",
                category: "Finance",
                subcategory: "Banking",
                headSummary: "New Card",
                articleId: "ART-1009",
                articleDate: "2023-10-17",
                uploadDate: "2023-10-18",
                box: "No",
                boxValue: "0",
                value: "No",
                photoValue: "0",
                page: "9",
                pageValue: "5000",
                qc1By: "Admin",
                qc1On: "2023-10-18",
                qc2By: "-",
                qc2On: "-",
                partialQcBy: "-",
                partialQcOn: "-"
            },
            {
                company: "Bharti Airtel",
                headline: "Airtel 5G Plus now in 500 cities",
                publication: "Financial Express",
                link: "Link",
                author: "Sunil Mittal",
                keyword: "Telecom",
                headerSpace: "14",
                manualProminence: "High",
                space: "170",
                reportingTone: "Positive",
                reportingSubject: "Expansion",
                remarks: "Milestone",
                detailSummary: "Bharti Airtel announced that its 5G service...",
                category: "Business",
                subcategory: "Telecom",
                headSummary: "5G Rollout",
                articleId: "ART-1010",
                articleDate: "2023-10-16",
                uploadDate: "2023-10-17",
                box: "Yes",
                boxValue: "5500",
                value: "Yes",
                photoValue: "2200",
                page: "2",
                pageValue: "18000",
                qc1By: "Editor",
                qc1On: "2023-10-17",
                qc2By: "Manager",
                qc2On: "2023-10-18",
                partialQcBy: "-",
                partialQcOn: "-"
            }
        ];
    } else { // Online
        return [
            {
                company: "Reliance Jio",
                headline: "Jio launches AirFiber in 8 cities",
                publication: "TechCrunch",
                link: "Link",
                author: "Alex Chen",
                remarks: "Major launch",
                prominence: "High",
                tone: "Positive",
                subject: "Telecom",
                keyword: "5G",
                detailSummary: "Reliance Jio has officially launched its AirFiber service...",
                subcategory: "Telecom",
                headSummary: "AirFiber Launch",
                classification: "News",
                qc1: "Done",
                qc2: "Pending",
                socialFeedId: "SF-5001",
                companyId: "COMP-001",
                feedDate: "2023-09-19",
                uploadDate: "2023-09-19",
                continent: "Asia",
                country: "India",
                state: "Maharashtra",
                language: "English",
                hasImage: "Yes",
                hasVideo: "No",
                qc1By: "Staff A",
                qc1On: "2023-09-19",
                qc2By: "-",
                qc2On: "-",
                partialQcBy: "-",
                partialQcOn: "-",
                qc3Status: "Pending"
            },
            {
                company: "Zomato",
                headline: "Zomato stock hits 52-week high",
                publication: "MoneyControl",
                link: "Link",
                author: "Priya Singh",
                remarks: "-",
                prominence: "Medium",
                tone: "Positive",
                subject: "Markets",
                keyword: "Food Tech",
                detailSummary: "Shares of Zomato rallied to hit a fresh 52-week high...",
                subcategory: "E-commerce",
                headSummary: "Stock Rally",
                classification: "Market",
                qc1: "Done",
                qc2: "Done",
                socialFeedId: "SF-5002",
                companyId: "COMP-002",
                feedDate: "2023-10-15",
                uploadDate: "2023-10-15",
                continent: "Asia",
                country: "India",
                state: "Delhi",
                language: "English",
                hasImage: "Yes",
                hasVideo: "Yes",
                qc1By: "Staff B",
                qc1On: "2023-10-15",
                qc2By: "Manager",
                qc2On: "2023-10-16",
                partialQcBy: "-",
                partialQcOn: "-",
                qc3Status: "Approved"
            },
            {
                company: "Paytm",
                headline: "Paytm launches new soundbox",
                publication: "Inc42",
                link: "Link",
                author: "Rohan Das",
                remarks: "Product Update",
                prominence: "Medium",
                tone: "Neutral",
                subject: "Fintech",
                keyword: "Payments",
                detailSummary: "Paytm has introduced a new card soundbox...",
                subcategory: "Fintech",
                headSummary: "New Device",
                classification: "News",
                qc1: "Done",
                qc2: "Done",
                socialFeedId: "SF-5003",
                companyId: "COMP-003",
                feedDate: "2023-10-14",
                uploadDate: "2023-10-14",
                continent: "Asia",
                country: "India",
                state: "Karnataka",
                language: "English",
                hasImage: "Yes",
                hasVideo: "No",
                qc1By: "Admin",
                qc1On: "2023-10-14",
                qc2By: "Manager",
                qc2On: "2023-10-15",
                partialQcBy: "-",
                partialQcOn: "-",
                qc3Status: "Approved"
            },
            {
                company: "Ola Electric",
                headline: "Ola Electric raises $140M",
                publication: "TechCrunch",
                link: "Link",
                author: "Manish Singh",
                remarks: "Funding",
                prominence: "High",
                tone: "Positive",
                subject: "Startups",
                keyword: "EV",
                detailSummary: "Ola Electric has raised $140 million in a new round...",
                subcategory: "Auto",
                headSummary: "Funding Round",
                classification: "News",
                qc1: "Done",
                qc2: "Pending",
                socialFeedId: "SF-5004",
                companyId: "COMP-004",
                feedDate: "2023-10-13",
                uploadDate: "2023-10-13",
                continent: "Asia",
                country: "India",
                state: "Karnataka",
                language: "English",
                hasImage: "No",
                hasVideo: "No",
                qc1By: "Editor",
                qc1On: "2023-10-13",
                qc2By: "-",
                qc2On: "-",
                partialQcBy: "-",
                partialQcOn: "-",
                qc3Status: "Pending"
            },
            {
                company: "Flipkart",
                headline: "Flipkart Big Billion Days dates announced",
                publication: "NDTV Gadgets",
                link: "Link",
                author: "Sandeep Kumar",
                remarks: "Sale Event",
                prominence: "High",
                tone: "Neutral",
                subject: "E-commerce",
                keyword: "Sale",
                detailSummary: "Flipkart has revealed the dates for its annual sale...",
                subcategory: "E-commerce",
                headSummary: "Sale Dates",
                classification: "News",
                qc1: "Done",
                qc2: "Done",
                socialFeedId: "SF-5005",
                companyId: "COMP-005",
                feedDate: "2023-10-12",
                uploadDate: "2023-10-12",
                continent: "Asia",
                country: "India",
                state: "Karnataka",
                language: "English",
                hasImage: "Yes",
                hasVideo: "Yes",
                qc1By: "Staff A",
                qc1On: "2023-10-12",
                qc2By: "Manager",
                qc2On: "2023-10-13",
                partialQcBy: "-",
                partialQcOn: "-",
                qc3Status: "Approved"
            },
            {
                company: "Byju's",
                headline: "Byju's to lay off 2500 employees",
                publication: "Morning Context",
                link: "Link",
                author: "Pradeep S",
                remarks: "Negative news",
                prominence: "High",
                tone: "Negative",
                subject: "Corporate",
                keyword: "EdTech",
                detailSummary: "Edtech giant Byju's plans to cut 5% of its workforce...",
                subcategory: "EdTech",
                headSummary: "Layoffs",
                classification: "News",
                qc1: "Done",
                qc2: "Pending",
                socialFeedId: "SF-5006",
                companyId: "COMP-006",
                feedDate: "2023-10-11",
                uploadDate: "2023-10-11",
                continent: "Asia",
                country: "India",
                state: "Karnataka",
                language: "English",
                hasImage: "Yes",
                hasVideo: "No",
                qc1By: "Admin",
                qc1On: "2023-10-11",
                qc2By: "-",
                qc2On: "-",
                partialQcBy: "-",
                partialQcOn: "-",
                qc3Status: "Pending"
            },
            {
                company: "Swiggy",
                headline: "Swiggy integrates Dineout",
                publication: "YourStory",
                link: "Link",
                author: "Megha M",
                remarks: "-",
                prominence: "Medium",
                tone: "Positive",
                subject: "Product",
                keyword: "Food Tech",
                detailSummary: "Swiggy has fully integrated Dineout into its main app...",
                subcategory: "Food Tech",
                headSummary: "Integration",
                classification: "News",
                qc1: "Done",
                qc2: "Done",
                socialFeedId: "SF-5007",
                companyId: "COMP-007",
                feedDate: "2023-10-10",
                uploadDate: "2023-10-10",
                continent: "Asia",
                country: "India",
                state: "Karnataka",
                language: "English",
                hasImage: "Yes",
                hasVideo: "No",
                qc1By: "Staff B",
                qc1On: "2023-10-10",
                qc2By: "Manager",
                qc2On: "2023-10-11",
                partialQcBy: "-",
                partialQcOn: "-",
                qc3Status: "Approved"
            },
            {
                company: "Nykaa",
                headline: "Nykaa shares fall 3%",
                publication: "CNBC TV18",
                link: "Link",
                author: "Sonia Shenoy",
                remarks: "-",
                prominence: "Medium",
                tone: "Negative",
                subject: "Markets",
                keyword: "E-commerce",
                detailSummary: "Shares of Nykaa traded lower on Tuesday...",
                subcategory: "Beauty",
                headSummary: "Stock Drop",
                classification: "Market",
                qc1: "Done",
                qc2: "Pending",
                socialFeedId: "SF-5008",
                companyId: "COMP-008",
                feedDate: "2023-10-09",
                uploadDate: "2023-10-09",
                continent: "Asia",
                country: "India",
                state: "Maharashtra",
                language: "English",
                hasImage: "No",
                hasVideo: "No",
                qc1By: "Editor",
                qc1On: "2023-10-09",
                qc2By: "-",
                qc2On: "-",
                partialQcBy: "-",
                partialQcOn: "-",
                qc3Status: "Pending"
            },
            {
                company: "Delhivery",
                headline: "Delhivery launches same-day delivery",
                publication: "Logistics Insider",
                link: "Link",
                author: "Kunal Shah",
                remarks: "-",
                prominence: "Medium",
                tone: "Positive",
                subject: "Logistics",
                keyword: "Delivery",
                detailSummary: "Logistics major Delhivery has started same-day delivery...",
                subcategory: "Logistics",
                headSummary: "New Service",
                classification: "News",
                qc1: "Done",
                qc2: "Done",
                socialFeedId: "SF-5009",
                companyId: "COMP-009",
                feedDate: "2023-10-08",
                uploadDate: "2023-10-08",
                continent: "Asia",
                country: "India",
                state: "Delhi",
                language: "English",
                hasImage: "Yes",
                hasVideo: "No",
                qc1By: "Admin",
                qc1On: "2023-10-08",
                qc2By: "Manager",
                qc2On: "2023-10-09",
                partialQcBy: "-",
                partialQcOn: "-",
                qc3Status: "Approved"
            },
            {
                company: "Freshworks",
                headline: "Freshworks appoints new CRO",
                publication: "SaaS News",
                link: "Link",
                author: "Girish M",
                remarks: "Leadership change",
                prominence: "Low",
                tone: "Neutral",
                subject: "Management",
                keyword: "SaaS",
                detailSummary: "Freshworks has appointed a new Chief Revenue Officer...",
                subcategory: "SaaS",
                headSummary: "New Appointment",
                classification: "News",
                qc1: "Done",
                qc2: "Pending",
                socialFeedId: "SF-5010",
                companyId: "COMP-010",
                feedDate: "2023-10-07",
                uploadDate: "2023-10-07",
                continent: "North America",
                country: "USA",
                state: "California",
                language: "English",
                hasImage: "Yes",
                hasVideo: "No",
                qc1By: "Staff A",
                qc1On: "2023-10-07",
                qc2By: "-",
                qc2On: "-",
                partialQcBy: "-",
                partialQcOn: "-",
                qc3Status: "Pending"
            }
        ];
    }
};

const TableCustomizationModal = ({ open, handleClose }) => {
    const [tabValue, setTabValue] = useState(0);
    const [viewMode, setViewMode] = useState("table");
    const [isPreviewMode, setIsPreviewMode] = useState(false);
    const [printCols, setPrintCols] = useState([]);
    const [onlineCols, setOnlineCols] = useState([]);
    const [resizing, setResizing] = useState(null); // { index, startX, startWidth }

    useEffect(() => {
        if (open) {
            const savedPrint = localStorage.getItem("printTableColumns");
            const savedOnline = localStorage.getItem("onlineTableColumns");

            setPrintCols(savedPrint ? JSON.parse(savedPrint) : printColumns);
            setOnlineCols(savedOnline ? JSON.parse(savedOnline) : onlineColumns);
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
        localStorage.setItem("printTableColumns", JSON.stringify(printCols));
        localStorage.setItem("onlineTableColumns", JSON.stringify(onlineCols));
        toast.success("Table settings saved successfully!");
        handleClose();
        window.location.reload();
    };

    const handleReset = () => {
        if (tabValue === 0) {
            setPrintCols(printColumns);
        } else {
            setOnlineCols(onlineColumns);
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

    const currentCols = tabValue === 0 ? printCols : onlineCols;
    const dummyData = getDummyData(tabValue);

    return (
        <Modal open={open} onClose={handleClose}>
            <Box sx={style}>
                <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2, alignItems: 'center' }}>
                    <Typography variant="h6">Customize Table Columns</Typography>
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
                        <Tab label="QC2 Print" />
                        <Tab label="QC2 Online" />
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
                                                                {row[col.dataKey] || "-"}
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

export default TableCustomizationModal;