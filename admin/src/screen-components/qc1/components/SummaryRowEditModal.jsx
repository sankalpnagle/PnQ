import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Link,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import { formatMediaDate } from "../../../utils/formatMediaDate";
import { BACKGROUND_COLORS } from "../../../constants/colors";

const SummaryRowEditModal = ({ open, row, mediaType, onClose, onSave }) => {
  const [formValues, setFormValues] = useState({
    summary: "",
    headline: "",
    journalist: "",
  });

  useEffect(() => {
    if (row) {
      setFormValues({
        summary: row.summary || "",
        headline: row.headline || "",
        journalist: row.journalist || "",
      });
    }
  }, [row, open]);

  const details = useMemo(
    () => [
      { label: "Article ID", value: row?.articleId || "-" },
      {
        label: "Article Date",
        value: row?.articleDate
          ? formatMediaDate(row.articleDate, mediaType)
          : "-",
      },
      { label: "Company ID", value: row?.companyId || "-" },
      { label: "Company Name", value: row?.companyName || "-" },
      { label: "Media Type", value: row?.mediaType || "-" },
      { label: "Link", value: row?.link || "-" },
    ],
    [row, mediaType]
  );

  const handleChange = (field) => (event) => {
    setFormValues((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSave = () => {
    onSave(formValues);
  };

  if (!row) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          overflow: "hidden",
          border: "1px solid",
          borderColor: "divider",
        },
      }}
    >
      <DialogTitle
        sx={{
          px: 3,
          py: 2,
          background: (theme) =>
            `linear-gradient(90deg, ${theme.palette.primary.light}22, transparent)`,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Edit Summary Details
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Update headline, journalist, and summary only.
            </Typography>
          </Box>
          <Chip
            label={row.mediaType === "online" ? "Online" : "Print"}
            size="small"
            color="primary"
            variant="outlined"
            sx={{ ml: "auto" }}
          />
        </Box>
      </DialogTitle>
      <DialogContent dividers sx={{ px: 3, py: 2, backgroundColor: BACKGROUND_COLORS.offWhite }}>
        <Box sx={{ display: "grid", gap: 2 }}>
          <Paper
            elevation={0}
            sx={{
              p: 1.5,
              borderRadius: 2,
              border: "1px solid",
              borderColor: "divider",
              backgroundColor: BACKGROUND_COLORS.white,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                mb: 1,
              }}
            >
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 600, color: "primary.main" }}
              >
                Article Details
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Read-only
              </Typography>
            </Box>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                columnGap: 2,
                rowGap: 1,
              }}
            >
              {details.map((item) => (
                <Box key={item.label}>
                  <Typography variant="caption" color="text.secondary">
                    {item.label}
                  </Typography>
                  <Typography variant="body2" sx={{ wordBreak: "break-word" }}>
                    {item.label === "Link" && row?.link ? (
                      <Link
                        href={
                          row.mediaType === "online"
                            ? row.link
                            : `${window.location.origin}/articleView/download-file/${row.link}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(event) => event.stopPropagation()}
                      >
                        open link
                      </Link>
                    ) : (
                      item.value
                    )}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Paper>

          <Paper
            elevation={0}
            sx={{
              p: 2,
              borderRadius: 2,
              border: "1px solid",
              borderColor: "divider",
              backgroundColor: BACKGROUND_COLORS.white,
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                mb: 1,
              }}
            >
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 600, color: "primary.main" }}
              >
                Editable Fields
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Editable
              </Typography>
            </Box>
            <Box sx={{ display: "grid", gap: 2 }}>
              <TextField
                label="Headline"
                value={formValues.headline}
                onChange={handleChange("headline")}
                size="small"
                fullWidth
                color="primary"
              />
              <TextField
                label="Journalist"
                value={formValues.journalist}
                onChange={handleChange("journalist")}
                size="small"
                fullWidth
                color="primary"
              />
              <TextField
                label="Summary"
                value={formValues.summary}
                onChange={handleChange("summary")}
                size="small"
                fullWidth
                multiline
                minRows={7}
                color="primary"
              />
            </Box>
          </Paper>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, backgroundColor: BACKGROUND_COLORS.white }}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button variant="contained" onClick={handleSave}>
          Save Changes
        </Button>
      </DialogActions>
    </Dialog>
  );
};

SummaryRowEditModal.propTypes = {
  open: PropTypes.bool.isRequired,
  row: PropTypes.shape({
    articleId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    articleDate: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    companyId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    companyName: PropTypes.string,
    summary: PropTypes.string,
    headline: PropTypes.string,
    journalist: PropTypes.string,
    thumbnail: PropTypes.string,
    link: PropTypes.string,
    mediaType: PropTypes.string,
  }),
  mediaType: PropTypes.oneOf(["print", "online"]).isRequired,
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
};

SummaryRowEditModal.defaultProps = {
  row: null,
};

export default SummaryRowEditModal;
