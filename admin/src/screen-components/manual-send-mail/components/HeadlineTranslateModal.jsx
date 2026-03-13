import PropTypes from "prop-types";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Stack,
  Typography,
  TextField,
  Button,
  Paper,
  Chip,
  Divider,
  InputAdornment,
  useTheme,
  alpha,
} from "@mui/material";
import TranslateIcon from "@mui/icons-material/Translate";
import SearchIcon from "@mui/icons-material/Search";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import BoltIcon from "@mui/icons-material/Bolt";
import { formatMediaDate } from "../../../utils/formatMediaDate";

export default function HeadlineTranslateModal({
  open,
  onClose,
  query,
  onQueryChange,
  onClear,
  onFind,
  findLoading,
  findError,
  result,
  draft,
  onDraftChange,
  updateLoading,
  updateError,
  updateSuccess,
  onUpdate,
}) {
  const theme = useTheme();
  const aiPrompt = (draft || result?.headline || "").trim();
  const aiTranslateUrl = aiPrompt
    ? `https://translate.google.com/?sl=auto&tl=en&text=${encodeURIComponent(
        aiPrompt
      )}`
    : "https://translate.google.com/";

  const handleQueryChange = (field) => (event) => {
    onQueryChange((prev) => ({
      ...prev,
      [field]: event.target.value,
    }));
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 4,
          overflow: "hidden",
          background:
            theme.palette.mode === "dark"
              ? "linear-gradient(180deg, rgba(18,20,24,1) 0%, rgba(12,12,14,1) 100%)"
              : "linear-gradient(180deg, rgba(245,248,255,1) 0%, rgba(255,255,255,1) 100%)",
          boxShadow: "0 30px 80px rgba(15,23,42,0.35)",
        },
      }}
    >
      <DialogTitle
        sx={{
          px: 3,
          py: 2.5,
          borderBottom: `1px solid ${alpha(theme.palette.common.white, 0.08)}`,
          background:
            theme.palette.mode === "dark"
              ? "linear-gradient(120deg, rgba(36,38,44,0.9), rgba(22,24,30,0.8))"
              : "linear-gradient(120deg, rgba(35,122,255,0.12), rgba(255,255,255,0.4))",
        }}
      >
        <Stack direction="row" alignItems="center" spacing={2}>
          <Box
            sx={{
              width: 52,
              height: 52,
              borderRadius: 3,
              display: "grid",
              placeItems: "center",
              bgcolor: "primary.main",
              color: "primary.contrastText",
              boxShadow: "0 16px 30px rgba(25,118,210,0.35)",
            }}
          >
            <TranslateIcon />
          </Box>
          <Box sx={{ flex: 1 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                Headline Translate
              </Typography>
              <Chip
                size="small"
                icon={<AutoAwesomeIcon fontSize="small" />}
                label="Fresh Update"
                color="primary"
                variant="outlined"
              />
            </Stack>
            <Typography variant="body2" color="text.secondary">
              Find the latest record and update its headline with precision.
            </Typography>
          </Box>
          <Chip
            icon={<BoltIcon fontSize="small" />}
            label="Email + QC"
            color="success"
            variant="outlined"
          />
        </Stack>
      </DialogTitle>

      <DialogContent
        sx={{
          px: 3,
          py: 3,
          position: "relative",
          overflowX: "hidden",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            top: -120,
            right: -140,
            width: 260,
            height: 260,
            borderRadius: "50%",
            bgcolor: alpha(theme.palette.primary.main, 0.14),
            filter: "blur(8px)",
            zIndex: 0,
          }}
        />
        <Stack spacing={3} sx={{ position: "relative", zIndex: 1 }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1.3fr 1fr" },
              gap: 2.5,
            }}
          >
            <Paper
              elevation={0}
              sx={{
                p: 2.8,
                borderRadius: 3,
                border: `1px solid ${alpha(theme.palette.primary.main, 0.15)}`,
                background:
                  theme.palette.mode === "dark"
                    ? alpha("#ffffff", 0.04)
                    : alpha("#ffffff", 0.85),
                backdropFilter: "blur(10px)",
              }}
            >
              <Stack spacing={2.2}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Chip label="Find Article" color="primary" variant="filled" />
                  <Typography variant="body2" color="text.secondary">
                    Search by client, article ID, or headline.
                  </Typography>
                </Stack>
                <Stack
                  direction={{ xs: "column", md: "row" }}
                  spacing={2}
                  alignItems="stretch"
                >
                  <TextField
                    label="Client ID"
                    value={query.clientId}
                    onChange={handleQueryChange("clientId")}
                    fullWidth
                  />
                  <TextField
                    label="Article ID"
                    value={query.articleId}
                    onChange={handleQueryChange("articleId")}
                    fullWidth
                    type="number"
                  />
                </Stack>
                <TextField
                  label="Headline (regex, case-insensitive)"
                  value={query.headline}
                  onChange={handleQueryChange("headline")}
                  fullWidth
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />
                {findError && (
                  <Typography variant="body2" color="error">
                    {findError}
                  </Typography>
                )}
                <Stack direction="row" spacing={1} justifyContent="flex-end">
                  <Button onClick={onClear} color="inherit">
                    Reset
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<SearchIcon />}
                    onClick={onFind}
                    disabled={findLoading}
                  >
                    {findLoading ? "Searching..." : "Find Latest"}
                  </Button>
                </Stack>
              </Stack>
            </Paper>

            <Paper
              elevation={0}
              sx={{
                p: 2.8,
                borderRadius: 3,
                border: `1px solid ${
                  result
                    ? alpha(theme.palette.success.main, 0.5)
                    : alpha(theme.palette.divider, 0.7)
                }`,
                background:
                  theme.palette.mode === "dark"
                    ? alpha("#ffffff", 0.03)
                    : alpha("#ffffff", 0.78),
              }}
            >
              <Stack spacing={2}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Chip
                    label={result ? "Latest Record" : "Awaiting Search"}
                    color={result ? "success" : "default"}
                    variant={result ? "filled" : "outlined"}
                  />
                  <Typography variant="body2" color="text.secondary">
                    {result
                      ? "Record loaded and ready for update."
                      : "Find a record to unlock editing."}
                  </Typography>
                </Stack>

                {result ? (
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 1.5,
                      bgcolor: alpha(theme.palette.primary.main, 0.05),
                      p: 1.5,
                      borderRadius: 2,
                    }}
                  >
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Article ID
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {result.articleId}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Media
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {result.articleType || "—"}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Clustered At
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {formatMediaDate(result.clusteringDateTime, "online") ||
                          "—"}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Client
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {result.clientId}
                      </Typography>
                    </Box>
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No record loaded yet.
                  </Typography>
                )}

                <Divider />
                <TextField
                  label="New headline"
                  value={draft}
                  onChange={(event) => onDraftChange(event.target.value)}
                  fullWidth
                  multiline
                  minRows={3}
                  disabled={!result}
                />
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1}
                  alignItems={{ xs: "stretch", sm: "center" }}
                  justifyContent="space-between"
                >
                  <Typography variant="caption" color="text.secondary">
                    Open a free AI translator with your headline prefilled.
                  </Typography>
                  <Button
                    size="small"
                    variant="outlined"
                    component="a"
                    href={aiTranslateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    disabled={!aiPrompt}
                    sx={{
                      alignSelf: { xs: "flex-start", sm: "center" },
                      textTransform: "none",
                      fontWeight: 600,
                      borderRadius: 999,
                      px: 2.5,
                      py: 0.7,
                      borderColor: "transparent",
                      color: "primary.main",
                      background:
                        theme.palette.mode === "dark"
                          ? "linear-gradient(120deg, rgba(33,150,243,0.18), rgba(124,77,255,0.18))"
                          : "linear-gradient(120deg, rgba(33,150,243,0.16), rgba(124,77,255,0.12))",
                      boxShadow: "0 10px 20px rgba(33,150,243,0.25)",
                      backdropFilter: "blur(6px)",
                      "&:hover": {
                        borderColor: "transparent",
                        background:
                          theme.palette.mode === "dark"
                            ? "linear-gradient(120deg, rgba(33,150,243,0.3), rgba(124,77,255,0.25))"
                            : "linear-gradient(120deg, rgba(33,150,243,0.22), rgba(124,77,255,0.18))",
                        transform: "translateY(-1px)",
                        boxShadow: "0 14px 26px rgba(33,150,243,0.35)",
                      },
                      "&:active": {
                        transform: "translateY(0)",
                        boxShadow: "0 8px 16px rgba(33,150,243,0.2)",
                      },
                      "&.Mui-disabled": {
                        color: "text.disabled",
                        background:
                          theme.palette.mode === "dark"
                            ? "rgba(255,255,255,0.06)"
                            : "rgba(0,0,0,0.05)",
                        boxShadow: "none",
                      },
                    }}
                  >
                    Google Translation
                  </Button>
                </Stack>
                {updateError && (
                  <Typography variant="body2" color="error">
                    {updateError}
                  </Typography>
                )}
                {updateSuccess && (
                  <Typography variant="body2" color="success.main">
                    {updateSuccess}
                  </Typography>
                )}
                <Stack direction="row" spacing={1} justifyContent="flex-end">
                  <Button
                    variant="contained"
                    onClick={onUpdate}
                    disabled={!result || updateLoading}
                  >
                    {updateLoading ? "Updating..." : "Update Headline"}
                  </Button>
                </Stack>
              </Stack>
            </Paper>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions
        sx={{
          px: 3,
          py: 2,
          borderTop: `1px solid ${alpha(theme.palette.common.white, 0.05)}`,
        }}
      >
        <Button onClick={onClose} color="inherit">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

HeadlineTranslateModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  query: PropTypes.object.isRequired,
  onQueryChange: PropTypes.func.isRequired,
  onClear: PropTypes.func.isRequired,
  onFind: PropTypes.func.isRequired,
  findLoading: PropTypes.bool.isRequired,
  findError: PropTypes.string,
  result: PropTypes.object,
  draft: PropTypes.string.isRequired,
  onDraftChange: PropTypes.func.isRequired,
  updateLoading: PropTypes.bool.isRequired,
  updateError: PropTypes.string,
  updateSuccess: PropTypes.string,
  onUpdate: PropTypes.func.isRequired,
};
