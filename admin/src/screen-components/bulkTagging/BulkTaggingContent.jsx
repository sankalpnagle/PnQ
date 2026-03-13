import { useState, useMemo, useCallback } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  Typography,
  Paper,
  Chip,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Alert,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import BusinessIcon from "@mui/icons-material/Business";
import WarningIcon from "@mui/icons-material/Warning";
import { snack } from "../../@core/providers/SnackProvider";
import IDInputSection from "./IDInputSection";
import BulkTaggingDataGrid from "./BulkTaggingDataGrid";
import AddCompaniesModal from "../qc1/components/AddCompanyModal";
import { useFetchBulkArticles } from "./hooks/useFetchBulkArticles";

const BulkTaggingContent = ({ mediaType }) => {
  const [inputIds, setInputIds] = useState("");
  const [parsedIds, setParsedIds] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [companyModalOpen, setCompanyModalOpen] = useState(false);
  const [warningDialogOpen, setWarningDialogOpen] = useState(false);

  const { articles, loading, fetchArticles, error } =
    useFetchBulkArticles(mediaType);

  const idCount = useMemo(() => {
    return parsedIds.length;
  }, [parsedIds]);

  const hasSearchedArticles = useMemo(() => {
    return articles.length > 0;
  }, [articles.length]);

  const handleIdInputChange = (value, parsed) => {
    setInputIds(value);
    setParsedIds(parsed);
  };

  const handleSearch = async () => {
    if (parsedIds.length === 0) {
      snack.error("Please enter at least one ID");
      return;
    }

    await fetchArticles(parsedIds);
  };

  const handleCompanyModalOpen = () => {
    if (selectedRows.length === 0) {
      snack.error("Please select at least one article");
      return;
    }
    setCompanyModalOpen(true);
  };

  const handleTagWithoutSearch = useCallback(() => {
    if (parsedIds.length === 0) {
      snack.error("Please enter at least one ID");
      return;
    }
    setWarningDialogOpen(true);
  }, [parsedIds.length]);

  const handleConfirmTagWithoutSearch = useCallback(() => {
    setWarningDialogOpen(false);
    // Create mock selectedRows from parsedIds for tagging
    const mockSelectedRows = parsedIds.map((id) => ({
      [mediaType === "print" ? "articleId" : "socialFeedId"]: id,
    }));
    setSelectedRows(mockSelectedRows);
    setCompanyModalOpen(true);
  }, [parsedIds, mediaType]);

  const handleSelectionChange = (newSelection) => {
    setSelectedRows(newSelection);
  };

  const handleCompanyModalClose = () => {
    setCompanyModalOpen(false);
    setSelectedRows([]);
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 1,
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
      }}
    >
      {/* ID Input Section */}
      <Paper
        elevation={0}
        sx={{
          p: 1,
          borderRadius: 1.5,
          border: 1,
          borderColor: "divider",
          width: "100%",
          maxWidth: "100%",
          boxSizing: "border-box",
        }}
      >
        <IDInputSection
          mediaType={mediaType}
          value={inputIds}
          onChange={handleIdInputChange}
        />

        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{ mt: 1, width: "100%", maxWidth: "100%" }}
          flexWrap="wrap"
        >
          <Chip
            label={`${idCount} ID${idCount !== 1 ? "s" : ""}`}
            color={idCount > 0 ? "primary" : "default"}
            variant={idCount > 0 ? "filled" : "outlined"}
            size="small"
          />

          <Button
            variant="contained"
            startIcon={<SearchIcon />}
            onClick={handleSearch}
            disabled={idCount === 0 || loading}
            size="small"
            sx={{
              textTransform: "none",
              fontWeight: 600,
              px: 2,
              py: 0.5,
            }}
          >
            Search
          </Button>

          {selectedRows.length > 0 && hasSearchedArticles && (
            <Button
              variant="outlined"
              startIcon={<BusinessIcon />}
              onClick={handleCompanyModalOpen}
              size="small"
              sx={{
                textTransform: "none",
                fontWeight: 600,
                px: 1.5,
                py: 0.5,
              }}
            >
              Companies ({selectedRows.length})
            </Button>
          )}

          {idCount > 0 && (
            <Button
              variant="outlined"
              color="warning"
              startIcon={<BusinessIcon />}
              onClick={handleTagWithoutSearch}
              size="small"
              sx={{
                textTransform: "none",
                fontWeight: 600,
                px: 1.5,
                py: 0.5,
              }}
            >
              Tag Companies ({idCount})
            </Button>
          )}
        </Stack>
      </Paper>

      {/* DataGrid Section */}
      {articles.length > 0 && (
        <BulkTaggingDataGrid
          articles={articles}
          mediaType={mediaType}
          loading={loading}
          onSelectionChange={handleSelectionChange}
          selectedRows={selectedRows}
          onRefresh={() => fetchArticles(parsedIds)}
        />
      )}

      {error && (
        <Paper
          elevation={0}
          sx={{
            p: 1,
            bgcolor: "error.light",
            color: "error.contrastText",
            borderRadius: 1.5,
            width: "100%",
            maxWidth: "100%",
            boxSizing: "border-box",
          }}
        >
          <Typography
            variant="body2"
            sx={{ fontSize: "0.875rem", wordBreak: "break-word" }}
          >
            {error}
          </Typography>
        </Paper>
      )}

      {/* Company Management Modal */}
      <AddCompaniesModal
        open={companyModalOpen}
        setOpen={handleCompanyModalClose}
        selectedRows={selectedRows}
        screen={mediaType}
        setSelectionModal={() => setSelectedRows([])}
      />

      {/* Warning Dialog for Tagging Without Search */}
      <Dialog
        open={warningDialogOpen}
        onClose={() => setWarningDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Stack direction="row" spacing={1} alignItems="center">
            <WarningIcon color="warning" />
            <Typography variant="h6" component="span">
              Tag Companies Without Search
            </Typography>
          </Stack>
        </DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            <Typography variant="body2" fontWeight={600}>
              Warning: You are about to tag companies without searching for
              articles first.
            </Typography>
          </Alert>
          <DialogContentText>
            <Typography variant="body2" sx={{ mb: 1 }}>
              This will tag companies directly to the following{" "}
              {mediaType === "print" ? "Article" : "Social Feed"} IDs:
            </Typography>
            <Box
              sx={{
                bgcolor: "grey.100",
                p: 1.5,
                borderRadius: 1,
                maxHeight: 150,
                overflow: "auto",
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  fontFamily: "monospace",
                  fontSize: "0.875rem",
                  wordBreak: "break-word",
                }}
              >
                {parsedIds.join(", ")}
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ mt: 2, color: "text.secondary" }}>
              <strong>Note:</strong> The articles have not been verified. Make
              sure the IDs are correct before proceeding.
            </Typography>
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setWarningDialogOpen(false)}
            variant="outlined"
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmTagWithoutSearch}
            variant="contained"
            color="warning"
            startIcon={<BusinessIcon />}
            sx={{ textTransform: "none" }}
          >
            Proceed to Tag
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

BulkTaggingContent.propTypes = {
  mediaType: PropTypes.oneOf(["print", "online"]).isRequired,
};

export default BulkTaggingContent;
