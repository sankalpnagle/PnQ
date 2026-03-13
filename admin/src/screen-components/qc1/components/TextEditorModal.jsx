import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import PropTypes from "prop-types";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Stack,
  Divider,
  Box,
  Typography,
  CircularProgress,
  Paper,
  TextField,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import axiosInstance from "../../../../axiosConfig";
import { url_mongo } from "../../../constants/baseUrl";
import { snack } from "../../../@core/providers/SnackProvider";

const TextEditorModal = ({
  open,
  onClose,
  initialText,
  onSave,
  record,
  mediaType,
  identifier,
  allowLocalSave = false,
  scrapedData = null,
  onSaveScrapedData = null,
  articleLink = null,
  metadata = null,
}) => {
  const editorRef = useRef(null);
  const originalContentRef = useRef("");
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [headline, setHeadline] = useState("");
  const [journalist, setJournalist] = useState("");
  const [date, setDate] = useState("");
  const [originalHeadline, setOriginalHeadline] = useState("");
  const [originalJournalist, setOriginalJournalist] = useState("");
  const [originalDate, setOriginalDate] = useState("");

  // Convert plain text with \n\n to HTML paragraphs for editor display
  const convertTextToHtml = (text) => {
    if (!text) return "<p></p>";

    // If already HTML, extract text from paragraphs
    if (/<[a-z][\s\S]*>/i.test(text)) {
      const tmp = document.createElement("DIV");
      tmp.innerHTML = text;
      text = tmp.textContent || tmp.innerText || "";
    }

    // Split by double newlines (paragraphs) and wrap in <p> tags
    const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim());

    if (paragraphs.length === 0) {
      return "<p></p>";
    }

    return paragraphs.map((p) => `<p>${p.trim()}</p>`).join("");
  };

  // Set editor content when modal opens
  const setEditorContent = useCallback(() => {
    if (editorRef.current) {
      const textToSet = initialText || "";
      const formattedText = convertTextToHtml(textToSet);

      editorRef.current.innerHTML = formattedText;
      originalContentRef.current = formattedText;
      setHasChanges(false);
      // Focus the editor
      setTimeout(() => {
        if (editorRef.current) {
          editorRef.current.focus();
        }
      }, 50);
    }

    // Set headline, journalist, and date from scraped data or metadata
    if (scrapedData) {
      const scrapedHeadline = scrapedData.headline || "";
      const scrapedJournalist = scrapedData.journalist || "";
      const scrapedDate = scrapedData.date || "";
      setHeadline(scrapedHeadline);
      setJournalist(scrapedJournalist);
      setDate(scrapedDate);
      setOriginalHeadline(scrapedHeadline);
      setOriginalJournalist(scrapedJournalist);
      setOriginalDate(scrapedDate);
    } else if (metadata) {
      const metaHeadline = metadata.headline || "";
      const metaJournalist = metadata.journalist || "";
      const metaDate = metadata.date || "";
      setHeadline(metaHeadline);
      setJournalist(metaJournalist);
      setDate(metaDate);
      setOriginalHeadline(metaHeadline);
      setOriginalJournalist(metaJournalist);
      setOriginalDate(metaDate);
    } else {
      setHeadline("");
      setJournalist("");
      setDate("");
      setOriginalHeadline("");
      setOriginalJournalist("");
      setOriginalDate("");
    }
  }, [initialText, scrapedData, metadata]);

  useEffect(() => {
    if (open) {
      // Use setTimeout to ensure DOM is ready after dialog animation
      const timer = setTimeout(() => {
        setEditorContent();
      }, 300);
      return () => clearTimeout(timer);
    } else {
      // Reset content when modal closes
      setHasChanges(false);
      originalContentRef.current = "";
      if (editorRef.current) {
        editorRef.current.innerHTML = "";
      }
    }
  }, [open, setEditorContent]);

  // Handle Enter key to create new paragraphs
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      document.execCommand("insertParagraph", false, null);
      editorRef.current?.focus();
    }
  };

  const handleContentChange = () => {
    if (editorRef.current) {
      const newContent = editorRef.current.innerHTML;
      const textChanged = newContent !== originalContentRef.current;
      const headlineChanged = headline !== originalHeadline;
      const journalistChanged = journalist !== originalJournalist;
      const dateChanged = date !== originalDate;
      setHasChanges(
        textChanged || headlineChanged || journalistChanged || dateChanged
      );
    }
  };

  const handleHeadlineChange = (event) => {
    setHeadline(event.target.value);
    if (editorRef.current) {
      const newContent = editorRef.current.innerHTML;
      const textChanged = newContent !== originalContentRef.current;
      const headlineChanged = event.target.value !== originalHeadline;
      const journalistChanged = journalist !== originalJournalist;
      const dateChanged = date !== originalDate;
      setHasChanges(
        textChanged || headlineChanged || journalistChanged || dateChanged
      );
    }
  };

  const handleJournalistChange = (event) => {
    setJournalist(event.target.value);
    if (editorRef.current) {
      const newContent = editorRef.current.innerHTML;
      const textChanged = newContent !== originalContentRef.current;
      const headlineChanged = headline !== originalHeadline;
      const journalistChanged = event.target.value !== originalJournalist;
      const dateChanged = date !== originalDate;
      setHasChanges(
        textChanged || headlineChanged || journalistChanged || dateChanged
      );
    }
  };

  const handleDateChange = (event) => {
    setDate(event.target.value);
    if (editorRef.current) {
      const newContent = editorRef.current.innerHTML;
      const textChanged = newContent !== originalContentRef.current;
      const headlineChanged = headline !== originalHeadline;
      const journalistChanged = journalist !== originalJournalist;
      const dateChanged = event.target.value !== originalDate;
      setHasChanges(
        textChanged || headlineChanged || journalistChanged || dateChanged
      );
    }
  };

  // Convert HTML paragraphs to plain text with \n\n
  const convertHtmlToText = (html) => {
    if (!html) return "";

    // Create a temporary div to extract text
    const tmp = document.createElement("DIV");
    tmp.innerHTML = html;

    // Get all paragraph elements
    const paragraphs = tmp.querySelectorAll("p");

    if (paragraphs.length === 0) {
      return tmp.textContent || tmp.innerText || "";
    }

    // Extract text from each paragraph and join with double newlines
    return Array.from(paragraphs)
      .map((p) => (p.textContent || p.innerText || "").trim())
      .filter((p) => p) // Remove empty paragraphs
      .join("\n\n");
  };

  const handleSave = async () => {
    if (!hasChanges) {
      snack.info("No changes to save");
      return;
    }

    const htmlContent = editorRef.current?.innerHTML || "";

    // Convert HTML paragraphs to plain text with \n\n for paragraphs
    const plainText = convertHtmlToText(htmlContent);

    const isLocalMode = allowLocalSave;
    const textChanged =
      plainText !== convertHtmlToText(originalContentRef.current);
    const metadataChanged =
      headline !== originalHeadline ||
      journalist !== originalJournalist ||
      date !== originalDate;

    // If we have scraped data and onSaveScrapedData callback, save metadata changes
    if (scrapedData && onSaveScrapedData && metadataChanged) {
      onSaveScrapedData({
        headline: headline,
        journalist: journalist,
        date: date,
      });
      setOriginalHeadline(headline);
      setOriginalJournalist(journalist);
      setOriginalDate(date);
    }

    // If we only have metadata changes (no text changes) and no identifier, just save and close
    if (!identifier && !isLocalMode && !textChanged && metadataChanged) {
      snack.success("Changes saved for this session");
      setHasChanges(false);
      onClose();
      return;
    }

    // If we have text changes but no identifier and not local mode, show error
    if (!identifier && !isLocalMode && textChanged) {
      snack.error("Unable to determine article identifier");
      return;
    }

    try {
      setSaving(true);

      if (isLocalMode) {
        onSave(plainText);
        originalContentRef.current = htmlContent;
        // Also save metadata changes if any
        if (scrapedData && onSaveScrapedData && metadataChanged) {
          onSaveScrapedData({
            headline: headline,
            journalist: journalist,
            date: date,
          });
          setOriginalHeadline(headline);
          setOriginalJournalist(journalist);
          setOriginalDate(date);
        }
        snack.success("Text updated for this session");
        setHasChanges(false);
        onClose();
        return;
      }

      let requestData;
      let endpoint;

      if (mediaType === "print") {
        requestData = {
          data: [
            {
              articleId: identifier,
              text: plainText,
              headlines: headline || undefined,
              journalist: journalist || undefined,
              articleDate: date || undefined,
            },
          ],
          qcType: "QC1",
        };
        endpoint = "/updateArticleHeader";
      } else {
        requestData = {
          data: [
            {
              socialFeedId: identifier,
              text: plainText,
              headlineSnippet: headline || undefined,
              journalist: journalist || undefined,
              feedDateTime: date || undefined,
            },
          ],
          qcType: "QC1",
        };
        endpoint = "/updateSocialFeedHeader";
      }

      const response = await axiosInstance.post(endpoint, requestData);

      if (response.data.processStatus.statusCode === 1) {
        const updateStatus =
          mediaType === "print"
            ? response.data.processStatus.log.success[0]?.updateStatus
            : response.data.processStatus.log.result.success[0]?.updateStatus;

        snack.success(updateStatus || "Text updated successfully");
        originalContentRef.current = htmlContent;
        onSave(plainText); // Pass plain text back to parent
        setHasChanges(false);
        onClose();
      } else {
        snack.error("Failed to update text");
      }
    } catch (error) {
      console.error("Error saving text:", error);
      snack.error(
        error?.response?.data?.message || "Failed to save text changes"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (hasChanges) {
      if (
        window.confirm(
          "You have unsaved changes. Are you sure you want to close?"
        )
      ) {
        setEditorContent();
        onClose();
      }
    } else {
      // Reset headline, journalist, and date to original values
      setHeadline(originalHeadline);
      setJournalist(originalJournalist);
      setDate(originalDate);
      onClose();
    }
  };

  // No toolbar buttons needed - only paragraphing is supported
  // Users can press Enter to create new paragraphs

  // Get article view props
  const articleViewProps = useMemo(() => {
    if (mediaType === "print") {
      return {
        defaultLink: record?.defaultLink || record?.link,
      };
    } else {
      // Use articleLink from scraped data if available, otherwise use record
      const linkToUse =
        articleLink || scrapedData?.articleLink || record?.feedInfo?.link;
      return {
        iframeURI: linkToUse,
        row: record,
      };
    }
  }, [mediaType, record, articleLink, scrapedData]);

  return (
    <Dialog
      open={open}
      onClose={handleCancel}
      maxWidth={false}
      fullWidth
      PaperProps={{
        sx: {
          width: "100vw",
          height: "100vh",
          maxWidth: "100vw",
          maxHeight: "100vh",
          margin: 0,
          borderRadius: 0,
          display: "flex",
          flexDirection: "column",
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          pb: 1,
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        <Typography variant="h6" fontWeight={600}>
          {scrapedData ? "Edit Article" : "Edit Text"}{" "}
          {hasChanges && (
            <Typography component="span" color="warning.main">
              (Unsaved changes)
            </Typography>
          )}
        </Typography>
        <IconButton onClick={handleCancel} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent
        sx={{
          flex: 1,
          display: "flex",
          p: 0,
          overflow: "hidden",
        }}
      >
        <Stack direction="row" sx={{ width: "100%", height: "100%", flex: 1 }}>
          {/* Left Side - Text Editor */}
          <Box
            sx={{
              width: "50%",
              display: "flex",
              flexDirection: "column",
              borderRight: 1,
              borderColor: "divider",
            }}
          >
            <Box
              sx={{
                borderBottom: 1,
                borderColor: "divider",
                p: 1.5,
                backgroundColor: "grey.50",
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Press <strong>Enter</strong> to create a new paragraph
              </Typography>
            </Box>
            <Box
              sx={{
                borderBottom: 1,
                borderColor: "divider",
                p: 2,
                backgroundColor: "background.paper",
              }}
            >
              <Stack spacing={2}>
                <TextField
                  label="Headline"
                  value={headline}
                  onChange={handleHeadlineChange}
                  fullWidth
                  size="small"
                  variant="outlined"
                />
                <TextField
                  label="Journalist"
                  value={journalist}
                  onChange={handleJournalistChange}
                  fullWidth
                  size="small"
                  variant="outlined"
                />
                <TextField
                  label="Date"
                  value={date}
                  onChange={handleDateChange}
                  fullWidth
                  size="small"
                  variant="outlined"
                  type="text"
                />
              </Stack>
            </Box>
            <Box
              sx={{
                flex: 1,
                p: 2,
                overflow: "auto",
                "& .editor-content": {
                  minHeight: "100%",
                  outline: "none",
                  padding: 2,
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 1,
                  backgroundColor: "background.paper",
                  fontSize: "0.95rem",
                  lineHeight: 1.6,
                  "&:focus": {
                    borderColor: "primary.main",
                    borderWidth: 2,
                  },
                  "& p": {
                    margin: "0.5em 0",
                    minHeight: "1.2em", // Ensure empty paragraphs are visible
                  },
                },
              }}
            >
              <div
                ref={editorRef}
                className="editor-content"
                contentEditable
                suppressContentEditableWarning
                onInput={handleContentChange}
                onKeyDown={handleKeyDown}
                style={{
                  whiteSpace: "pre-wrap",
                  wordWrap: "break-word",
                }}
              />
            </Box>
          </Box>

          {/* Right Side - Article View */}
          <Box
            sx={{
              width: "50%",
              display: "flex",
              flexDirection: "column",
              overflow: "auto",
            }}
          >
            <Box sx={{ flex: 1, overflow: "hidden", p: 1, height: "100%" }}>
              {mediaType === "print" ? (
                <Paper
                  sx={{ width: "100%", height: "100%", p: 1 }}
                  variant="outlined"
                >
                  <iframe
                    src={`${url_mongo}/${articleViewProps.defaultLink}`}
                    frameBorder="0"
                    style={{
                      width: "100%",
                      height: "100%",
                      borderRadius: "2px",
                    }}
                    title="PDF Viewer"
                  />
                </Paper>
              ) : (
                <Paper
                  sx={{ width: "100%", height: "100%", p: 1 }}
                  variant="outlined"
                >
                  <iframe
                    src={
                      articleViewProps.iframeURI ||
                      articleViewProps.row?.feedInfo?.link
                    }
                    frameBorder="0"
                    style={{
                      width: "100%",
                      height: "100%",
                      borderRadius: "2px",
                    }}
                    title="Article Viewer"
                  />
                </Paper>
              )}
            </Box>
          </Box>
        </Stack>
      </DialogContent>

      <Divider />
      <DialogActions sx={{ borderTop: 1, borderColor: "divider" }}>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" onClick={handleCancel} disabled={saving}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saving || !hasChanges}
            startIcon={saving ? <CircularProgress size={16} /> : null}
          >
            {saving ? "Saving..." : "Save"}
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};

TextEditorModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  initialText: PropTypes.string,
  onSave: PropTypes.func.isRequired,
  record: PropTypes.object,
  mediaType: PropTypes.oneOf(["print", "online"]).isRequired,
  identifier: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  allowLocalSave: PropTypes.bool,
  scrapedData: PropTypes.object,
  onSaveScrapedData: PropTypes.func,
  articleLink: PropTypes.string,
  metadata: PropTypes.object,
};

export default TextEditorModal;
