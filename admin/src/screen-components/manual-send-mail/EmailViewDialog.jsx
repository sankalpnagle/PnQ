import * as React from "react";
import {
  Button,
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
  FormControl,
  Select,
  MenuItem,
  Alert,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import TranslateIcon from "@mui/icons-material/Translate";
import { EmailBatchModal } from "./EmailBatchModal";
import HeadlineTranslateModal from "./components/HeadlineTranslateModal";
import InsertArticleModal from "./components/InsertArticleModal";
import ReassignArticleRelationshipModal from "./components/ReassignArticleRelationshipModal";
import PropTypes from "prop-types";
import DOMPurify from "dompurify";
import PreviewIcon from "@mui/icons-material/Preview";
import { previewMail, sendMail } from "../../api/manualSendMail/manualSendMail";
import {
  findArticlesToUpdate,
  updateHeadline,
} from "../../api/manualSendMail/headlineUpdate";
import { formatMediaDate } from "../../utils/formatMediaDate";
import { snack } from "../../@core/providers/SnackProvider";
import { updateSocialFeedHeader } from "../../api/qc1/online/online";
import { updateQc1PrintHeader } from "../../api/qc1/print/print";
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

export default function EmailViewDialog({ clientDetails }) {
  const theme = useTheme();
  const [open, setOpen] = React.useState(false);
  const [sendLoading, setSendLoading] = React.useState(false);
  const [openBatchModal, setOpenBatchModal] = React.useState(false);
  const [openInsertArticleModal, setOpenInsertArticleModal] =
    React.useState(false);
  const [openReassignRelationshipModal, setOpenReassignRelationshipModal] =
    React.useState(false);

  const [state, setState] = React.useState({
    loading: false,
    error: null,
    htmlContent: "",
  });

  const [mailType, setMailType] = React.useState("internal");
  const [showScrollUp, setShowScrollUp] = React.useState(false);
  const [showScrollDown, setShowScrollDown] = React.useState(false);
  const emailPreviewRef = React.useRef(null);
  const [headlineModalOpen, setHeadlineModalOpen] = React.useState(false);
  const [headlineQuery, setHeadlineQuery] = React.useState({
    clientId: clientDetails?.clientId || "",
    articleId: "",
    headline: "",
  });
  const [headlineResult, setHeadlineResult] = React.useState(null);
  const [headlineDraft, setHeadlineDraft] = React.useState("");
  const [findLoading, setFindLoading] = React.useState(false);
  const [updateLoading, setUpdateLoading] = React.useState(false);
  const [findError, setFindError] = React.useState("");
  const [updateError, setUpdateError] = React.useState("");
  const [updateSuccess, setUpdateSuccess] = React.useState("");
  const mailTypeOptions = ["internal", "external"];

  const handleMailTypeChange = (event) => {
    const value = event.target.value;
    const normalized = typeof value === "string" ? value : (value?.value ?? "");
    setMailType(mailTypeOptions.includes(normalized) ? normalized : "");
  };
  const normalizedMailType = mailTypeOptions.includes(mailType) ? mailType : "";

  const onClick = async () => {
    try {
      setState((prev) => ({ ...prev, loading: true, error: null }));

      const { htmlContent } = await previewMail(
        clientDetails?.clientId || "",
        clientDetails?.startDate || "",
        clientDetails?.endDate || "",
      );

      if (htmlContent) {
        const sanitizedHtml = DOMPurify.sanitize(htmlContent, {
          ADD_ATTR: ["target", "rel"], // allow target/_blank
        });

        setState((prev) => ({
          ...prev,
          htmlContent: sanitizedHtml,
          error: null,
          loading: false,
        }));
      } else {
        setState((prev) => ({
          ...prev,
          htmlContent: "",
          error: "No preview content available.",
          loading: false,
        }));
      }
    } catch (error) {
      setState((prev) => ({
        ...prev,
        htmlContent: "",
        error: "Failed to load preview.",
        loading: false,
      }));
    }
  };

  const handleClickOpen = async () => {
    if (!clientDetails?.clientId) {
      snack.warning("No client? No email magic. Choose your client please!");
      return;
    }
    setOpen(true);
    await onClick();
  };

  const handleClose = () => {
    setOpen(false);
    // Reset scroll states when closing
    setShowScrollUp(false);
    setShowScrollDown(false);
    // Reset scroll position
    if (emailPreviewRef.current) {
      emailPreviewRef.current.scrollTop = 0;
    }
  };

  const handleInsertArticleModalOpen = () => {
    if (!clientDetails?.clientId) {
      snack.warning("No client selected. Please choose a client first!");
      return;
    }
    setOpenInsertArticleModal(true);
  };

  const handleInsertArticleModalClose = () => {
    setOpenInsertArticleModal(false);
  };

  const handleReassignRelationshipModalOpen = () => {
    if (!clientDetails?.clientId) {
      snack.warning("No client selected. Please choose a client first!");
      return;
    }
    setOpenReassignRelationshipModal(true);
  };

  const handleReassignRelationshipModalClose = () => {
    setOpenReassignRelationshipModal(false);
  };

  const handleSendMailer = async () => {
    try {
      setSendLoading(true);
      const status = await sendMail(
        clientDetails?.clientId,
        clientDetails?.clientName,
        formatMediaDate(clientDetails?.startDate, "online"),
        formatMediaDate(clientDetails?.endDate, "online"),
        "both",
        mailType,
      );
      if (status === 200) {
        snack.success("Mailer sent successfully! 🎉");
        setOpen(false);
        setSendLoading(false);
      }
    } catch (error) {
      snack.error("Got error while sending email.");
      setSendLoading(false);
    }
  };

  // Handle scroll visibility and link setup
  React.useEffect(() => {
    if (!state.htmlContent || state.loading || !emailPreviewRef.current) {
      return;
    }

    const container = emailPreviewRef.current;
    const links = container.querySelectorAll("a");

    links?.forEach((link) => {
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
    });

    const handleLinkClick = (event) => {
      const anchor = event.target.closest("a");
      if (!anchor || !container.contains(anchor)) {
        return;
      }

      event.preventDefault();
      const href = anchor.getAttribute("href");
      if (href) {
        window.open(href, "_blank", "noopener,noreferrer");
      }
    };

    // Check scroll position initially
    const checkScrollPosition = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const hasScroll = scrollHeight > clientHeight;
      setShowScrollUp(hasScroll && scrollTop > 50);
      setShowScrollDown(
        hasScroll && scrollTop < scrollHeight - clientHeight - 50,
      );
    };

    container.addEventListener("click", handleLinkClick);
    container.addEventListener("scroll", checkScrollPosition);

    // Check initially and after content loads
    setTimeout(checkScrollPosition, 100);

    return () => {
      container.removeEventListener("click", handleLinkClick);
      container.removeEventListener("scroll", checkScrollPosition);
    };
  }, [state.htmlContent, state.loading]);

  const handleScrollUp = () => {
    if (emailPreviewRef.current) {
      const container = emailPreviewRef.current;
      const scrollAmount = container.clientHeight * 0.8; // Scroll 80% of visible height
      container.scrollBy({
        top: -scrollAmount,
        behavior: "smooth",
      });
    }
  };

  const handleScrollDown = () => {
    if (emailPreviewRef.current) {
      const container = emailPreviewRef.current;
      const scrollAmount = container.clientHeight * 0.8; // Scroll 80% of visible height
      container.scrollBy({
        top: scrollAmount,
        behavior: "smooth",
      });
    }
  };

  React.useEffect(() => {
    setHeadlineQuery((prev) => ({
      ...prev,
      clientId: clientDetails?.clientId || "",
    }));
  }, [clientDetails?.clientId]);

  const handleHeadlineModalOpen = () => {
    setHeadlineModalOpen(true);
    setFindError("");
    setUpdateError("");
    setUpdateSuccess("");
  };

  const handleHeadlineModalClose = () => {
    setHeadlineModalOpen(false);
  };

  const handleHeadlineClear = () => {
    setHeadlineQuery({
      clientId: clientDetails?.clientId || "",
      articleId: "",
      headline: "",
    });
    setHeadlineResult(null);
    setHeadlineDraft("");
    setFindError("");
    setUpdateError("");
    setUpdateSuccess("");
  };

  const buildFindParams = () => {
    const params = {};
    const clientId = headlineQuery.clientId?.trim();
    const headline = headlineQuery.headline?.trim();
    const articleIdRaw = headlineQuery.articleId?.toString().trim();

    if (clientId) {
      params.clientId = clientId;
    }
    if (articleIdRaw) {
      const parsed = Number(articleIdRaw);
      if (!Number.isNaN(parsed)) {
        params.articleId = parsed;
      }
    }
    if (headline) {
      params.headline = headline;
    }

    return params;
  };

  const handleFindArticle = async () => {
    const params = buildFindParams();

    if (!params.clientId) {
      setFindError("Client ID is required.");
      snack.warning("Client ID is required to find articles.");
      return;
    }

    try {
      setFindLoading(true);
      setFindError("");
      setUpdateError("");
      setUpdateSuccess("");
      setHeadlineResult(null);
      setHeadlineDraft("");
      const data = await findArticlesToUpdate(params);
      const result = data?.result?.[0] || null;

      if (!result) {
        setFindError("No matching article found.");
        return;
      }

      setHeadlineResult(result);
      setHeadlineDraft(result.headline || "");
    } catch (error) {
      const detail = error?.response?.data?.detail;
      setFindError(detail || "Failed to find article.");
    } finally {
      setFindLoading(false);
    }
  };

  const qc1OnlineUpdateHeadline = async () => {
    const data = {
      data: [
        {
          socialFeedId: headlineResult?.articleId,
          headline: headlineDraft.trim(),
        },
      ],
      qcType: "QCP",
    };
    await updateSocialFeedHeader(data);
  };

  const qc1PrintUpdateHeadline = async () => {
    const data = [
      {
        articleId: headlineResult?.articleId,
        headline: headlineDraft.trim(),
      },
    ];

    await updateQc1PrintHeader(data);
  };

  const handleHeadlineUpdate = async () => {
    const clientId = headlineQuery.clientId?.trim() || headlineResult?.clientId;
    const articleId = headlineResult?.articleId;
    const headline = headlineDraft.trim();
    const mediaType = headlineResult?.articleType;

    if (!clientId) {
      setUpdateError("Client ID is required.");
      snack.warning("Client ID is required to update headline.");
      return;
    }
    if (!articleId) {
      setUpdateError("Find an article before updating.");
      return;
    }
    if (!headline) {
      setUpdateError("Headline cannot be empty.");
      return;
    }

    try {
      setUpdateLoading(true);
      setUpdateError("");
      setUpdateSuccess("");
      const data = await updateHeadline({
        clientId,
        articleId: Number(articleId),
        headline,
      });

      if (data?.result?.status) {
        setUpdateSuccess(data?.result?.message || "Completed");
        setHeadlineResult((prev) =>
          prev
            ? {
                ...prev,
                headline,
              }
            : prev,
        );
        if (mediaType === "online") {
          await qc1OnlineUpdateHeadline();
        } else if (mediaType === "print") {
          await qc1PrintUpdateHeadline();
        }
        snack.success("Headline updated successfully.");
      } else {
        const message = data?.result?.message || "Headline update failed.";
        setUpdateError(message);
        snack.error(message);
      }
    } catch (error) {
      const detail = error?.response?.data?.detail;
      setUpdateError(detail || "Failed to update headline.");
      snack.error(detail || "Failed to update headline.");
    } finally {
      setUpdateLoading(false);
    }
  };

  return (
    <React.Fragment>
      <Button
        variant="outlined"
        onClick={handleClickOpen}
        size="small"
        color="primary"
        startIcon={<PreviewIcon />}
      >
        Mail Preview
      </Button>

      <BootstrapDialog
        onClose={handleClose}
        aria-labelledby="customized-dialog-title"
        open={open}
        maxWidth={false}
      >
        <DialogTitle
          sx={{ m: 0, px: 1.5, py: 1.25 }}
          id="customized-dialog-title"
        >
          Email Preview
        </DialogTitle>
        <IconButton
          aria-label="close"
          onClick={handleClose}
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
          <Alert severity="warning" sx={{ mb: 2 }}>
            Please verify the mailer before sending to the client
          </Alert>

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
                Hold on, loading your charming email preview... 💌✨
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
                id="email-preview"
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
                  "&::-webkit-scrollbar": {
                    width: "7px",
                  },
                  "&::-webkit-scrollbar-track": {
                    backgroundColor: "grey.100",
                    borderRadius: "4px",
                  },
                  "&::-webkit-scrollbar-thumb": {
                    backgroundColor: "grey.400",
                    borderRadius: "4px",
                    "&:hover": {
                      backgroundColor: "grey.500",
                    },
                  },
                }}
              />

              {/* Floating Scroll Up Button */}
              {showScrollUp && (
                <IconButton
                  onClick={handleScrollUp}
                  sx={{
                    position: "absolute",
                    bottom: 80,
                    right: 16,
                    backgroundColor: "primary.main",
                    color: "primary.contrastText",
                    boxShadow: (theme) =>
                      `0 4px 12px ${
                        theme.palette.mode === "dark"
                          ? "rgba(0, 0, 0, 0.4)"
                          : "rgba(0, 0, 0, 0.2)"
                      }`,
                    "&:hover": {
                      backgroundColor: "primary.dark",
                      transform: "translateY(-2px)",
                      boxShadow: (theme) =>
                        `0 6px 16px ${
                          theme.palette.mode === "dark"
                            ? "rgba(0, 0, 0, 0.5)"
                            : "rgba(0, 0, 0, 0.3)"
                        }`,
                    },
                    transition: "all 0.3s ease",
                    zIndex: 10,
                  }}
                  aria-label="Scroll to top"
                >
                  <KeyboardArrowUpIcon />
                </IconButton>
              )}

              {/* Floating Scroll Down Button */}
              {showScrollDown && (
                <IconButton
                  onClick={handleScrollDown}
                  sx={{
                    position: "absolute",
                    bottom: 16,
                    right: 16,
                    backgroundColor: "primary.main",
                    color: "primary.contrastText",
                    boxShadow: (theme) =>
                      `0 4px 12px ${
                        theme.palette.mode === "dark"
                          ? "rgba(0, 0, 0, 0.4)"
                          : "rgba(0, 0, 0, 0.2)"
                      }`,
                    "&:hover": {
                      backgroundColor: "primary.dark",
                      transform: "translateY(2px)",
                      boxShadow: (theme) =>
                        `0 6px 16px ${
                          theme.palette.mode === "dark"
                            ? "rgba(0, 0, 0, 0.5)"
                            : "rgba(0, 0, 0, 0.3)"
                        }`,
                    },
                    transition: "all 0.3s ease",
                    zIndex: 10,
                  }}
                  aria-label="Scroll to bottom"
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
          {/* Insert article modal */}
          <Button
            variant="text"
            onClick={handleInsertArticleModalOpen}
            sx={{ textTransform: "none" }}
          >
            Insert Article
          </Button>
          {/* Reassign relationship modal */}
          <Button
            variant="text"
            onClick={handleReassignRelationshipModalOpen}
            sx={{ textTransform: "none" }}
          >
            Reassign Relationship
          </Button>
          {/* translate headline modal */}
          <Button
            variant="text"
            startIcon={<TranslateIcon />}
            onClick={handleHeadlineModalOpen}
            sx={{ textTransform: "none" }}
          >
            Headline Translate
          </Button>
          <FormControl variant="standard" sx={{ minWidth: 120 }}>
            <Select
              value={normalizedMailType}
              onChange={handleMailTypeChange}
              disableUnderline
              sx={{ fontSize: "0.9em", color: "primary.main" }}
            >
              <MenuItem value="internal">Internal</MenuItem>
              <MenuItem value="external">External</MenuItem>
            </Select>
          </FormControl>
          <Button
            autoFocus
            onClick={handleSendMailer}
            color="primary"
            disabled={sendLoading}
          >
            Looks good, send it!
          </Button>
        </DialogActions>
      </BootstrapDialog>

      <HeadlineTranslateModal
        open={headlineModalOpen}
        onClose={handleHeadlineModalClose}
        query={headlineQuery}
        onQueryChange={setHeadlineQuery}
        onClear={handleHeadlineClear}
        onFind={handleFindArticle}
        findLoading={findLoading}
        findError={findError}
        result={headlineResult}
        draft={headlineDraft}
        onDraftChange={setHeadlineDraft}
        updateLoading={updateLoading}
        updateError={updateError}
        updateSuccess={updateSuccess}
        onUpdate={handleHeadlineUpdate}
      />

      <EmailBatchModal
        open={openBatchModal}
        onClose={() => setOpenBatchModal(false)}
      />

      <InsertArticleModal
        open={openInsertArticleModal}
        onClose={handleInsertArticleModalClose}
        clientId={clientDetails?.clientId || ""}
      />

      <ReassignArticleRelationshipModal
        open={openReassignRelationshipModal}
        onClose={handleReassignRelationshipModalClose}
        clientId={clientDetails?.clientId || ""}
      />
    </React.Fragment>
  );
}

EmailViewDialog.propTypes = {
  clientDetails: PropTypes.shape({
    startDate: PropTypes.string,
    endDate: PropTypes.string,
    clientId: PropTypes.string,
    clientName: PropTypes.string,
  }).isRequired,
};
