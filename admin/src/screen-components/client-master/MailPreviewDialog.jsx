import * as React from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    IconButton,
    styled,
    useTheme,
    Typography,
    Box,
    CircularProgress,
    Button,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import PropTypes from "prop-types";
import DOMPurify from "dompurify";
import { previewMail } from "../../api/manualSendMail/manualSendMail";
import { TEXT_COLORS } from "../../constants/colors";

const BootstrapDialog = styled(Dialog)(({ theme }) => ({
    "& .MuiDialog-paper": {
        width: "min(92vw, 1400px)",
        maxHeight: "90vh",
        minHeight: "82vh",
    },
    "& .MuiDialogActions-root": {
        padding: theme.spacing(1.5),
        paddingTop: theme.spacing(1),
    },
}));

// TODO: Later replace hardcoded fallback with dynamic clientId
const FALLBACK_CLIENT_ID = "DEMC";

export default function MailPreviewDialog({ open, onClose, clientId, fromDate, toDate, mailerLogic, mailerFormat }) {
    const theme = useTheme();

    const [state, setState] = React.useState({
        loading: false,
        error: null,
        htmlContent: "",
    });

    const [showScrollUp, setShowScrollUp] = React.useState(false);
    const [showScrollDown, setShowScrollDown] = React.useState(false);
    const emailPreviewRef = React.useRef(null);

    // Use provided clientId, fallback to DEMC
    const effectiveClientId = clientId || FALLBACK_CLIENT_ID;

    const fetchPreview = React.useCallback(async () => {
        try {
            setState({ loading: true, error: null, htmlContent: "" });
            const { htmlContent } = await previewMail(effectiveClientId, fromDate || "", toDate || "", { mailerLogic, mailerFormat });

            const content = typeof htmlContent === "string" ? htmlContent : "";

            if (content) {
                const sanitizedHtml = DOMPurify.sanitize(content, {
                    ADD_ATTR: ["target", "rel"],
                });
                setState({ htmlContent: sanitizedHtml, error: null, loading: false });
            } else {
                setState({ htmlContent: "", error: "No preview content available.", loading: false });
            }
        } catch {
            setState({ htmlContent: "", error: "Failed to load preview.", loading: false });
        }
    }, [effectiveClientId, fromDate, toDate, mailerLogic, mailerFormat]);

    React.useEffect(() => {
        if (open) {
            fetchPreview();
        } else {
            setState({ loading: false, error: null, htmlContent: "" });
            setShowScrollUp(false);
            setShowScrollDown(false);
        }
    }, [open, fetchPreview]);

    // Handle scroll visibility and link setup
    React.useEffect(() => {
        if (!state.htmlContent || state.loading || !emailPreviewRef.current) return;

        const container = emailPreviewRef.current;
        const links = container.querySelectorAll("a");

        links?.forEach((link) => {
            link.setAttribute("target", "_blank");
            link.setAttribute("rel", "noopener noreferrer");
        });

        const handleLinkClick = (event) => {
            const anchor = event.target.closest("a");
            if (!anchor || !container.contains(anchor)) return;
            event.preventDefault();
            const href = anchor.getAttribute("href");
            if (href) window.open(href, "_blank", "noopener,noreferrer");
        };

        const checkScrollPosition = () => {
            const { scrollTop, scrollHeight, clientHeight } = container;
            const hasScroll = scrollHeight > clientHeight;
            setShowScrollUp(hasScroll && scrollTop > 50);
            setShowScrollDown(hasScroll && scrollTop < scrollHeight - clientHeight - 50);
        };

        container.addEventListener("click", handleLinkClick);
        container.addEventListener("scroll", checkScrollPosition);
        setTimeout(checkScrollPosition, 100);

        return () => {
            container.removeEventListener("click", handleLinkClick);
            container.removeEventListener("scroll", checkScrollPosition);
        };
    }, [state.htmlContent, state.loading]);

    const handleScrollUp = () => {
        if (emailPreviewRef.current) {
            const scrollAmount = emailPreviewRef.current.clientHeight * 0.8;
            emailPreviewRef.current.scrollBy({ top: -scrollAmount, behavior: "smooth" });
        }
    };

    const handleScrollDown = () => {
        if (emailPreviewRef.current) {
            const scrollAmount = emailPreviewRef.current.clientHeight * 0.8;
            emailPreviewRef.current.scrollBy({ top: scrollAmount, behavior: "smooth" });
        }
    };

    return (
        <BootstrapDialog
            onClose={onClose}
            aria-labelledby="mail-preview-dialog-title"
            open={open}
            maxWidth={false}
        >
            <DialogTitle sx={{ m: 0, px: 1.5, py: 1.25 }} id="mail-preview-dialog-title">
                Mail Format Preview
            </DialogTitle>
            <IconButton
                aria-label="close"
                onClick={onClose}
                sx={{
                    position: "absolute",
                    right: 8,
                    top: 8,
                    color: theme.palette.grey[500],
                }}
            >
                <CloseIcon />
            </IconButton>

            <DialogContent
                dividers
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    minHeight: 0,
                    overflow: "hidden",
                    px: 1.5,
                    py: 1.5,
                }}
            >
                <Typography
                    variant="caption"
                    sx={{
                        fontStyle: "italic",
                        fontWeight: "bold",
                        color: TEXT_COLORS.muted,
                        mb: 1,
                        flexShrink: 0,
                    }}
                >
                    *User should not click on navigation links — they will not work in
                    preview.
                </Typography>

                {state.loading && (
                    <Box
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        flexDirection="column"
                        sx={{
                            height: "100%",
                            minHeight: "400px",
                            textAlign: "center",
                            flex: 1,
                        }}
                    >
                        <CircularProgress color="secondary" />
                        <Typography
                            variant="body2"
                            sx={{
                                mt: 2,
                                fontStyle: "italic",
                                fontWeight: "bold",
                                color: TEXT_COLORS.muted,
                            }}
                        >
                            Loading mail preview... 💌✨
                        </Typography>
                    </Box>
                )}

                {!state.loading && state.htmlContent && (
                    <Box
                        sx={{
                            flex: 1,
                            minHeight: 0,
                            display: "flex",
                            flexDirection: "column",
                            overflow: "hidden",
                            position: "relative",
                        }}
                    >
                        <Box
                            ref={emailPreviewRef}
                            id="mail-format-preview"
                            dangerouslySetInnerHTML={{ __html: state.htmlContent }}
                            sx={{
                                width: "100%",
                                flex: 1,
                                overflowY: "auto",
                                overflowX: "hidden",
                                border: "1px solid",
                                borderColor: "divider",
                                borderRadius: 1,
                                p: 1.5,
                                "&::-webkit-scrollbar": { width: "7px" },
                                "&::-webkit-scrollbar-track": {
                                    backgroundColor: "grey.100",
                                    borderRadius: "4px",
                                },
                                "&::-webkit-scrollbar-thumb": {
                                    backgroundColor: "grey.400",
                                    borderRadius: "4px",
                                    "&:hover": { backgroundColor: "grey.500" },
                                },
                            }}
                        />

                        {showScrollUp && (
                            <IconButton
                                onClick={handleScrollUp}
                                sx={{
                                    position: "absolute",
                                    bottom: 80,
                                    right: 16,
                                    backgroundColor: "primary.main",
                                    color: "primary.contrastText",
                                    boxShadow: (t) =>
                                        `0 4px 12px ${t.palette.mode === "dark" ? "rgba(0,0,0,0.4)" : "rgba(0,0,0,0.2)"}`,
                                    "&:hover": {
                                        backgroundColor: "primary.dark",
                                        transform: "translateY(-2px)",
                                    },
                                    transition: "all 0.3s ease",
                                    zIndex: 10,
                                }}
                                aria-label="Scroll up"
                            >
                                <KeyboardArrowUpIcon />
                            </IconButton>
                        )}

                        {showScrollDown && (
                            <IconButton
                                onClick={handleScrollDown}
                                sx={{
                                    position: "absolute",
                                    bottom: 16,
                                    right: 16,
                                    backgroundColor: "primary.main",
                                    color: "primary.contrastText",
                                    boxShadow: (t) =>
                                        `0 4px 12px ${t.palette.mode === "dark" ? "rgba(0,0,0,0.4)" : "rgba(0,0,0,0.2)"}`,
                                    "&:hover": {
                                        backgroundColor: "primary.dark",
                                        transform: "translateY(2px)",
                                    },
                                    transition: "all 0.3s ease",
                                    zIndex: 10,
                                }}
                                aria-label="Scroll down"
                            >
                                <KeyboardArrowDownIcon />
                            </IconButton>
                        )}
                    </Box>
                )}

                {!state.loading && state.error && (
                    <Typography
                        color="error"
                        sx={{
                            p: 2,
                            textAlign: "center",
                            flex: 1,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        {state.error}
                    </Typography>
                )}
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose} color="primary">
                    Close
                </Button>
            </DialogActions>
        </BootstrapDialog>
    );
}

MailPreviewDialog.propTypes = {
    open: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    clientId: PropTypes.string,
    fromDate: PropTypes.string,
    toDate: PropTypes.string,
    mailerLogic: PropTypes.string,
    mailerFormat: PropTypes.string,
};
