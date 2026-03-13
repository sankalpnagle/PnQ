/* eslint-disable react-hooks/exhaustive-deps */
import PropTypes from "prop-types";
import {
  Box,
  TextField,
  Button,
  CircularProgress,
  Typography,
  Card,
  CardContent,
  Chip,
  Stack,
} from "@mui/material";
import { useEffect, useState } from "react";
import BaseSlideModal from "../../@core/MUI-Core/BaseSlideModal";
import CustomMultiSelect from "../../@core/CustomMultiSelect";
import useDropdowns from "../../hooks/useDropdowns";
import { useApiQuery } from "../../hooks/useApiQuery";
import {
  getGoogleSearchKeywordById,
  addGoogleSearchKeyword,
  updateGoogleSearchKeyword,
} from "../../api/googleSearchKeyword/googleSearchKeyword";
import { snack } from "../../@core/providers/SnackProvider";
import YesOrNo from "../../@core/YesOrNo";
import SearchIcon from "@mui/icons-material/Search";
import BusinessIcon from "@mui/icons-material/Business";
import InfoIcon from "@mui/icons-material/Info";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

const AddEditDialog = ({ open, handleClose, fromWhere, row, setData }) => {
  const [formData, setFormData] = useState({
    keyword: "",
    active: "Yes",
    companyInfo: [],
  });
  const [loading, setLoading] = useState(false);

  const { companyArray } = useDropdowns();

  const isEditMode = fromWhere === "Edit";

  const {
    data: keywordData,
    isLoading: fetchLoading,
    refetch,
    error: fetchError,
  } = useApiQuery({
    key: "googleSearchKeyword",
    apiFn: getGoogleSearchKeywordById,
    params: row?.keywordId,
    enabled: open && isEditMode && !!row?.keywordId,
  });

  // Update form when keyword data is fetched
  useEffect(() => {
    if (keywordData && isEditMode && open) {
      const data = keywordData?.responseData?.data || {};
      const companyIds = (data.companyInfo || []).map((c) => c.id);
      setFormData({
        keyword: data.keywordInfo?.keyword || "",
        active: data.keywordInfo?.active ? "Yes" : "No",
        companyInfo: companyIds,
      });
    }
  }, [keywordData, isEditMode, open]);

  // Show toast for fetch errors
  useEffect(() => {
    if (fetchError) {
      const errorMessage = fetchError?.response?.data?.message || fetchError?.response?.data?.responseData?.message || "Failed to fetch keyword data.";
      snack.error(errorMessage);
    }
  }, [fetchError]);

  // Reset form when opening for Add or when dialog closes
  useEffect(() => {
    if (!open) {
      // Reset form when dialog closes
      setFormData({
        keyword: "",
        active: "Yes",
        companyInfo: [],
      });
    } else if (open && !isEditMode) {
      // Reset form when opening for Add
      setFormData({
        keyword: "",
        active: "Yes",
        companyInfo: [],
      });
    }
  }, [open, isEditMode]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleCompanyChange = (selectedCompanyIds) => {
    // Ensure selectedCompanyIds is always an array
    const safeSelectedIds = Array.isArray(selectedCompanyIds)
      ? selectedCompanyIds
      : [];
    setFormData((prev) => ({
      ...prev,
      companyInfo: safeSelectedIds,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.keyword.trim()) {
      snack.error("Please enter a keyword");
      return;
    }

    if (!companyArray || companyArray.length === 0) {
      snack.error("Company data is still loading. Please wait and try again.");
      return;
    }

    try {
      setLoading(true);

      // Build companyInfo array with id and name
      const companyInfo = formData.companyInfo.map((companyId) => {
        const company = companyArray.find((c) => c.companyId === companyId);
        return {
          id: companyId,
          name: company?.companyName || `Company ${companyId}`, // Fallback name
        };
      });

      const payload = {
        keyword: formData.keyword.trim(),
        ...(isEditMode && { active: formData.active === "Yes" }),
        companyInfo,
      };

      if (isEditMode) {
        const response = await updateGoogleSearchKeyword(
          row.keywordId,
          payload
        );

        const statusCode = response?.processStatus?.statusCode || response?.responseData?.statusCode;

        if (statusCode === 1) {
          const message = response?.processStatus?.result?.success?.[0]?.message || response?.responseData?.message;
          snack.success(message || "Keyword updated successfully");
          refetch();
        } else {
          const message = response?.processStatus?.result?.error?.[0]?.message || response?.responseData?.message;
          snack.error(message || "Failed to update keyword");
        }
      } else {
        const response = await addGoogleSearchKeyword(payload);

        const statusCode = response?.apiStatus.statusCode || response?.responseData?.statusCode;
console.log(response, statusCode)
        if (statusCode === 1) {
          const message = response?.processStatus?.result?.success?.[0]?.message || response?.responseData?.message;
          snack.success(message || "Keyword added successfully");
          handleClose();
        } else if(statusCode === -1) {
          console.log("Changes1", response);
          snack.error(response?.apiStatus.message || "Failed to add keyword due to validation errors");
        }else{
          const message = response?.processStatus?.result?.error?.[0]?.message || response?.responseData?.message;

          snack.error(message || "Failed to add keyword");
        }
      }
    } catch (error) {
      console.log(error)
      snack.error(
        error?.response?.data?.message ||
        `Failed to ${isEditMode ? "update" : "add"} keyword`
      );
    } finally {
      setLoading(false);
    }
  };

  const selectedCompanyIds = Array.isArray(formData.companyInfo)
    ? formData.companyInfo
    : [];

  return (
    <BaseSlideModal
      open={open}
      onClose={handleClose}
      title={`${fromWhere} Google Search Keyword`}
      showCloseIcon
      size="sm"
    >
      {fetchLoading ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            py: 4,
          }}
        >
          <CircularProgress />
        </Box>
      ) : (
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: "flex", flexDirection: "column", gap: 1.5, py: 1 }}
        >
          {/* Information Card */}
          <Card
            sx={{ bgcolor: "primary.light", color: "primary.contrastText" }}
          >
            <CardContent sx={{ py: 1 }}>
              <Stack direction="row" alignItems="center" spacing={1} mb={0.5}>
                <InfoIcon fontSize="small" />
                <Typography variant="subtitle2" fontWeight={600}>
                  Google Search Keyword Setup
                </Typography>
              </Stack>
              <Typography
                variant="body2"
                sx={{ opacity: 0.9, fontSize: "0.875rem" }}
              >
                Create a keyword to track Google search results for specific
                companies. This helps monitor brand mentions and competitor
                analysis.
              </Typography>
            </CardContent>
          </Card>

          {/* Keyword Input */}
          <Card>
            <CardContent sx={{ py: 1 }}>
              <Stack direction="row" alignItems="center" spacing={1} mb={1}>
                <SearchIcon color="primary" />
                <Typography variant="h6" fontWeight={600}>
                  Keyword Details
                </Typography>
              </Stack>
              <TextField
                fullWidth
                label="Search Keyword"
                placeholder="Enter the keyword you want to track (e.g., 'oil company', 'energy sector')"
                value={formData.keyword}
                onChange={(e) => handleChange("keyword", e.target.value)}
                size="small"
                required
                autoFocus
                multiline
                rows={2}
                helperText="Enter a descriptive keyword that will be used for Google search monitoring"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                  },
                }}
              />
            </CardContent>
          </Card>

          {/* Status Selection (Edit Mode Only) */}
          {isEditMode && (
            <Card>
              <CardContent sx={{ py: 1 }}>
                <Stack direction="row" alignItems="center" spacing={1} mb={1}>
                  <CheckCircleIcon color="primary" />
                  <Typography variant="h6" fontWeight={600}>
                    Status
                  </Typography>
                </Stack>
                <YesOrNo
                  mapValue={["Yes", "No"]}
                  placeholder="Active Status"
                  value={formData.active}
                  setValue={(value) => handleChange("active", value)}
                  width="100%"
                />
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ mt: 0.5, display: "block", fontSize: "0.75rem" }}
                >
                  Set to &quot;Yes&quot; to enable monitoring, &quot;No&quot; to
                  disable
                </Typography>
              </CardContent>
            </Card>
          )}

          {/* Company Selection */}
          <Card>
            <CardContent sx={{ py: 1 }}>
              <Stack direction="row" alignItems="center" spacing={1} mb={1}>
                <BusinessIcon color="primary" />
                <Typography variant="h6" fontWeight={600}>
                  Target Companies
                </Typography>
              </Stack>
              <CustomMultiSelect
                dropdownToggleWidth="100%"
                dropdownWidth="100%"
                keyId="companyId"
                keyName="companyName"
                options={companyArray}
                selectedItems={selectedCompanyIds}
                setSelectedItems={handleCompanyChange}
                title="Select Companies to Monitor"
                height={40}
              />
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ mt: 0.5, display: "block", fontSize: "0.75rem" }}
              >
                Choose which companies to include in the search monitoring.
                Leave empty to monitor all companies.
              </Typography>

              {/* Selected Companies Display */}
              {selectedCompanyIds.length > 0 && (
                <Box sx={{ mt: 1 }}>
                  <Typography
                    variant="body2"
                    fontWeight={500}
                    mb={0.5}
                    sx={{ fontSize: "0.875rem" }}
                  >
                    Selected Companies ({selectedCompanyIds.length}):
                  </Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                    {selectedCompanyIds.map((companyId) => {
                      const company = companyArray.find(
                        (c) => c.companyId === companyId
                      );
                      return (
                        <Chip
                          key={companyId}
                          label={company?.companyName || `Company ${companyId}`}
                          size="small"
                          color="primary"
                          variant="outlined"
                          sx={{ fontSize: "0.75rem", height: 24 }}
                        />
                      );
                    })}
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <Card sx={{ bgcolor: "grey.50" }}>
            <CardContent sx={{ py: 1 }}>
              <Box
                sx={{ display: "flex", gap: 1.5, justifyContent: "flex-end" }}
              >
                <Button
                  variant="outlined"
                  onClick={handleClose}
                  disabled={loading}
                  size="medium"
                  sx={{
                    minWidth: 100,
                    borderRadius: 2,
                    textTransform: "none",
                    fontWeight: 600,
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  type="submit"
                  disabled={loading}
                  size="medium"
                  startIcon={loading ? <CircularProgress size={16} /> : null}
                  sx={{
                    minWidth: 100,
                    borderRadius: 2,
                    textTransform: "none",
                    fontWeight: 600,
                    boxShadow: 2,
                    "&:hover": {
                      boxShadow: 4,
                      transform: "translateY(-1px)",
                    },
                    transition: "all 0.2s ease-in-out",
                  }}
                >
                  {isEditMode ? "Update" : "Create"}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Box>
      )}
    </BaseSlideModal>
  );
};

AddEditDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  fromWhere: PropTypes.string.isRequired,
  row: PropTypes.shape({
    keywordId: PropTypes.string,
    keyword: PropTypes.string,
    companyInfo: PropTypes.array,
  }),
  setData: PropTypes.func.isRequired,
};

export default AddEditDialog;
