import { useState, useEffect, useMemo } from "react";
import PropTypes from "prop-types";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Autocomplete,
  TextField,
  Chip,
  Box,
  Typography,
  CircularProgress,
  Stack,
  Paper,
  Tooltip,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import TagIcon from "@mui/icons-material/Tag";
import { useApiQuery } from "../../../hooks/useApiQuery";
import { useApiMutation } from "../../../hooks/useApiMutation";
import {
  getClientTags,
  addTagsToArticles,
  deleteTagsFromClientMaster,
} from "../../../api/qc1/tagging/tagging";
import { snack } from "../../../@core/providers/SnackProvider";
import { getMatches, addSuggestion } from "../../../utils/getSuggestions";

const TagManagementDialog = ({
  open,
  onClose,
  clientId,
  articleType, // "print" or "online"
  selectedArticles, // Array of article objects
  onSuccess,
}) => {
  const [selectedTag, setSelectedTag] = useState(null);
  const [newTagName, setNewTagName] = useState("");

  // Fetch existing tags
  const {
    data: tagsData,
    isLoading: tagsLoading,
    refetch: refetchTags,
    error: tagsError,
  } = useApiQuery({
    key: ["clientTags", clientId],
    apiFn: getClientTags,
    params: clientId,
    enabled: open && !!clientId,
  });

  // Transform tags data to array of strings
  const existingTags = useMemo(() => {
    if (!tagsData) return [];

    // If it's already an array of strings, return as is
    if (Array.isArray(tagsData) && tagsData.length > 0) {
      if (typeof tagsData[0] === "string") {
        return tagsData;
      }
      // If it's an array of objects, extract tag name
      if (typeof tagsData[0] === "object" && tagsData[0] !== null) {
        return tagsData.map(
          (tag) => tag.tag || tag.name || tag.tagName || String(tag)
        );
      }
    }

    // If it's a single string, wrap in array
    if (typeof tagsData === "string") {
      return [tagsData];
    }

    return [];
  }, [tagsData]);

  // Get suggestions based on user input and client ID
  const suggestionKey = `tags_${clientId}`;
  const userSuggestions = useMemo(() => {
    if (!newTagName.trim()) return [];
    return getMatches(suggestionKey, newTagName.trim());
  }, [newTagName, suggestionKey]);

  // Combine existing tags and user suggestions, removing duplicates
  const allTagOptions = useMemo(() => {
    const combined = [...existingTags, ...userSuggestions];
    // Remove duplicates while preserving order (existing tags first, then suggestions)
    const unique = [];
    const seen = new Set();
    combined.forEach((tag) => {
      const tagLabel =
        typeof tag === "string"
          ? tag
          : tag.tag || tag.name || tag.tagName || String(tag);
      const lowerTag = tagLabel.toLowerCase();
      if (!seen.has(lowerTag)) {
        seen.add(lowerTag);
        unique.push(tagLabel);
      }
    });
    return unique;
  }, [existingTags, userSuggestions]);

  // Add tags to articles mutation
  const addTagsMutation = useApiMutation(addTagsToArticles, {
    onSuccess: (data) => {
      snack.success(data?.message || "Tags added successfully");
      refetchTags();

      // Save the tag to suggestions for future use
      const tagToSave = selectedTag || newTagName.trim();
      if (tagToSave) {
        addSuggestion(suggestionKey, tagToSave);
      }

      setSelectedTag(null);
      setNewTagName("");
      onSuccess?.();
    },
    onError: (error) => {
      snack.error(
        error?.response?.data?.message || "Failed to add tags to articles"
      );
    },
  });

  // Delete tag from client master mutation
  const deleteTagMutation = useApiMutation(deleteTagsFromClientMaster, {
    onSuccess: (data) => {
      snack.success(data?.message || "Tag deleted successfully");
      refetchTags();
      // Don't call onSuccess here - keep modal open after deletion
    },
    onError: (error) => {
      snack.error(error?.response?.data?.message || "Failed to delete tag");
    },
  });

  // Extract article IDs based on article type
  const articleIds = useMemo(() => {
    if (!selectedArticles?.length) return [];

    if (articleType === "print") {
      return selectedArticles
        .map(
          (article) => article?.articleId || article?.main_id || article?.mainId
        )
        .filter(Boolean);
    } else {
      // online
      return selectedArticles
        .map((article) => article?.socialFeedId)
        .filter(Boolean);
    }
  }, [selectedArticles, articleType]);

  // Check if tag exists in client master
  const checkIfTagExists = (tagName) => {
    if (!tagName) return false;
    return existingTags.some((tag) => tag === tagName);
  };

  // Handle add tag
  const handleAddTag = () => {
    if (!clientId) {
      snack.error("Client ID is required");
      return;
    }

    if (!articleIds.length) {
      snack.error("Please select at least one article");
      return;
    }

    const tagToAdd = selectedTag || newTagName.trim();
    if (!tagToAdd) {
      snack.error("Please select or enter a tag");
      return;
    }

    // If tag is selected from dropdown, it's an existing tag
    // If tag is typed as new, check if it exists
    const isExistingTag = selectedTag ? true : checkIfTagExists(tagToAdd);

    const payload = {
      clientId,
      articleType,
      tag: tagToAdd,
      createInClientMaster: !isExistingTag,
    };

    if (articleType === "print") {
      payload.articleIds = articleIds;
    } else {
      payload.socialFeedIds = articleIds;
    }

    addTagsMutation.mutate(payload);
  };

  // Handle delete single tag
  const handleDeleteTag = (tagToDelete, event) => {
    event.stopPropagation(); // Prevent selecting the tag when clicking delete

    if (!clientId) {
      snack.error("Client ID is required");
      return;
    }

    if (!tagToDelete) {
      snack.error("Tag is required");
      return;
    }

    deleteTagMutation.mutate({
      clientId,
      tags: [tagToDelete],
    });
  };

  // Reset state when dialog closes
  useEffect(() => {
    if (!open) {
      setSelectedTag(null);
      setNewTagName("");
    }
  }, [open]);

  const isLoading = addTagsMutation.isPending || deleteTagMutation.isPending;
  const canAddTag =
    !!clientId && articleIds.length > 0 && (selectedTag || newTagName.trim());

  // Check if the current tag is new (not in existing tags)
  const isNewTag = useMemo(() => {
    const tagToCheck = selectedTag || newTagName.trim();
    if (!tagToCheck) return false;

    return !existingTags.some((tag) => {
      const existingLabel =
        typeof tag === "string"
          ? tag
          : tag.tag || tag.name || tag.tagName || String(tag);
      return existingLabel.toLowerCase() === tagToCheck.toLowerCase();
    });
  }, [selectedTag, newTagName, existingTags]);

  // Check if tag is from suggestions (recently used)
  const isFromSuggestions = useMemo(() => {
    const tagToCheck = selectedTag || newTagName.trim();
    if (!tagToCheck) return false;

    return userSuggestions.some(
      (suggestion) => suggestion.toLowerCase() === tagToCheck.toLowerCase()
    );
  }, [selectedTag, newTagName, userSuggestions]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: 3,
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          pb: 1,
        }}
      >
        <Box display="flex" alignItems="center" gap={1}>
          <TagIcon color="primary" />
          <Typography variant="h6" component="span">
            Tag Management
          </Typography>
        </Box>
        <IconButton
          onClick={onClose}
          size="small"
          sx={{
            "&:hover": {
              backgroundColor: "action.hover",
            },
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers>
        <Stack spacing={3}>
          {/* Selected Articles Info */}
          <Paper
            elevation={0}
            sx={{
              p: 2,
              backgroundColor: "primary.main",
              color: "primary.contrastText",
              borderRadius: 2,
            }}
          >
            <Typography variant="body2" fontWeight={600}>
              Selected Articles: {articleIds.length}
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.9 }}>
              {articleType === "print" ? "Print Articles" : "Online Articles"}
            </Typography>
          </Paper>

          {/* Tag Selection Section */}
          <Box>
            <Typography variant="subtitle2" fontWeight={600} mb={1.5}>
              Select or Create Tag
            </Typography>
            {tagsError && (
              <Typography variant="caption" color="error" sx={{ mb: 1 }}>
                Error loading tags: {tagsError.message || "Failed to load tags"}
              </Typography>
            )}
            <Stack spacing={2}>
              <Autocomplete
                freeSolo
                options={allTagOptions}
                value={selectedTag}
                getOptionLabel={(option) => {
                  if (typeof option === "string") return option;
                  return (
                    option.tag ||
                    option.name ||
                    option.tagName ||
                    String(option)
                  );
                }}
                filterOptions={(options, params) => {
                  const filtered = options.filter((option) => {
                    const label =
                      typeof option === "string"
                        ? option
                        : option.tag ||
                          option.name ||
                          option.tagName ||
                          String(option);
                    return label
                      .toLowerCase()
                      .includes(params.inputValue.toLowerCase());
                  });

                  // If user typed something new, add it as an option
                  if (
                    params.inputValue !== "" &&
                    !filtered.some((opt) => {
                      const label =
                        typeof opt === "string"
                          ? opt
                          : opt.tag || opt.name || opt.tagName || String(opt);
                      return (
                        label.toLowerCase() === params.inputValue.toLowerCase()
                      );
                    })
                  ) {
                    return filtered;
                  }

                  return filtered;
                }}
                noOptionsText={
                  tagsLoading
                    ? "Loading tags..."
                    : existingTags.length === 0
                    ? "No existing tags. Type to create a new tag"
                    : "No options"
                }
                onChange={(event, newValue) => {
                  setSelectedTag(newValue);
                  setNewTagName(newValue || "");
                }}
                inputValue={newTagName}
                onInputChange={(event, newInputValue) => {
                  setNewTagName(newInputValue);
                  if (!newInputValue) {
                    setSelectedTag(null);
                  }
                }}
                loading={tagsLoading}
                openOnFocus
                autoHighlight
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Select existing tag or create new"
                    placeholder="Type to search existing tags or create new tag"
                    size="small"
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: (
                        <>
                          {tagsLoading ? (
                            <CircularProgress color="inherit" size={20} />
                          ) : null}
                          {params.InputProps.endAdornment}
                        </>
                      ),
                    }}
                  />
                )}
                renderOption={(props, option) => {
                  const tagLabel =
                    typeof option === "string"
                      ? option
                      : option.tag ||
                        option.name ||
                        option.tagName ||
                        String(option);
                  const isExistingTag = existingTags.some((tag) => {
                    const existingLabel =
                      typeof tag === "string"
                        ? tag
                        : tag.tag || tag.name || tag.tagName || String(tag);
                    return existingLabel === tagLabel;
                  });
                  const isRecentSuggestion = userSuggestions.includes(tagLabel);

                  return (
                    <Box
                      component="li"
                      {...props}
                      key={tagLabel}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1,
                        "&:hover": {
                          backgroundColor: "action.hover",
                        },
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          flex: 1,
                        }}
                      >
                        <TagIcon fontSize="small" color="primary" />
                        <Typography>{tagLabel}</Typography>
                        {isRecentSuggestion && !isExistingTag && (
                          <Chip
                            label="Recent"
                            size="small"
                            sx={{
                              height: 18,
                              fontSize: "0.6rem",
                              backgroundColor: "info.light",
                              color: "info.contrastText",
                            }}
                          />
                        )}
                      </Box>
                      {isExistingTag && (
                        <Tooltip title="Delete tag from client master">
                          <IconButton
                            size="small"
                            onClick={(e) => handleDeleteTag(tagLabel, e)}
                            sx={{
                              color: "error.main",
                              "&:hover": {
                                backgroundColor: "error.light",
                                color: "error.contrastText",
                              },
                            }}
                            disabled={isLoading}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </Box>
                  );
                }}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      {...getTagProps({ index })}
                      key={option}
                      label={option}
                      icon={<TagIcon />}
                      color="primary"
                      size="small"
                      sx={{
                        "& .MuiChip-deleteIcon": {
                          color: "primary.contrastText",
                        },
                      }}
                    />
                  ))
                }
              />

              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleAddTag}
                disabled={!canAddTag || isLoading}
                fullWidth
                sx={{
                  py: 1.2,
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 600,
                }}
              >
                {isNewTag && newTagName.trim()
                  ? `Create "${newTagName.trim()}" and Add to Articles`
                  : "Add Tag to Articles"}
              </Button>
            </Stack>
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button
          onClick={onClose}
          variant="outlined"
          disabled={isLoading}
          sx={{
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 600,
          }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};

TagManagementDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  clientId: PropTypes.string.isRequired,
  articleType: PropTypes.oneOf(["print", "online"]).isRequired,
  selectedArticles: PropTypes.arrayOf(PropTypes.object).isRequired,
  onSuccess: PropTypes.func,
};

export default TagManagementDialog;
