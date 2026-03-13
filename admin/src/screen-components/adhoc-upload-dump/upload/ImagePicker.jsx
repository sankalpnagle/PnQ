import PropTypes from "prop-types";
import { useState, useRef } from "react";
import {
  Alert,
  Box,
  IconButton,
  Typography,
  Paper,
  Stack,
} from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import CloseIcon from "@mui/icons-material/Close";
import ImageIcon from "@mui/icons-material/Image";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import { alpha } from "@mui/system";
import ImageCarousel from "./ImageCarousel";

const MIN_DPI = 150;
const MAX_DPI = 300;
const MAX_FILE_BYTES = 10 * 1024 * 1024;

const readAsArrayBuffer = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });

const getDpiFromJpeg = (buffer) => {
  const view = new DataView(buffer);
  if (view.byteLength < 4) return null;
  // SOI
  if (view.getUint16(0, false) !== 0xffd8) return null;

  let offset = 2;
  const length = view.byteLength;

  const readAscii = (start, len) => {
    let out = "";
    for (let i = 0; i < len; i += 1) {
      out += String.fromCharCode(view.getUint8(start + i));
    }
    return out;
  };

  const getUint16 = (pos, little) => view.getUint16(pos, little);
  const getUint32 = (pos, little) => view.getUint32(pos, little);

  const readRational = (pos, little) => {
    const num = getUint32(pos, little);
    const den = getUint32(pos + 4, little);
    if (!den) return null;
    return num / den;
  };

  const getDpiFromExif = (exifStart) => {
    // exifStart points to 'E' in "Exif\0\0"
    const tiffStart = exifStart + 6;
    if (tiffStart + 8 > length) return null;

    const endian = readAscii(tiffStart, 2);
    const little = endian === "II";
    if (!little && endian !== "MM") return null;

    const magic = getUint16(tiffStart + 2, little);
    if (magic !== 0x002a) return null;

    const ifd0Rel = getUint32(tiffStart + 4, little);
    const ifd0 = tiffStart + ifd0Rel;
    if (ifd0 + 2 > length) return null;

    const entryCount = getUint16(ifd0, little);
    let xResolution = null;
    let resolutionUnit = null;

    for (let i = 0; i < entryCount; i += 1) {
      const entry = ifd0 + 2 + i * 12;
      if (entry + 12 > length) break;

      const tag = getUint16(entry, little);
      const type = getUint16(entry + 2, little);
      const count = getUint32(entry + 4, little);
      const valueOrOffset = getUint32(entry + 8, little);

      // XResolution (rational)
      if (tag === 0x011a && type === 5 && count === 1) {
        const pos = tiffStart + valueOrOffset;
        if (pos + 8 <= length) xResolution = readRational(pos, little);
      }

      // ResolutionUnit (short) 2=inches, 3=cm
      if (tag === 0x0128 && type === 3 && count === 1) {
        // For SHORT with count=1, value is stored in the first 2 bytes of valueOrOffset
        resolutionUnit = little
          ? valueOrOffset & 0xffff
          : (valueOrOffset >>> 16) & 0xffff;
      }
    }

    if (!xResolution) return null;
    if (resolutionUnit === 2) return xResolution; // inches
    if (resolutionUnit === 3) return xResolution * 2.54; // cm -> dpi
    return null;
  };

  while (offset + 4 <= length) {
    // Find 0xFF marker prefix
    if (view.getUint8(offset) !== 0xff) {
      offset += 1;
      continue;
    }

    // Skip fill bytes 0xFF
    while (offset < length && view.getUint8(offset) === 0xff) offset += 1;
    if (offset >= length) break;

    const marker = view.getUint8(offset);
    offset += 1;

    // Standalone markers
    if (marker === 0xd9 || marker === 0xda) break; // EOI / SOS

    if (offset + 2 > length) break;
    const segmentLength = view.getUint16(offset, false);
    const segmentStart = offset + 2;
    if (segmentLength < 2) break;
    const segmentEnd = offset + segmentLength;
    if (segmentEnd > length) break;

    // APP0 (JFIF)
    if (marker === 0xe0 && segmentStart + 14 <= segmentEnd) {
      const id = readAscii(segmentStart, 5); // "JFIF\0"
      if (id === "JFIF\u0000") {
        const units = view.getUint8(segmentStart + 7);
        const xDensity = view.getUint16(segmentStart + 8, false);
        if (units === 1) return xDensity; // dpi
        if (units === 2) return xDensity * 2.54; // dpcm -> dpi
      }
    }

    // APP1 (Exif)
    if (marker === 0xe1 && segmentStart + 6 <= segmentEnd) {
      const exifId = readAscii(segmentStart, 6); // "Exif\0\0"
      if (exifId === "Exif\u0000\u0000") {
        const dpi = getDpiFromExif(segmentStart);
        if (dpi) return dpi;
      }
    }

    offset = segmentEnd;
  }

  return null;
};

