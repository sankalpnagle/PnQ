import { useMemo, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  Popover,
  Typography,
} from "@mui/material";
import Tooltip from "@mui/material/Tooltip";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import PublishedWithChangesIcon from "@mui/icons-material/PublishedWithChanges";
import PreviewIcon from "@mui/icons-material/Preview";
import ClearIcon from "@mui/icons-material/Clear";
import InfoIcon from "@mui/icons-material/Info";
import IconButton from "@mui/material/IconButton";
import PropTypes from "prop-types";
import toast from "react-hot-toast";
import {
  generateSuggestions,
  validateQuery,
  transformToElasticFormat,
} from "./utils";
import QueryTable from "./QueryTable";
import SuggestionsDropdown from "./SuggestionsDropdown";
import QueryComponent from "./QueryRules";
import PreviewModal from "./PreviewModal";
import ColoredQueryInput from "./ColoredQueryInput";
import axiosInstance from "../../../axiosConfig";
import { addNewBoolean } from "../../api/keywordBoolean/keywordBoolean";
import { uploadBoolean } from "../../api/keywordBoolean/elasticBoolean";
import { snack } from "../../@core/providers/SnackProvider";

const QueryBox = ({
  type,
  row,
  language,
  filteredIncludeData,
  filteredExcludeData,
  fetchData,
  selectedFullClient,
  fromWhere,
}) => {
  const [query, setQuery] = useState("");
  const [isValid, setIsValid] = useState(true);
  const [error, setError] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [acceptLoading, setAcceptLoading] = useState(null);
  const [queryId, setQueryId] = useState("");

  const isAddMode = useMemo(() => {
    return fromWhere === "Add";
  }, [fromWhere]);

  const handleQueryChange = (event) => {
    let localQuery = event.target.value;
    setQuery(localQuery);
    validateQuery(localQuery, setIsValid, setError);
    generateSuggestions(
      localQuery,
      event.target.selectionStart,
      setSuggestions
    );
  };

  const applySuggestion = (suggestion) => {
    const words = query.split(/\s+/);
    words.pop();
    const newQuery = [...words, suggestion].join(" ");
    setQuery(newQuery);
    setShowSuggestions(false);
    validateQuery(newQuery, setIsValid, setError);
  };

  const [anchorEl, setAnchorEl] = useState(null);
  const [openPreviewModal, setOpenPreviewModal] = useState(false);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleClosePreviewModal = () => setOpenPreviewModal((prev) => !prev);

  const open = Boolean(anchorEl);
  const id = open ? "query-popover" : undefined;

  // * validate and add
  const handleValidateAndAdd = async () => {
    if (!isValid || !query) {
      snack.error("Please put valid query.");
      return;
    }

    try {
      setAcceptLoading(true);
      const requestData = {
        companyId: isAddMode ? selectedFullClient?.companyId : row?.companyName,
        companyName: isAddMode
          ? selectedFullClient?.companyName
          : row?.companyName,
        translate: "N",
      };
      const includeQuery = {};
      const excludeQuery = {};
      if (type === "Include Query") {
        includeQuery.query = query;
        includeQuery.langId = language;
      }
      if (Object.keys(includeQuery).length)
        requestData.includeQuery = [includeQuery];
      if (type === "Exclude Query") {
        requestData.includeQuery = filteredIncludeData.map((item) => ({
          query: item.query,
          langId: item.langId,
        }));
        excludeQuery.query = query;
        excludeQuery.langId = language;
      }
      if (Object.keys(excludeQuery).length)
        requestData.excludeQuery = [excludeQuery];
      const response = await addNewBoolean(requestData);

      if (response.processStatus.statusCode === 1) {
        snack.success(response.processStatus.message);

        // Send to Elastic after successful MongoDB save
        try {
          const elasticData = transformToElasticFormat(response);
          await uploadBoolean(elasticData);
          console.log("Successfully sent to Elastic:", elasticData);
        } catch (elasticError) {
          console.error("Failed to send to Elastic:", elasticError);
          snack.error("Saved to MongoDB but failed to sync with Elastic");
        }

        setQuery("");
        fetchData();
      } else {
        snack.error(response.processStatus.message);
      }
    } catch (error) {
      snack.error("Something went wrong.");
    } finally {
      setAcceptLoading(false);
    }
  };

  // * validate and update
  const handleValidateAndUpdate = async () => {
    if (!isValid || !query) {
      toast.error("Please put valid query.");
      return;
    }
    if (!queryId) {
      toast.error("Please select a query to update.");
      return;
    }
    try {
      setAcceptLoading(true);
      const requestData = {
        companyId: isAddMode ? selectedFullClient?.companyId : row?.companyId,
        companyName: isAddMode
          ? selectedFullClient?.companyName
          : row?.companyName,
        booleanQuery: query,
        booleanId: queryId,
        type: "includeQuery",
      };

      const response = await axiosInstance.post("/changeBoolean", requestData);
      if (response.data.processStatus.statusCode === 1) {
        toast.success(response.data.processStatus.message);
        // Send to Elastic after successful MongoDB save
        try {
          const doc = response.data;
          const elasticData = transformToElasticFormat(doc);
          await uploadBoolean(elasticData);
        } catch (elasticError) {
          snack.error("Saved to MongoDB but failed to sync with Elastic");
        }

        setQueryId("");
        setQuery("");
        fetchData();
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setAcceptLoading(false);
    }
  };

  const handleClear = () => {
    setQuery("");
    setQueryId("");
  };

  return (
    <Box
      sx={{
        border: (theme) => `1px solid ${theme.palette.divider}`,
        mt: 1,
        p: 0.5,
        position: "relative",
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          textAlign: "start",
          my: 0.5,
        }}
      >
        {
          <Typography variant="h2" fontSize={"1em"}>
            {type}
          </Typography>
        }
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            size="small"
            variant="contained"
            onClick={
              !isAddMode ? handleValidateAndUpdate : handleValidateAndAdd
            }
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
            disabled={acceptLoading === "N"}
            startIcon={
              !isAddMode ? (
                <PublishedWithChangesIcon fontSize="small" />
              ) : (
                <CheckCircleOutlineIcon fontSize="small" />
              )
            }
          >
            {acceptLoading && <CircularProgress size={"1em"} />}
            {!isAddMode ? "update" : "Add"}
          </Button>
          <Button
            size="small"
            variant="outlined"
            onClick={() => {
              setOpenPreviewModal((prev) => !prev);
            }}
            disabled={!query || !isValid}
            startIcon={<PreviewIcon fontSize="small" />}
          >
            Preview
          </Button>
          <Button
            size="small"
            variant="outlined"
            onClick={handleClear}
            startIcon={<ClearIcon fontSize="small" />}
          >
            Clear
          </Button>
        </Box>
      </Box>

      <ColoredQueryInput
        value={query}
        onChange={handleQueryChange}
        onFocus={() => setShowSuggestions(true)}
        onBlur={() => setShowSuggestions(false)}
        rows={8}
        placeholder="Enter company boolean string (e.g., publication.name:'TheHindu' AND 'TimesNow' AND ('Breaking News' OR 'Prime Debate' OR 'Entertainment Show'))"
        error={!isValid}
        helperText={error}
        endAdornment={
          <Tooltip title={"Click for query info"} arrow>
            <IconButton size="small" onClick={handleClick}>
              <InfoIcon />
            </IconButton>
          </Tooltip>
        }
      />
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
      >
        <QueryComponent handleClose={handleClose} />
      </Popover>
      <Box sx={{ position: "absolute", zIndex: 999, width: "100%" }}>
        {showSuggestions && !!suggestions.length && (
          <SuggestionsDropdown
            applySuggestion={applySuggestion}
            showSuggestions={showSuggestions}
            suggestions={suggestions}
          />
        )}
      </Box>
      <QueryTable
        setQuery={setQuery}
        data={
          type === "Include Query"
            ? filteredIncludeData
            : filteredExcludeData || []
        }
        setQueryId={setQueryId}
        companyId={row?.companyId}
        queryId={queryId}
        type={type}
        row={row}
        query={query}
        selectedFullClient={selectedFullClient}
      />
      <PreviewModal
        open={openPreviewModal}
        handleClose={handleClosePreviewModal}
        query={{
          query,
          whichQuery: type,
        }}
        row={row}
        selectedFullClient={selectedFullClient}
      />
    </Box>
  );
};

QueryBox.propTypes = {
  type: PropTypes.string,
  row: PropTypes.object,
  language: PropTypes.string,
  filteredIncludeData: PropTypes.array,
  filteredExcludeData: PropTypes.array,
  fetchData: PropTypes.func,
  selectedFullClient: PropTypes.object,
  fromWhere: PropTypes.string,
};

export default QueryBox;
