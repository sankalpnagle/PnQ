import { useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import {
  Avatar,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useTheme,
  Autocomplete,
  Button,
  CircularProgress,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import LanguageRoundedIcon from "@mui/icons-material/LanguageRounded";
import BusinessCenterRoundedIcon from "@mui/icons-material/BusinessCenterRounded";
import EditIcon from "@mui/icons-material/Edit";
import { format, parseISO, isValid } from "date-fns";

import { snack } from "../../../@core/providers/SnackProvider";
import { useEmailDetailsQuery } from "../../../queries/useEmailDetailsQuery";
import TextEditorModal from "./TextEditorModal";
import onlinePubDisplayNames from "../../../constants/onlinePubDisplayNames.json";
import { Search } from "@mui/icons-material";
import {
  checkExist,
  insertOnlineAdhoc,
} from "../../../api/adhocUploadDump/upload/online";
import { sendBmwTopNews, scrapeArticle } from "../../../api/qc1/bmwTopNews";
import { formatMediaDate } from "../../../utils/formatMediaDate";
import { getQc1OnlineTableDataOrCompanyWiseData } from "../../../api/qc1/online/online";
const DEFAULT_RECIPIENT = "";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const labelByMediaType = {
  print: "Article ID",
  online: "Social Feed ID",
};

const stripHtmlTags = (html) => {
  if (!html) return "";
  const tmp = document.createElement("DIV");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
};

// Helper function to get display name from publication link
const getDisplayName = (publicationLink) => {
  if (!publicationLink) return "";

  const found = onlinePubDisplayNames.find(
    (item) => item["Publication Links"] === publicationLink
  );

  return found ? found["Display name"] : publicationLink;
};

// Helper function to get subdomain name from URL
function getSubdomainName(url) {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    let domain = parsed.hostname;
    // Remove leading "www." if present
    if (domain.startsWith("www.")) {
      domain = domain.slice(4);
    }
    return domain;
  } catch {
    return "";
  }
}

const pickMetadata = (record, mediaType) => {
  if (!record) {
    return {
      headline: "",
      summary: "",
      text: "",
      publication: "",
      date: "",
      identifier: "",
      language: "",
      journalist: "",
    };
  }

  if (mediaType === "online") {
    return {
      headline: record?.feedData?.headlineSnippet || "",
      summary: record?.feedData?.summarySnippet || "",
      text: record?.feedData?.text || "",
      publication: record?.publicationInfo?.name || "",
      date: record?.feedData?.feedDateTime || "",
      identifier: record?.socialFeedId || "",
      language: record?.feedData?.language || "",
      journalist: record?.feedData?.journalist || "",
    };
  }

  return {
    headline: record?.articleData?.headlines || "",
    summary: record?.articleData?.summary || "",
    text: record?.articleData?.text || "",
    publication: record?.publicationInfo?.name || "",
    date: record?.articleInfo?.articleDate || record?.articleData?.articleDate,
    identifier: record?.articleId || record?.main_id || "",
    language: record?.articleInfo?.language || "",
    journalist: record?.articleInfo?.journalist || "",
  };
};

const TopNewsDialog = ({
  open,
  onClose,
  mediaType,
  record,
  clientId: initialClientId,
  idKey,
}) => {
  const theme = useTheme();
  const [clientId, setClientId] = useState(initialClientId || "");
  const [subject, setSubject] = useState("");
  const [onlineLink, setOnlineLink] = useState("");
  const [loading, setLoading] = useState(false);
  const [recipients, setRecipients] = useState({
    to: DEFAULT_RECIPIENT ? [DEFAULT_RECIPIENT] : [],
    cc: [],
    bcc: [],
  });
  const [includeBasketEmails, setIncludeBasketEmails] = useState(false);
  const [basketLoading, setBasketLoading] = useState(false);
  const [basketRecipients, setBasketRecipients] = useState({
    to: [],
    cc: [],
    bcc: [],
  });
  const [displayedRecipients, setDisplayedRecipients] = useState({
    to: DEFAULT_RECIPIENT ? [DEFAULT_RECIPIENT] : [],
    cc: [],
    bcc: [],
  });
  const [errors, setErrors] = useState({
    clientId: "",
    to: "",
    subject: "",
    articleLink: "",
  });
  const [editorModalOpen, setEditorModalOpen] = useState(false);
  const [editedText, setEditedText] = useState("");
  const [textToEdit, setTextToEdit] = useState("");
  const [articleLink, setArticleLink] = useState("");
  const [scraping, setScraping] = useState(false);
  const [scrapedData, setScrapedData] = useState(null);
  const [saveArticle, setSaveArticle] = useState(true);
  const [editedMetadata, setEditedMetadata] = useState({
    headline: null,
    journalist: null,
    date: null,
  });
  const allowLocalEditor =
    mediaType === "online" && Boolean(scrapedData) && !scrapedData.socialFeedId;

  // Use scraped data if available, otherwise use record metadata
  // Apply edited metadata overrides when available
  const metadata = useMemo(() => {
    let baseMetadata;
    if (scrapedData) {
      baseMetadata = {
        headline: scrapedData.headline || "",
        summary: scrapedData.summary || "",
        text: scrapedData.text || "",
        publication: scrapedData.publication || "",
        date: scrapedData.date || "",
        identifier: scrapedData.socialFeedId || "",
        language: scrapedData.language || "",
        journalist: scrapedData.journalist || "",
      };
    } else {
      baseMetadata = pickMetadata(record, mediaType);
    }

    // Apply edited metadata overrides if available
    return {
      ...baseMetadata,
      headline:
        editedMetadata.headline !== null
          ? editedMetadata.headline
          : baseMetadata.headline,
      journalist:
        editedMetadata.journalist !== null
          ? editedMetadata.journalist
          : baseMetadata.journalist,
      date:
        editedMetadata.date !== null ? editedMetadata.date : baseMetadata.date,
    };
  }, [record, mediaType, scrapedData, editedMetadata]);

  // Generate default subject from publication and date
  const getDefaultSubject = useMemo(() => {
    let publication = metadata.publication || "";

    // For online media type, use display name from JSON
    if (mediaType === "online" && publication) {
      publication = getDisplayName(publication);
    }

    let formattedDate = "";

    if (metadata.date) {
      try {
        // Try to parse the date
        const dateObj =
          typeof metadata.date === "string"
            ? parseISO(metadata.date)
            : new Date(metadata.date);

        if (isValid(dateObj)) {
          formattedDate = format(dateObj, "dd MMMM yyyy");
        }
      } catch (error) {
        console.warn("Error formatting date:", error);
      }
    }

    if (publication && formattedDate) {
      return `${publication} - ${formattedDate}`;
    } else if (publication) {
      return publication;
    } else if (formattedDate) {
      return formattedDate;
    }
    return "";
  }, [metadata.publication, metadata.date, mediaType]);

  const defaultSubjectRef = useRef(getDefaultSubject);

  useEffect(() => {
    defaultSubjectRef.current = getDefaultSubject;
  }, [getDefaultSubject]);

  useEffect(() => {
    if (open) {
      setClientId(initialClientId || "BMWCU11");
      setRecipients({
        to: DEFAULT_RECIPIENT ? [DEFAULT_RECIPIENT] : [],
        cc: [],
        bcc: [],
      });
      setIncludeBasketEmails(false);
      setBasketRecipients({ to: [], cc: [], bcc: [] });
      setDisplayedRecipients({
        to: DEFAULT_RECIPIENT ? [DEFAULT_RECIPIENT] : [],
        cc: [],
        bcc: [],
      });
      setErrors({
        clientId: "",
        to: "",
        subject: "",
        articleLink: "",
      });
      setSubject(defaultSubjectRef.current);
      setOnlineLink("");
      setEditedText("");
      setTextToEdit("");
      setArticleLink("");
      setScrapedData(null);
      setSaveArticle(true);
      setEditedMetadata({ headline: null, journalist: null, date: null });
    } else {
      setLoading(false);
      setEditedText("");
      setTextToEdit("");
      setArticleLink("");
      setScrapedData(null);
      setEditedMetadata({ headline: null, journalist: null, date: null });
    }
  }, [open, initialClientId]);

  // Update subject when scraped data changes
  useEffect(() => {
    if (scrapedData && mediaType === "online") {
      let publication = scrapedData.publication || "";
      if (publication) {
        publication = getDisplayName(publication);
      }

      let formattedDate = "";
      if (scrapedData.date) {
        try {
          const dateObj =
            typeof scrapedData.date === "string"
              ? parseISO(scrapedData.date)
              : new Date(scrapedData.date);
          if (isValid(dateObj)) {
            formattedDate = format(dateObj, "dd MMMM yyyy");
          }
        } catch (error) {
          console.warn("Error formatting date:", error);
        }
      }

      if (publication && formattedDate) {
        setSubject(`${publication} - ${formattedDate}`);
      } else if (publication) {
        setSubject(publication);
      } else if (formattedDate) {
        setSubject(formattedDate);
      }
    }
  }, [scrapedData, mediaType]);

  const validateForm = () => {
    const nextErrors = { to: "", subject: "" };

    if (!subject.trim()) {
      nextErrors.subject = "Subject is required.";
    }

    // Check displayedRecipients instead of recipients when basket emails are enabled
    const emailsToValidate = includeBasketEmails
      ? displayedRecipients.to
      : recipients.to;

    if (!emailsToValidate.length) {
      nextErrors.to = "At least one recipient is required.";
    } else if (!emailsToValidate.every((email) => EMAIL_REGEX.test(email))) {
      nextErrors.to = "Please make sure all To emails are valid.";
    }

    if (nextErrors.clientId || nextErrors.to || nextErrors.subject) {
      setErrors(nextErrors);
      return false;
    }
    return true;
  };

  const sanitizeEmails = (values = []) =>
    values
      .map((email) => (typeof email === "string" ? email.trim() : ""))
      .filter(Boolean);

  const applyBasketRecipients = (basket) => {
    const normalizedBasket = {
      to: sanitizeEmails(basket.to),
      cc: sanitizeEmails(basket.cc),
      bcc: sanitizeEmails(basket.bcc),
    };

    setBasketRecipients(normalizedBasket);
  };

  const transformEmailDetails = (items = []) => {
    const result = { to: [], cc: [], bcc: [] };
    const skipped = [];

    items.forEach((item) => {
      const email = typeof item?.email === "string" ? item.email.trim() : "";
      if (!email) {
        skipped.push({ item, reason: "missing email" });
        return;
      }

      const isActive = (item?.isActive || "").toString().trim().toUpperCase();
      if (isActive !== "Y") {
        skipped.push({ item, reason: `inactive: ${item?.isActive}` });
        return;
      }

      const typeRaw = item?.recipientType || "";
      const type = typeRaw ? typeRaw.toString().trim().toLowerCase() : "to";
      if (type === "to" || type === "cc" || type === "bcc") {
        result[type].push(email);
      } else {
        skipped.push({
          item,
          reason: `unsupported type ${item?.recipientType}`,
        });
      }
    });

    return result;
  };

  const {
    data: emailDetailsData = [],
    isFetching: emailDetailsFetching,
    refetch: refetchEmailDetails,
  } = useEmailDetailsQuery(clientId, { enabled: false });

  useEffect(() => {
    if (!includeBasketEmails) return;
    const basket = transformEmailDetails(emailDetailsData);
    applyBasketRecipients(basket);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [emailDetailsData, includeBasketEmails]);

  const handleToggleBasketEmails = async (event) => {
    const checked = event.target.checked;

    if (!checked) {
      setIncludeBasketEmails(false);
      setBasketRecipients({ to: [], cc: [], bcc: [] });
      return;
    }

    if (!clientId) {
      snack.error("Select a client to load basket emails.");
      return;
    }

    try {
      setBasketLoading(true);
      const result = await refetchEmailDetails();
      if (result.error) {
        throw result.error;
      }
      setIncludeBasketEmails(true);
    } catch (error) {
      snack.error(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to load basket emails."
      );
      setIncludeBasketEmails(false);
    } finally {
      setBasketLoading(false);
    }
  };

  const handleRecipientsChangeWithBasket = (key) => (_, values) => {
    const cleaned = sanitizeEmails(values);

    if (includeBasketEmails) {
      const originalBasket = basketRecipients[key] || [];
      const originalBasketLower = new Set(
        originalBasket.map((email) => email.toLowerCase())
      );

      const updatedBasket = cleaned.filter((email) =>
        originalBasketLower.has(email.toLowerCase())
      );

      const manualEntries = cleaned.filter(
        (email) => !originalBasketLower.has(email.toLowerCase())
      );

      setBasketRecipients((prev) => ({
        ...prev,
        [key]: updatedBasket,
      }));
      setRecipients((prev) => ({
        ...prev,
        [key]: manualEntries,
      }));
    } else {
      setRecipients((prev) => ({
        ...prev,
        [key]: cleaned,
      }));
    }

    if (key === "to" && errors.to) {
      setErrors((prev) => ({ ...prev, to: "" }));
    }
  };
  useEffect(() => {
    if (includeBasketEmails) {
      const combine = (basket, manual) => {
        const primary = sanitizeEmails(basket);
        const merged = [...primary];
        const normalized = new Set(primary.map((email) => email.toLowerCase()));

        sanitizeEmails(manual).forEach((email) => {
          const key = email.toLowerCase();
          if (!normalized.has(key)) {
            normalized.add(key);
            merged.push(email);
          }
        });

        return merged;
      };

      setDisplayedRecipients({
        to: combine(basketRecipients.to, recipients.to),
        cc: combine(basketRecipients.cc, recipients.cc),
        bcc: combine(basketRecipients.bcc, recipients.bcc),
      });
    } else {
      setDisplayedRecipients({
        to: sanitizeEmails(recipients.to),
        cc: sanitizeEmails(recipients.cc),
        bcc: sanitizeEmails(recipients.bcc),
      });
    }
  }, [includeBasketEmails, basketRecipients, recipients]);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    console.groupEnd();
  }, [includeBasketEmails, basketRecipients, recipients, displayedRecipients]);

  const identifierLabel = labelByMediaType[mediaType] || "Identifier";

  const formattedDate = metadata.date
    ? format(new Date(metadata.date), "dd MMM yyyy, hh:mm a")
    : "Not available";

  // Handle fetching article from link
  const handleScrapeArticle = async () => {
    if (!articleLink.trim()) {
      snack.error("Please enter an article link");
      return;
    }

    // Basic URL validation
    try {
      new URL(articleLink);
    } catch {
      snack.error("Please enter a valid URL");
      return;
    }

    try {
      setScraping(true);
      // Clear previous error
      setErrors((prev) => ({ ...prev, articleLink: "" }));

      // First check if article already exists
      const checkResponse = await checkExist(articleLink.trim());
      const checkData = checkResponse?.data || {};
      const processStatus = checkData?.processStatus;
      const apiStatus = checkData?.apiStatus;
      const socialFeedId = checkData?.data?.socialFeedId;

      const processMessage =
        processStatus?.message ||
        checkData?.message ||
        apiStatus?.message ||
        "";

      const alreadyUploaded =
        (checkData?.status === true && checkData?.processStatus === true) ||
        Boolean(socialFeedId) ||
        /already uploaded/i.test(processMessage || "");

      if (alreadyUploaded) {
        try {
          const existingOnlineData = await getOnlineDataFromLink(
            articleLink.trim()
          );
          const existingRecords =
            existingOnlineData?.responseData?.data ||
            existingOnlineData?.responseData ||
            existingOnlineData?.data ||
            [];
          const existingRecord = Array.isArray(existingRecords)
            ? existingRecords[0]
            : existingRecords;

          if (existingRecord) {
            const normalizedExisting = {
              headline:
                existingRecord?.feedData?.headlineSnippet ||
                existingRecord?.headline ||
                "",
              summary:
                existingRecord?.feedData?.summarySnippet ||
                existingRecord?.summary ||
                "",
              text:
                existingRecord?.feedData?.text ||
                existingRecord?.articleData?.text ||
                "",
              publication: existingRecord?.publicationInfo?.name || "",
              date:
                existingRecord?.feedData?.feedDateTime ||
                existingRecord?.feedData?.publishedOn ||
                "",
              language: existingRecord?.feedData?.language || "",
              journalist:
                existingRecord?.author?.name ||
                existingRecord?.journalist ||
                "",
              imageUrl:
                existingRecord?.image?.url || existingRecord?.imageUrl || "",
              socialFeedId: existingRecord?.socialFeedId || socialFeedId || "",
            };

            setScrapedData(normalizedExisting);
            setEditedText("");
            setTextToEdit("");
            setErrors((prev) => ({ ...prev, articleLink: "" }));
            snack.success("Loaded existing article from QC1.");
            return;
          }
        } catch (loadExistingError) {
          console.error("Failed to load existing article", loadExistingError);
          snack.error(
            "Article already exists but failed to load details. Please try again."
          );
        }

        const errorMessage = socialFeedId
          ? `This link is already present with Social Feed ID: ${socialFeedId}`
          : processMessage || "Article already uploaded";

        setErrors((prev) => ({ ...prev, articleLink: errorMessage }));
        setScrapedData(null);
        return;
      }

      const response = await scrapeArticle(articleLink.trim());
      const responseData = response?.data || {};
      const legacyData = responseData?.data || {};
      const articlePayload =
        legacyData?.article || responseData?.article || null;

      const isLegacySuccess = responseData?.statusCode === 1;
      const normalizedStatus = (responseData?.status || "")
        .toString()
        .toLowerCase();
      const isInsertedSuccess =
        responseData?.inserted === true || normalizedStatus === "inserted";
      const hasArticlePayload = Boolean(articlePayload);

      if (isLegacySuccess || isInsertedSuccess || hasArticlePayload) {
        const normalized = {
          headline:
            articlePayload?.title ||
            legacyData?.headline ||
            responseData?.headline ||
            "",
          summary:
            articlePayload?.summary ||
            legacyData?.summary ||
            responseData?.summary ||
            "",
          text:
            articlePayload?.text ||
            legacyData?.text ||
            responseData?.text ||
            "",
          publication:
            responseData?.publication ||
            legacyData?.publication ||
            articlePayload?.publication ||
            articlePayload?.source ||
            "",
          date:
            articlePayload?.publishedAt ||
            articlePayload?.date ||
            legacyData?.date ||
            responseData?.date ||
            "",
          language:
            articlePayload?.language ||
            legacyData?.language ||
            responseData?.language ||
            "",
          journalist:
            articlePayload?.author ||
            articlePayload?.journalist ||
            legacyData?.journalist ||
            legacyData?.author ||
            responseData?.journalist ||
            responseData?.author ||
            "",
          imageUrl:
            articlePayload?.imageUrl ||
            legacyData?.imageUrl ||
            responseData?.imageUrl ||
            "",
          socialFeedId:
            isInsertedSuccess || hasArticlePayload
              ? null
              : legacyData?.socialFeedId || responseData?.socialFeedId || null,
        };

        setScrapedData(normalized);
        setEditedText("");
        setTextToEdit("");
        snack.success(responseData?.message || "Article fetched successfully");
      } else {
        snack.error(response.data?.message || "Failed to fetch article");
      }
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to fetch article";
      snack.error(message);
    } finally {
      setScraping(false);
    }
  };

  // get data through link from main api
  const getOnlineDataFromLink = async (link) => {
    const response = await getQc1OnlineTableDataOrCompanyWiseData(
      { articleLink: link, link, includeText: true },
      false
    );
    return response?.data || {};
  };

  // send bmw top news
  const handleSubmit = async () => {
    if (!validateForm()) return;

    // For online, check if we have either identifier or fetched data
    if (mediaType === "online") {
      if (!metadata.identifier && !scrapedData) {
        snack.error("Please select a social feed or fetch an article link");
        return;
      }
    } else {
      if (!metadata.identifier) {
        snack.error("Unable to determine selected record identifier.");
        return;
      }
    }

    // Check if text is required and present
    const finalText = editedText || metadata.text || "";
    const textContent = stripHtmlTags(finalText).trim();
    if (!textContent) {
      snack.error("Text is required. Please add or edit the article text.");
      return;
    }

    const finalRecipients = includeBasketEmails
      ? displayedRecipients
      : {
          to: sanitizeEmails(recipients.to),
          cc: sanitizeEmails(recipients.cc),
          bcc: sanitizeEmails(recipients.bcc),
        };

    const payload = {
      clientId,
      mediaType,
      subject: subject.trim(),
      recipients: finalRecipients,
    };

    payload.text = finalText;
    payload.headline = metadata.headline || "";
    payload.publication =
      mediaType === "online"
        ? getDisplayName(metadata.publication)
        : metadata.publication || "";
    payload.date = metadata.date || "";
    payload.journalist = metadata.journalist || "";

    // For online with fetched data, include additional fields
    if (mediaType === "online" && scrapedData) {
      payload.articleLink = articleLink.trim();
      payload.bypassId = true;
      if (scrapedData.imageUrl) {
        payload.imageUrl = scrapedData.imageUrl;
      }
    } else {
      // Use identifier for existing records
      if (metadata.identifier) {
        payload[idKey] = metadata.identifier;
      }
    }

    // Add onlineLink only for print media type
    if (mediaType === "print" && onlineLink.trim()) {
      payload.onlineLink = onlineLink.trim();
    }

    try {
      setLoading(true);

      // If saveArticle is checked and we have scraped data, save the article first
      // Skip saving if scrapedData has socialFeedId (data came from existing record via getOnlineDataFromLink)
      if (
        saveArticle &&
        mediaType === "online" &&
        scrapedData &&
        articleLink &&
        !scrapedData.socialFeedId
      ) {
        try {
          const articleData = {
            headline: scrapedData.headline || "",
            content: editedText || scrapedData.text || "",
            summary: scrapedData.summary || "",
            link: articleLink.trim(),
            tags: scrapedData.tags || [],
            publication:
              getSubdomainName(articleLink.trim()) ||
              scrapedData.publication ||
              "",
            defaultCompanyId: clientId || "",
            languageCode: scrapedData.language || "",
            date: formatMediaDate(scrapedData.date, "online"),
          };

          const saveResponse = await insertOnlineAdhoc([articleData]);

          if (saveResponse?.processStatus?.statusCode === 1) {
            snack.success(
              saveResponse.processStatus.message || "Article saved successfully"
            );
          } else {
            snack.error(
              saveResponse?.apiStatus?.message || "Failed to save article"
            );
          }
        } catch (saveError) {
          console.error("Error saving article:", saveError);
          snack.error(
            saveError?.response?.data?.message ||
              saveError?.message ||
              "Failed to save article"
          );
        }
      }

      await sendBmwTopNews(payload);
      snack.success("BMW Top News request queued successfully.");
      onClose();
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to trigger BMW Top News.";
      snack.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Dialog
        open={open}
        fullWidth
        maxWidth="xl"
        onClose={(_, reason) => {
          if (reason === "backdropClick") return;
          onClose();
        }}
        PaperProps={{
          elevation: 0,
          sx: {
            borderRadius: 4,
            overflow: "hidden",
            border: `1px solid ${theme.palette.divider}`,
            backgroundImage:
              theme.palette.mode === "dark"
                ? "linear-gradient(135deg, #1e293b 0%, #111827 100%)"
                : "linear-gradient(135deg, #f9fafb 0%, #eef2ff 100%)",
          },
        }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            py: 2,
            px: 3,
          }}
        >
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar
              variant="rounded"
              sx={{
                bgcolor: theme.palette.primary.main,
                color: theme.palette.primary.contrastText,
              }}
            >
              <SendRoundedIcon fontSize="small" />
            </Avatar>
            <Stack spacing={0.5}>
              <Typography variant="h6" fontWeight={700}>
                Share with BMW Top News
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Send a curated update directly from your QC workspace.
              </Typography>
            </Stack>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip
              label={mediaType.toUpperCase()}
              color="primary"
              size="small"
              sx={{ fontWeight: 600, letterSpacing: 0.6 }}
            />
            <IconButton onClick={onClose}>
              <CloseRoundedIcon />
            </IconButton>
          </Stack>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ px: 3, py: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={7}>
              <Card
                elevation={0}
                sx={{
                  height: "100%",
                  borderRadius: 3,
                  border: `1px solid ${theme.palette.divider}`,
                  backgroundColor:
                    theme.palette.mode === "dark"
                      ? "rgba(148, 163, 184, 0.07)"
                      : "rgba(79, 70, 229, 0.04)",
                }}
              >
                <CardContent
                  sx={{ display: "flex", flexDirection: "column", gap: 2 }}
                >
                  <Stack direction="row" spacing={1} alignItems="center">
                    <ArticleOutlinedIcon fontSize="small" color="primary" />
                    <Typography variant="subtitle2" color="text.secondary">
                      {identifierLabel}
                    </Typography>
                  </Stack>
                  <Typography variant="h5" fontWeight={700}>
                    {metadata.headline || "Headline not available"}
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="flex-start">
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        lineHeight: 1.6,
                        display: "-webkit-box",
                        WebkitBoxOrient: "vertical",
                        WebkitLineClamp: 6,
                        overflow: "hidden",
                        flex: 1,
                      }}
                    >
                      {editedText
                        ? stripHtmlTags(editedText)
                        : metadata.text ||
                          "Text not available for this record or text is not selected from search filters."}
                    </Typography>
                    <Tooltip title="Edit text">
                      <IconButton
                        size="small"
                        onClick={() => {
                          const text = editedText || metadata.text || "";
                          setTextToEdit(text);
                          setEditorModalOpen(true);
                        }}
                        sx={{
                          mt: -0.5,
                          "&:hover": {
                            backgroundColor: "action.hover",
                          },
                        }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                  <Divider />
                  <Stack spacing={1.5}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <BusinessCenterRoundedIcon
                        fontSize="small"
                        color="action"
                      />
                      <Typography variant="body2">
                        {metadata.publication || "Publication not available"}
                      </Typography>
                    </Stack>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <CalendarMonthRoundedIcon
                        fontSize="small"
                        color="action"
                      />
                      <Typography variant="body2">{formattedDate}</Typography>
                    </Stack>
                    {metadata.language && (
                      <Stack direction="row" spacing={1} alignItems="center">
                        <LanguageRoundedIcon fontSize="small" color="action" />
                        <Typography variant="body2">
                          {metadata.language}
                        </Typography>
                      </Stack>
                    )}
                    <Chip
                      size="small"
                      variant="outlined"
                      label={`${identifierLabel}: ${
                        metadata.identifier || "N/A"
                      }`}
                      sx={{ alignSelf: "flex-start" }}
                    />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={5}>
              <Stack spacing={2.5}>
                <Stack direction="row" spacing={2}>
                  <TextField
                    size="small"
                    label="Client ID"
                    placeholder="Enter client ID"
                    value={clientId}
                    onChange={(event) => {
                      setClientId(event.target.value);
                      if (errors.clientId) {
                        setErrors((prev) => ({ ...prev, clientId: "" }));
                      }
                    }}
                    sx={{ flex: 1 }}
                  />
                  <TextField
                    size="small"
                    label={identifierLabel}
                    value={
                      metadata.identifier ||
                      (mediaType === "online" && scrapedData
                        ? "Scraped Article"
                        : "")
                    }
                    InputProps={{ readOnly: true }}
                    sx={{ flex: 1 }}
                    disabled={
                      !metadata.identifier &&
                      !(mediaType === "online" && scrapedData)
                    }
                  />
                </Stack>
                {mediaType === "online" &&
                  !(
                    record?.socialFeedId ||
                    record?.articleId ||
                    record?.main_id
                  ) && (
                    <Stack direction="row" alignItems={"center"} spacing={1}>
                      <TextField
                        size="small"
                        label="Article Link"
                        placeholder="Paste article URL to fetch"
                        value={articleLink}
                        onChange={(event) => {
                          setArticleLink(event.target.value);
                          // Clear error when user types
                          if (errors.articleLink) {
                            setErrors((prev) => ({ ...prev, articleLink: "" }));
                          }
                        }}
                        fullWidth
                        disabled={scraping}
                        error={Boolean(errors.articleLink)}
                        helperText={
                          errors.articleLink ||
                          (scrapedData
                            ? "Article fetched successfully"
                            : "Enter article URL and click Fetch")
                        }
                      />
                      <IconButton
                        onClick={handleScrapeArticle}
                        disabled={scraping || !articleLink.trim()}
                        size="small"
                        color="primary"
                      >
                        <Search />
                      </IconButton>
                    </Stack>
                  )}
                <TextField
                  size="small"
                  label="Subject"
                  placeholder="Enter subject"
                  value={subject}
                  onChange={(event) => {
                    setSubject(event.target.value);
                    if (errors.subject) {
                      setErrors((prev) => ({ ...prev, subject: "" }));
                    }
                  }}
                  error={Boolean(errors.subject)}
                  helperText={errors.subject}
                  fullWidth
                  required
                />
                {mediaType === "print" && (
                  <TextField
                    size="small"
                    label="Online Link"
                    placeholder="Enter online link (optional)"
                    value={onlineLink}
                    onChange={(event) => setOnlineLink(event.target.value)}
                    fullWidth
                  />
                )}
                <Divider flexItem />
                <Stack spacing={2}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography
                      variant="subtitle2"
                      color="text.secondary"
                      display="flex"
                      alignItems="center"
                      gap={1}
                    >
                      <EmailOutlinedIcon fontSize="small" />
                      Recipients
                    </Typography>

                    <FormControlLabel
                      label={
                        <Typography variant="subtitle2">
                          {basketLoading || emailDetailsFetching
                            ? "Loading basket emails…"
                            : "Show Basket Emails"}
                        </Typography>
                      }
                      control={
                        <Checkbox
                          size="small"
                          checked={includeBasketEmails}
                          onChange={handleToggleBasketEmails}
                          disabled={basketLoading || emailDetailsFetching}
                        />
                      }
                      componentsProps={{
                        typography: { variant: "subtitle2" },
                      }}
                    />
                  </Stack>
                  <Autocomplete
                    multiple
                    freeSolo
                    options={[]}
                    value={displayedRecipients.to}
                    onChange={handleRecipientsChangeWithBasket("to")}
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => (
                        <Chip
                          variant="filled"
                          color="primary"
                          label={option}
                          {...getTagProps({ index })}
                          key={option}
                        />
                      ))
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        size="small"
                        label="To"
                        placeholder="Type email and press Enter"
                        error={Boolean(errors.to)}
                        helperText={errors.to}
                      />
                    )}
                  />
                  <Autocomplete
                    multiple
                    freeSolo
                    options={[]}
                    value={displayedRecipients.cc}
                    onChange={handleRecipientsChangeWithBasket("cc")}
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => (
                        <Chip
                          variant="outlined"
                          label={option}
                          {...getTagProps({ index })}
                          key={option}
                        />
                      ))
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        size="small"
                        label="Cc"
                        placeholder="Optional email(s)"
                      />
                    )}
                  />
                  <Autocomplete
                    multiple
                    freeSolo
                    options={[]}
                    value={displayedRecipients.bcc}
                    onChange={handleRecipientsChangeWithBasket("bcc")}
                    renderTags={(value, getTagProps) =>
                      value.map((option, index) => (
                        <Chip
                          variant="filled"
                          sx={{
                            backgroundColor: theme.palette.secondary.main,
                            color: theme.palette.secondary.contrastText,
                            border: "1px solid transparent",
                            fontWeight: 600,
                            letterSpacing: 0.2,
                            textTransform: "lowercase",
                            "& .MuiChip-deleteIcon": {
                              color: theme.palette.secondary.contrastText,
                            },
                          }}
                          label={option}
                          {...getTagProps({ index })}
                          key={option}
                        />
                      ))
                    }
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        size="small"
                        label="Bcc"
                        placeholder="Hidden recipients"
                      />
                    )}
                  />
                </Stack>
                <Tooltip
                  title="The selected content will be forwarded to the BMW job server."
                  placement="top-start"
                >
                  <Typography variant="caption" color="text.secondary">
                    Tip: You can paste multiple emails separated by commas or
                    press Enter after each address to create chips.
                  </Typography>
                </Tooltip>
              </Stack>
            </Grid>
          </Grid>
        </DialogContent>
        <Divider />
        <DialogActions sx={{ py: 2.5, px: 3 }}>
          <Stack direction="row" spacing={1.5}>
            {/* show checkbox for to save article - only show if no socialFeedId exists */}
            {mediaType === "online" &&
              scrapedData &&
              !scrapedData.socialFeedId &&
              !metadata.identifier && (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={saveArticle}
                      onChange={(e) => setSaveArticle(e.target.checked)}
                      disabled={loading}
                    />
                  }
                  label="Save Article"
                />
              )}
            <Button
              variant="contained"
              onClick={handleSubmit}
              startIcon={
                loading ? (
                  <CircularProgress color="inherit" size={18} />
                ) : (
                  <SendRoundedIcon />
                )
              }
              disabled={loading}
            >
              {loading ? "Sending…" : "Send Update"}
            </Button>
            <Button variant="outlined" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
          </Stack>
        </DialogActions>
      </Dialog>
      <TextEditorModal
        open={editorModalOpen}
        onClose={() => setEditorModalOpen(false)}
        initialText={textToEdit}
        onSave={(htmlContent) => {
          setEditedText(htmlContent);
          setEditorModalOpen(false);
        }}
        record={record}
        mediaType={mediaType}
        identifier={metadata.identifier}
        allowLocalSave={allowLocalEditor}
        scrapedData={scrapedData}
        articleLink={articleLink}
        metadata={metadata}
        onSaveScrapedData={(updatedData) => {
          if (scrapedData) {
            // Update scrapedData if it exists
            setScrapedData({
              ...scrapedData,
              headline: updatedData.headline,
              journalist: updatedData.journalist,
              date: updatedData.date,
            });
          } else {
            // For existing records, update editedMetadata
            setEditedMetadata({
              headline: updatedData.headline,
              journalist: updatedData.journalist,
              date: updatedData.date,
            });
          }
        }}
      />
    </>
  );
};

TopNewsDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  mediaType: PropTypes.oneOf(["print", "online"]).isRequired,
  record: PropTypes.object,
  clientId: PropTypes.string,
  idKey: PropTypes.string.isRequired,
};

export default TopNewsDialog;
