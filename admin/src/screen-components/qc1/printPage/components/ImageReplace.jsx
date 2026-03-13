import PropTypes from "prop-types";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Button,
  IconButton,
  Chip,
  CircularProgress,
  Paper,
  Divider,
  Fade,
  Zoom,
  Alert,
  Stack,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TextField,
} from "@mui/material";
import {
  Close as CloseIcon,
  CloudUpload as CloudUploadIcon,
  Save as SaveIcon,
  Edit as EditIcon,
  CheckCircle as CheckCircleIcon,
  Image as ImageIcon,
  Article as ArticleIcon,
} from "@mui/icons-material";
import { useState, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import BaseSlideModal from "../../../../@core/MUI-Core/BaseSlideModal";
import axiosInstance from "../../../../../axiosConfig";
import { snack } from "../../../../@core/providers/SnackProvider";
import {
  clearImageKitCache,
  markAsWrongCropped,
  runOCR,
  updateQc1PrintHeader,
} from "../../../../api/qc1/print/print";

const MotionCard = motion(Card);

const languages = [
  "ENGLISH",
  "HINDI",
  "MARATHI",
  "GUJARATI",
  "TAMIL",
  "TELUGU",
  "BENGALI",
  "KANNADA",
  "MALAYALAM",
  "PUNJABI",
  "ORIYA",
  "ASSAMESE",
  "URDU",
  "NEPALI",
];

const ImageReplace = ({ rawData, open, onClose, onSuccess }) => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [newImageFile, setNewImageFile] = useState(null);
  const [newImagePreview, setNewImagePreview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savedImages, setSavedImages] = useState(new Set());
  const [selectedLanguage, setSelectedLanguage] = useState("ENGLISH");
  const [ocrResponse, setOcrResponse] = useState(null);
  const [savingOcrData, setSavingOcrData] = useState(false);
  const [editableHeadline, setEditableHeadline] = useState("");
  const [editableText, setEditableText] = useState("");
  const fileInputRef = useRef(null);

  // Flatten all images with their articleIds
  const allImages = useMemo(() => {
    const images = [];
    rawData?.forEach((article) => {
      if (article.thumbnail) {
        images.push({
          id: `${article.articleId}-${article.imageId || "default"}`,
          articleId: article.articleId,
          imageId: article.imageId || null,
          thumbnail: article.thumbnail,
          headline: article.headline,
        });
      }
    });
    return images;
  }, [rawData]);

  const handleImageSelect = (image) => {
    if (selectedImage?.id === image.id) {
      setSelectedImage(null);
      setNewImageFile(null);
      setNewImagePreview(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } else {
      setSelectedImage(image);
      setNewImageFile(null);
      setNewImagePreview(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        snack.error("Please select a valid image file");
        return;
      }
      setNewImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!selectedImage) {
      snack.error("Please select an image to replace");
      return;
    }
    if (!newImageFile) {
      snack.error("Please select a new image file");
      return;
    }

    try {
      setSaving(true);
      const formData = new FormData();
      formData.append("file", newImageFile);
      formData.append("articleId", selectedImage.articleId);
      if (selectedImage.imageId) {
        formData.append("imagePath", selectedImage.imageId);
      }

      const response = await axiosInstance.post(
        "/replaceArticleImage",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      if (
        response.data?.processStatus?.statusCode === 1 ||
        response.data?.responseData?.statusCode === 1 ||
        response.status === 200
      ) {
        snack.success(
          response.data?.processStatus?.message ||
            response.data?.responseData?.message ||
            "Image replaced successfully",
        );
        setSavedImages((prev) => new Set([...prev, selectedImage.id]));
        setSelectedImage(null);
        setNewImageFile(null);
        setNewImagePreview(null);
        markAsWrongCropped({
          articleIds: String(selectedImage.articleId),
          type: "unmark",
        });
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
        if (onSuccess) {
          onSuccess();
        }
      } else {
        snack.error(
          response.data?.processStatus?.message ||
            response.data?.responseData?.message ||
            "Failed to replace image",
        );
      }
    } catch (error) {
      console.error("Error replacing image:", error);
      snack.error(
        error?.response?.data?.message ||
          error?.response?.data?.processStatus?.message ||
          "Failed to replace image. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRunOCR = async () => {
    if (!selectedImage) {
      snack.error("Please select an image to run OCR");
      return;
    }
    if (!newImageFile) {
      snack.error("Please select a new image file first");
      return;
    }

    try {
      setSaving(true);

      // Create FormData with required fields
      const formData = new FormData();
      formData.append("image", newImageFile);

      if (selectedImage.imageId) {
        // Remove date prefix and first slash (e.g., "20260122/" from "20260122/99BHOPAL-20260122-DAINIK_BHASKAR-0011-075136_05.jpg")
        const cleanedImageId = selectedImage.imageId.includes("/")
          ? selectedImage.imageId.substring(
              selectedImage.imageId.indexOf("/") + 1,
            )
          : selectedImage.imageId;
        formData.append("image_id", cleanedImageId);
      }

      // Language - using selected language
      formData.append("language", selectedLanguage);

      // dry_run set to false as per comment
      formData.append("dry_run", "false");

      const response = await runOCR(formData);

      if (
        response?.status === "success" ||
        response?.statusCode === 200 ||
        response?.statusCode === 1 ||
        response?.success
      ) {
        // Store OCR response for saving to database
        setOcrResponse(response);
        await clearImageKitCache({ imageId: selectedImage.imageId });
        // Populate editable fields with OCR response
        setEditableHeadline(response?.headline || "");
        setEditableText(response?.text || "");
        snack.success(response?.message || "OCR processed successfully");
      } else {
        snack.error(response?.message || "Failed to process OCR");
      }
    } catch (error) {
      snack.error(
        error?.response?.data?.message ||
          error?.message ||
          "Error while running OCR. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSaveOCRData = async () => {
    if (!ocrResponse || !selectedImage) {
      snack.error("No OCR data available to save");
      return;
    }

    if (!editableHeadline || !editableText) {
      snack.error("Headline and text are required");
      return;
    }

    try {
      setSavingOcrData(true);

      const dataToSave = [
        {
          articleId: selectedImage.articleId,
          headlines: editableHeadline,
          text: editableText,
        },
      ];

      const response = await updateQc1PrintHeader(dataToSave);

      if (response?.processStatus?.statusCode === 1) {
        snack.success(
          response?.processStatus?.message || "OCR data saved successfully",
        );
        setOcrResponse(null);
        setEditableHeadline("");
        setEditableText("");
        // Refresh data after saving
        markAsWrongCropped({
          articleIds: String(selectedImage.articleId),
          type: "unmark",
        });
        if (onSuccess) {
          onSuccess();
        }
      } else {
        snack.error(
          response?.processStatus?.message || "Failed to save OCR data",
        );
      }
    } catch (error) {
      console.error("Error saving OCR data:", error);
      snack.error(
        error?.response?.data?.message ||
          error?.response?.data?.processStatus?.message ||
          "Error while saving OCR data. Please try again.",
      );
    } finally {
      setSavingOcrData(false);
    }
  };

  const handleClose = () => {
    setSelectedImage(null);
    setNewImageFile(null);
    setNewImagePreview(null);
    setSavedImages(new Set());
    setOcrResponse(null);
    setEditableHeadline("");
    setEditableText("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onClose();
  };

  return (
    <BaseSlideModal
      open={open}
      onClose={handleClose}
      size="xl"
      height="92vh"
      title="Replace Images"
      showCloseIcon={true}
    >
      <Box
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        {/* Edit Panel - Moved to Top */}
        <AnimatePresence>
          {selectedImage && (
            <Fade in={selectedImage !== null}>
              <Paper
                elevation={4}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  background:
                    "linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(248, 250, 252, 0.98) 100%)",
                  border: "2px solid",
                  borderColor: "primary.main",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    mb: 1.5,
                  }}
                >
                  <Typography variant="h6" fontWeight={600} fontSize="1.1rem">
                    Replace Image
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={() => handleImageSelect(selectedImage)}
                  >
                    <CloseIcon />
                  </IconButton>
                </Box>

                <Divider sx={{ mb: 2 }} />

                <Grid container spacing={2}>
                  {/* Left Side - Images and OCR Fields */}
                  <Grid item xs={12} sm={6}>
                    <Box>
                      {/* Images Row */}
                      <Grid container spacing={1.5} sx={{ mb: 2 }}>
                        {/* Current Image */}
                        <Grid item xs={6}>
                          <Box>
                            <Typography
                              variant="caption"
                              fontWeight={600}
                              mb={0.5}
                              color="text.secondary"
                              display="block"
                              fontSize="0.7rem"
                            >
                              Current Image
                            </Typography>
                            <Paper
                              elevation={1}
                              sx={{
                                p: 0.5,
                                borderRadius: 1,
                                backgroundColor: "grey.50",
                                height: 100,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              {selectedImage.thumbnail ? (
                                <Box
                                  component="img"
                                  src={selectedImage.thumbnail}
                                  alt="Current"
                                  sx={{
                                    maxWidth: "100%",
                                    maxHeight: "100%",
                                    objectFit: "contain",
                                    borderRadius: 0.5,
                                  }}
                                />
                              ) : (
                                <ImageIcon
                                  sx={{ fontSize: 32, color: "text.secondary" }}
                                />
                              )}
                            </Paper>
                          </Box>
                        </Grid>

                        {/* New Image Preview */}
                        <Grid item xs={6}>
                          <Box>
                            <Typography
                              variant="caption"
                              fontWeight={600}
                              mb={0.5}
                              color="text.secondary"
                              display="block"
                              fontSize="0.7rem"
                            >
                              New Image
                            </Typography>
                            <Paper
                              elevation={1}
                              sx={{
                                p: 0.5,
                                borderRadius: 1,
                                backgroundColor: "grey.50",
                                height: 100,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                border: "2px dashed",
                                borderColor: newImagePreview
                                  ? "success.main"
                                  : "divider",
                              }}
                            >
                              {newImagePreview ? (
                                <Box
                                  component="img"
                                  src={newImagePreview}
                                  alt="Preview"
                                  sx={{
                                    maxWidth: "100%",
                                    maxHeight: "100%",
                                    objectFit: "contain",
                                    borderRadius: 0.5,
                                  }}
                                />
                              ) : (
                                <Box
                                  sx={{
                                    textAlign: "center",
                                    color: "text.secondary",
                                  }}
                                >
                                  <CloudUploadIcon sx={{ fontSize: 24 }} />
                                  <Typography
                                    variant="caption"
                                    display="block"
                                    mt={0.25}
                                    fontSize="0.65rem"
                                  >
                                    No image
                                  </Typography>
                                </Box>
                              )}
                            </Paper>
                          </Box>
                        </Grid>
                      </Grid>

                      {/* OCR Results - Headline and Text */}
                      {ocrResponse && (
                        <Box>
                          <Typography
                            variant="subtitle2"
                            fontWeight={600}
                            mb={1}
                            color="primary.main"
                            fontSize="0.9rem"
                          >
                            OCR Results (Editable)
                          </Typography>

                          <TextField
                            fullWidth
                            label="Headline"
                            multiline
                            rows={2}
                            value={editableHeadline}
                            onChange={(e) =>
                              setEditableHeadline(e.target.value)
                            }
                            size="small"
                            sx={{ mb: 1.5 }}
                            variant="outlined"
                          />

                          <TextField
                            fullWidth
                            label="Text"
                            multiline
                            rows={6}
                            value={editableText}
                            onChange={(e) => setEditableText(e.target.value)}
                            size="small"
                            variant="outlined"
                          />
                        </Box>
                      )}
                    </Box>
                  </Grid>

                  {/* Right Side - Upload Controls */}
                  <Grid item xs={12} sm={6}>
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 1.5,
                        height: "100%",
                        justifyContent: "flex-start",
                      }}
                    >
                      <Typography
                        variant="caption"
                        fontWeight={600}
                        color="text.secondary"
                      >
                        Upload New Image
                      </Typography>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        style={{ display: "none" }}
                      />

                      <Button
                        variant="outlined"
                        component="label"
                        startIcon={<CloudUploadIcon />}
                        fullWidth
                        size="small"
                        sx={{
                          py: 1,
                          borderWidth: 2,
                          borderStyle: "dashed",
                          "&:hover": {
                            borderWidth: 2,
                            borderStyle: "dashed",
                          },
                        }}
                      >
                        Choose File
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          hidden
                        />
                      </Button>

                      {newImageFile && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{
                            textAlign: "center",
                            fontStyle: "italic",
                            fontSize: "0.7rem",
                          }}
                        >
                          {newImageFile.name}
                        </Typography>
                      )}
                      {/* save image */}
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={
                          saving ? (
                            <CircularProgress size={16} color="inherit" />
                          ) : (
                            <SaveIcon />
                          )
                        }
                        onClick={handleRunOCR}
                        disabled={!newImageFile || savingOcrData}
                        fullWidth
                        sx={{
                          py: 1,
                          fontWeight: 600,
                          textTransform: "none",
                        }}
                      >
                        {saving ? "Running OCR..." : "Run OCR"}
                      </Button>
                      <Divider sx={{ my: 1 }} />
                      <Stack
                        spacing={1.5}
                        direction="row"
                        justifyContent="space-between"
                      >
                        {/* language dropdown */}
                        <FormControl fullWidth size="small">
                          <InputLabel id="language-select-label">
                            Language
                          </InputLabel>
                          <Select
                            labelId="language-select-label"
                            id="language-select"
                            value={selectedLanguage}
                            onChange={(e) =>
                              setSelectedLanguage(e.target.value)
                            }
                            label="Language"
                          >
                            {languages.map((lang) => (
                              <MenuItem key={lang} value={lang}>
                                {lang}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                        {/* ocr process */}
                        <Button
                          fullWidth
                          disabled={true}
                          variant="contained"
                          size="small"
                          sx={{
                            py: 1,
                            fontWeight: 600,
                            textTransform: "none",
                            whiteSpace: "nowrap",
                          }}
                          startIcon={<SaveIcon />}
                          color="success"
                          onClick={handleSave}
                        >
                          Save
                        </Button>
                        {/* save data to db */}
                        <Button
                          variant="contained"
                          size="small"
                          disabled={!ocrResponse || savingOcrData}
                          onClick={handleSaveOCRData}
                          fullWidth
                          sx={{
                            py: 1,
                            fontWeight: 600,
                            textTransform: "none",
                            whiteSpace: "nowrap",
                            backgroundColor: ocrResponse
                              ? "info.main"
                              : "grey.400",
                            "&:hover": {
                              backgroundColor: ocrResponse
                                ? "info.dark"
                                : "grey.400",
                            },
                          }}
                          startIcon={
                            savingOcrData ? (
                              <CircularProgress size={16} color="inherit" />
                            ) : (
                              <SaveIcon />
                            )
                          }
                        >
                          {savingOcrData ? "Saving..." : "Save OCR Data"}
                        </Button>
                      </Stack>

                      {/* Article Info - Compact */}
                      <Box
                        sx={{
                          mt: 1.5,
                          p: 1,
                          backgroundColor: "primary.lighter",
                          borderRadius: 1,
                        }}
                      >
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          display="block"
                          mb={0.25}
                        >
                          Article: {selectedImage.articleId}
                        </Typography>
                        {selectedImage.imageId && (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                          >
                            Image: {selectedImage.imageId}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </Grid>
                </Grid>
              </Paper>
            </Fade>
          )}
        </AnimatePresence>

        {/* Header Info - Compact */}
        {!selectedImage && (
          <Alert
            severity="info"
            sx={{
              borderRadius: 1.5,
              py: 1,
              "& .MuiAlert-icon": {
                alignItems: "center",
              },
            }}
          >
            <Typography variant="body2" fontSize="0.85rem">
              Select an image to replace. You can edit one image at a time.
            </Typography>
          </Alert>
        )}

        {/* Images Grid */}
        <Box
          sx={{
            flex: 1,
            overflowY: "auto",
            minHeight: 0,
            pr: 1,
            "&::-webkit-scrollbar": {
              width: "6px",
            },
            "&::-webkit-scrollbar-track": {
              background: "rgba(0, 0, 0, 0.05)",
              borderRadius: "4px",
            },
            "&::-webkit-scrollbar-thumb": {
              background: "rgba(0, 0, 0, 0.2)",
              borderRadius: "4px",
              "&:hover": {
                background: "rgba(0, 0, 0, 0.3)",
              },
            },
          }}
        >
          {allImages.length === 0 ? (
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                minHeight: "300px",
                gap: 1.5,
              }}
            >
              <ImageIcon sx={{ fontSize: 48, color: "text.secondary" }} />
              <Typography variant="body1" color="text.secondary">
                No images found in selected articles
              </Typography>
            </Box>
          ) : (
            <Grid container spacing={2}>
              <AnimatePresence>
                {allImages.map((image, index) => {
                  const isSelected = selectedImage?.id === image.id;
                  const isSaved = savedImages.has(image.id);

                  return (
                    <Grid item xs={12} sm={4} md={3} lg={2} key={image.id}>
                      <MotionCard
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        transition={{ delay: index * 0.05 }}
                        sx={{
                          height: "100%",
                          cursor: "pointer",
                          position: "relative",
                          overflow: "visible",
                          border: isSelected
                            ? "3px solid"
                            : isSaved
                              ? "2px solid"
                              : "2px solid",
                          borderColor: isSelected
                            ? "primary.main"
                            : isSaved
                              ? "success.main"
                              : "divider",
                          boxShadow: isSelected
                            ? "0 8px 24px rgba(25, 118, 210, 0.3)"
                            : isSaved
                              ? "0 4px 12px rgba(46, 125, 50, 0.2)"
                              : "0 2px 8px rgba(0, 0, 0, 0.1)",
                          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
                          "&:hover": {
                            transform: "translateY(-4px)",
                            boxShadow: "0 12px 32px rgba(0, 0, 0, 0.15)",
                            borderColor: "primary.main",
                          },
                          backgroundColor: isSelected
                            ? "primary.lighter"
                            : isSaved
                              ? "success.lighter"
                              : "background.paper",
                        }}
                        onClick={() => handleImageSelect(image)}
                      >
                        {/* Status Badge */}
                        {isSaved && (
                          <Zoom in={isSaved}>
                            <Chip
                              icon={<CheckCircleIcon />}
                              label="Saved"
                              color="success"
                              size="small"
                              sx={{
                                position: "absolute",
                                top: 6,
                                right: 6,
                                zIndex: 2,
                                fontWeight: 600,
                                fontSize: "0.7rem",
                                height: 22,
                              }}
                            />
                          </Zoom>
                        )}

                        {isSelected && (
                          <Zoom in={isSelected}>
                            <Chip
                              icon={<EditIcon />}
                              label="Editing"
                              color="primary"
                              size="small"
                              sx={{
                                position: "absolute",
                                top: 6,
                                left: 6,
                                zIndex: 2,
                                fontWeight: 600,
                                fontSize: "0.7rem",
                                height: 22,
                              }}
                            />
                          </Zoom>
                        )}

                        <CardMedia
                          sx={{
                            height: 160,
                            position: "relative",
                            backgroundColor: "grey.100",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            overflow: "hidden",
                          }}
                        >
                          {image.thumbnail ? (
                            <Box
                              component="img"
                              src={image.thumbnail}
                              alt={`Article ${image.articleId}`}
                              sx={{
                                width: "100%",
                                height: "100%",
                                objectFit: "contain",
                              }}
                            />
                          ) : (
                            <ImageIcon
                              sx={{ fontSize: 48, color: "text.secondary" }}
                            />
                          )}
                        </CardMedia>

                        <CardContent
                          sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 0.75,
                              mb: 0.75,
                            }}
                          >
                            <ArticleIcon
                              fontSize="small"
                              color="primary"
                              sx={{ opacity: 0.7, fontSize: "1rem" }}
                            />
                            <Typography
                              variant="caption"
                              sx={{
                                fontFamily: "monospace",
                                fontWeight: 600,
                                color: "primary.main",
                                fontSize: "0.75rem",
                              }}
                            >
                              {image.articleId}
                            </Typography>
                          </Box>

                          {image.imageId && (
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 0.75,
                                mb: 0.75,
                              }}
                            >
                              <ImageIcon
                                fontSize="small"
                                color="secondary"
                                sx={{ opacity: 0.7, fontSize: "0.875rem" }}
                              />
                              <Typography
                                variant="caption"
                                sx={{
                                  fontFamily: "monospace",
                                  fontSize: "0.65rem",
                                  color: "text.secondary",
                                  wordBreak: "break-all",
                                }}
                              >
                                {image.imageId}
                              </Typography>
                            </Box>
                          )}
                        </CardContent>
                      </MotionCard>
                    </Grid>
                  );
                })}
              </AnimatePresence>
            </Grid>
          )}
        </Box>
      </Box>
    </BaseSlideModal>
  );
};

ImageReplace.propTypes = {
  rawData: PropTypes.arrayOf(
    PropTypes.shape({
      articleId: PropTypes.string.isRequired,
      imageId: PropTypes.string,
      thumbnail: PropTypes.string,
      headline: PropTypes.string,
    }),
  ).isRequired,
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func,
};

export default ImageReplace;