const getImageDpi = async (file) => {
  const buffer = await readAsArrayBuffer(file);
  const type = (file.type || "").toLowerCase();

  if (type.includes("jpeg") || type.includes("jpg"))
    return getDpiFromJpeg(buffer);

  // Fallback: try by signature
  const view = new DataView(buffer);
  if (view.byteLength >= 2 && view.getUint16(0, false) === 0xffd8)
    return getDpiFromJpeg(buffer);

  return null;
};

export default function ImageUploadPreview({ images, setImages }) {
  const [inputKey, setInputKey] = useState(Date.now());
  const fileInputRef = useRef(null);
  const [excludedImages, setExcludedImages] = useState([]);

  const resetFileInput = () => {
    setInputKey(Date.now());
  };

  const handleFiles = async (files, customName) => {
    resetFileInput();
    const timestamp = Date.now();

    // Filter out PNG files
    const incoming = Array.from(files).filter(
      (file) => !file.type.toLowerCase().includes("png"),
    );

    const evaluated = await Promise.all(
      incoming.map(async (file, index) => {
        const finalName = (customName?.trim() || file.name).toLowerCase();
        const preview = URL.createObjectURL(file);
        let dpi = null;
        const isTooLarge = file.size > MAX_FILE_BYTES;

        try {
          dpi = await getImageDpi(file);
        } catch (e) {
          // ignore DPI read failures; treat as unknown
          dpi = null;
        }

        const isLowDpi = typeof dpi === "number" && dpi < MIN_DPI;
        const isHighDpi = typeof dpi === "number" && dpi > MAX_DPI;
        const isDpiUnknown = dpi === null || dpi === undefined;
        const isOutOfRange =
          isTooLarge || isLowDpi || isHighDpi || isDpiUnknown;

        return {
          id: `${timestamp}-${index}`,
          file,
          preview,
          name: finalName,
          dpi,
          isTooLarge,
          isLowDpi,
          isHighDpi,
          isDpiUnknown,
          isOutOfRange,
        };
      }),
    );

    const accepted = evaluated.filter((x) => !x.isOutOfRange);
    const rejected = evaluated.filter((x) => x.isOutOfRange);

    // Only store acceptable images for upload/save
    if (accepted.length) setImages((prev) => [...prev, ...accepted]);

    // Keep excluded ones for UI feedback
    if (rejected.length) setExcludedImages((prev) => [...prev, ...rejected]);

    resetFileInput();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  };

  const handleRemove = (index) => {
    setImages((prev) => {
      URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, i) => i !== index);
    });

    if (images.length === 1) {
      // if this was the last image
      resetFileInput();
    }
  };

  const handleRemoveExcluded = (id) => {
    setExcludedImages((prev) => {
      const item = prev.find((x) => x.id === id);
      if (item?.preview) URL.revokeObjectURL(item.preview);
      return prev.filter((x) => x.id !== id);
    });
  };

  return (
    <Box sx={{ width: "100%" }}>
      <Paper
        elevation={0}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => fileInputRef.current && fileInputRef.current.click()}
        sx={(theme) => ({
          border: `2px dashed ${alpha(theme.palette.primary.main, 0.3)}`,
          borderRadius: 3,
          py: 1.5,
          textAlign: "center",
          cursor: "pointer",
          bgcolor: alpha(theme.palette.primary.main, 0.02),
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          position: "relative",
          overflow: "hidden",
          "&::before": {
            content: '""',
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `linear-gradient(135deg, ${alpha(
              theme.palette.primary.main,
              0.05,
            )} 0%, ${alpha(
              theme.palette.secondary?.main || theme.palette.primary.main,
              0.05,
            )} 100%)`,
            opacity: 0,
            transition: "opacity 0.3s ease",
          },
          "&:hover": {
            borderColor: theme.palette.primary.main,
            bgcolor: alpha(theme.palette.primary.main, 0.05),
            transform: "translateY(-2px)",
            boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.15)}`,
            "&::before": {
              opacity: 1,
            },
            "& .upload-icon": {
              transform: "scale(1.1) translateY(-4px)",
              color: theme.palette.primary.main,
            },
          },
        })}
      >
        <input
          key={inputKey}
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg"
          multiple
          hidden
          onChange={(e) => handleFiles(e.target.files)}
        />

        <Stack
          spacing={1}
          alignItems="center"
          sx={{ position: "relative", zIndex: 1 }}
        >
          <Box
            sx={{
              position: "relative",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Box
              sx={(theme) => ({
                position: "absolute",
                width: 60,
                height: 60,
                borderRadius: "50%",
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                animation: "pulse 2s ease-in-out infinite",
                "@keyframes pulse": {
                  "0%, 100%": {
                    transform: "scale(1)",
                    opacity: 0.5,
                  },
                  "50%": {
                    transform: "scale(1.1)",
                    opacity: 0.3,
                  },
                },
              })}
            />
            <CloudUploadIcon
              className="upload-icon"
              sx={{
                fontSize: 40,
                color: "primary.main",
                transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            />
          </Box>
          <Box>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                mb: 0.25,
                color: "text.primary",
                letterSpacing: "-0.02em",
                fontSize: "1rem",
              }}
            >
              Drag & drop your images here
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mb: 0.5, fontSize: "0.75rem" }}
            >
              or click to browse from your device
            </Typography>
            <Box
              sx={(theme) => ({
                display: "inline-flex",
                alignItems: "center",
                gap: 0.5,
                mt: 0.5,
                px: 1.5,
                py: 0.5,
                borderRadius: 2,
                bgcolor: alpha(theme.palette.primary.main, 0.08),
                border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
              })}
            >
              <ImageIcon sx={{ fontSize: 16, color: "primary.main" }} />
              <Typography
                variant="caption"
                sx={{
                  color: "primary.main",
                  fontWeight: 500,
                  fontSize: "0.7rem",
                }}
              >
                JPEG/JPG only
              </Typography>
            </Box>
          </Box>
        </Stack>
      </Paper>
      <Stack direction="row" gap={3} alignItems="flex-start">
        <Box flex={3} sx={{ minWidth: 0 }}>
          <ImageCarousel
            images={images}
            handleRemove={handleRemove}
            type="upload"
          />
        </Box>
        <Box flex={2} sx={{ minWidth: 0 }}>
          {excludedImages.length > 0 && (
            <Paper
              elevation={0}
              sx={(theme) => ({
                mt: 1,
                p: 0.5,
                bgcolor: alpha(theme.palette.warning.main, 0.08),
                border: `1px solid ${alpha(theme.palette.warning.main, 0.2)}`,
                borderRadius: 2,
              })}
            >
              <Alert
                severity="warning"
                sx={{
                  mb: 1,
                  borderRadius: 2,
                  py: 0.5,
                  "& .MuiAlert-icon": {
                    fontSize: 20,
                  },
                  "& .MuiAlert-message": {
                    py: 0,
                  },
                }}
              >
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 500, fontSize: "0.85rem" }}
                >
                  {excludedImages.length} image(s) excluded
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ display: "block", mt: 0.25, fontSize: "0.7rem" }}
                >
                  Excluded for DPI or file size issues:
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ display: "block", mt: 0.25, fontSize: "0.7rem" }}
                >
                  DPI must be within {MIN_DPI} - {MAX_DPI} and file size must be
                  10 MB or less
                </Typography>
              </Alert>

              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >
                {excludedImages.map((img) => (
                  <Paper
                    key={img.id}
                    elevation={2}
                    sx={{
                      position: "relative",
                      width: 100,
                      height: 100,
                      borderRadius: 2,
                      overflow: "hidden",
                      border: `2px solid`,
                      borderColor: "warning.main",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        transform: "scale(1.05)",
                        boxShadow: 4,
                      },
                    }}
                    title={`${img.name}${
                      typeof img.dpi === "number"
                        ? ` • ${Math.round(img.dpi)} DPI${
                            img.isLowDpi
                              ? " • too low"
                              : img.isHighDpi
                                ? " • too high"
                                : ""
                          }`
                        : img.isDpiUnknown
                          ? " • DPI cannot be determined"
                          : ""
                    }`}
                  >
                    <Box
                      component="img"
                      src={img.preview}
                      alt={img.name}
                      sx={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />

                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveExcluded(img.id);
                      }}
                      sx={(theme) => ({
                        position: "absolute",
                        top: 4,
                        right: 4,
                        bgcolor: alpha(theme.palette.error.main, 0.9),
                        color: "common.white",
                        width: 24,
                        height: 24,
                        "&:hover": {
                          bgcolor: theme.palette.error.main,
                          transform: "scale(1.1)",
                        },
                        transition: "all 0.2s ease",
                      })}
                      aria-label={`Remove excluded image ${img.name}`}
                    >
                      <CloseIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                    <Box
                      sx={{
                        position: "absolute",
                        left: 6,
                        bottom: 6,
                        display: "flex",
                        gap: 0.5,
                        flexWrap: "wrap",
                      }}
                    >
                      {img.isTooLarge && (
                        <Typography
                          variant="caption"
                          sx={{
                            px: 0.5,
                            py: 0.25,
                            borderRadius: 1,
                            bgcolor: "error.main",
                            color: "common.white",
                            fontSize: "0.6rem",
                            lineHeight: 1,
                          }}
                        >
                          over 10 MB
                        </Typography>
                      )}
                      {(img.isLowDpi || img.isHighDpi || img.isDpiUnknown) && (
                        <Typography
                          variant="caption"
                          sx={{
                            px: 0.5,
                            py: 0.25,
                            borderRadius: 1,
                            bgcolor: "warning.main",
                            color: "common.white",
                            fontSize: "0.6rem",
                            lineHeight: 1,
                          }}
                        >
                          {img.isLowDpi
                            ? "DPI too low"
                            : img.isHighDpi
                              ? "DPI too high"
                              : "DPI unknown"}
                        </Typography>
                      )}
                    </Box>
                  </Paper>
                ))}
              </Box>
            </Paper>
          )}
        </Box>
      </Stack>
    </Box>
  );
}

ImageUploadPreview.propTypes = {
  images: PropTypes.array,
  setImages: PropTypes.func,
  showWarning: PropTypes.bool,
  requestData: PropTypes.object,
};
