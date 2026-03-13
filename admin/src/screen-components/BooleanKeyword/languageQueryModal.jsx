import PropTypes from "prop-types";
import { useState, useEffect } from "react";
import {
  Box,
  Divider,
  Button,
  CircularProgress,
  IconButton,
  Stack,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  OutlinedInput,
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import PreviewModal from "./PreviewModal";
import BaseSlideModal from "../../@core/MUI-Core/BaseSlideModal";
import BaseDataGrid from "../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../@core/MUI-Core/BaseToolBar";
import { snack } from "../../@core/providers/SnackProvider";
import {
  addNewBoolean,
  translateBoolean,
} from "../../api/keywordBoolean/keywordBoolean";
import { transformToElasticFormat } from "./utils";
import { uploadBoolean } from "../../api/keywordBoolean/elasticBoolean";
import useStore from "../../store/store";
import { Translate } from "@mui/icons-material";
import CustomMultiSelect from "../../@core/CustomMultiSelect";

const LanguageQueryModal = ({
  open,
  handleClose,
  query = "",
  type,
  row,
  selectedFullClient,
}) => {
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectionModal, setSelectionModal] = useState([]);
  const [acceptLoading, setAcceptLoading] = useState(false);
  const [selectedLanguages, setSelectedLanguages] = useState(["hi"]);
  const [translatedData, setTranslatedData] = useState([]);
  const [translateLoading, setTranslateLoading] = useState(false);
  const [selectedMode, setSelectedMode] = useState("translate");

  // Only fetch languageData (instead of all 16 via useDropdowns)
  const { languageData, fetchLanguageData } = useStore();
  const languages = languageData || [];

  useEffect(() => {
    if (open && !languageData?.length) fetchLanguageData();
  }, [open, languageData, fetchLanguageData]);

  // * preview
  const [selectedLocalQuery, setSelectedLocalQuery] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);

  const handlePreviewClose = () => {
    setPreviewOpen(false);
    setSelectedLocalQuery("");
  };

  const handlePreviewOpen = (paramRow) => {
    setSelectedLocalQuery(paramRow.query);
    setPreviewOpen(true);
  };

  const columns = [
    { field: "language", headerName: "Language", width: 120 },
    {
      field: "view",
      headerName: "View",
      width: 100,
      renderCell: (params) => (
        <IconButton
          onClick={() => handlePreviewOpen(params.row)}
          color="primary"
        >
          <VisibilityIcon />
        </IconButton>
      ),
    },
    { field: "query", headerName: "Query", width: 300 },
  ];

  const rows = translatedData.map((item, index) => ({
    id: index + 1,
    query: item.query,
    language: item.langName,
    ...item,
  }));

  const handleSelectChange = (newSelectionModel) => {
    setSelectionModal(newSelectionModel);
    const selectedData = rows.filter((item) =>
      newSelectionModel.includes(item.id)
    );
    setSelectedRows(selectedData);
  };

  // Reset translated data when modal closes
  useEffect(() => {
    if (!open) {
      setTranslatedData([]);
      setSelectionModal([]);
      setSelectedRows([]);
    }
  }, [open]);

  const handleValidateAndAdd = async () => {
    if (!selectedRows.length) {
      snack.error("Please select at least one row.");
      return;
    }

    try {
      setAcceptLoading(true);

      // Prepare the request payload
      const requestData = {
        companyId: row?.companyId || selectedFullClient?.companyId,
        companyName: row?.companyName || selectedFullClient?.companyName,
        includeQuery: [],
        excludeQuery: [],
      };

      selectedRows.forEach((item) => {
        const { id, query, language } = item;
        const queryItem = {
          query,
          langId: id,
          langName: language,
        };

        if (type === "Include Query") {
          requestData.includeQuery.push(queryItem);
        } else if (type === "Exclude Query") {
          requestData.excludeQuery.push(queryItem);
        }
      });

      // Send one bulk request
      const response = await addNewBoolean(requestData);

      if (response.processStatus?.statusCode === 1) {
        snack.success(response.processStatus.message);
        try {
          const elasticData = transformToElasticFormat(response);
          await uploadBoolean(elasticData);
        } catch (elasticError) {
          snack.error("Saved to MongoDB but failed to sync with Elastic");
        }
        setSelectionModal([]);
      } else if (response.message) {
        snack.error(response.message);
      } else {
        snack.error("Failed to add queries.");
      }
    } catch (error) {
      snack.error("Something went wrong while inserting queries.");
    } finally {
      setAcceptLoading(false);
    }
  };

  const handleTranslate = async () => {
    if (!query) {
      snack.error("No query to translate.");
      return;
    }

    if (!selectedLanguages.length) {
      snack.error("Please select at least one language.");
      return;
    }

    try {
      setTranslateLoading(true);
      const requestData = {
        languages: selectedLanguages,
        mode: selectedMode,
        keywordType: "boolean"
      };

      if (type === "Include Query") {
        requestData.includeQuery = query;
      } else if (type === "Exclude Query") {
        requestData.excludeQuery = query;
      }

      const response = await translateBoolean(requestData);

      if (response) {
        const data = response.result;
        const queryArray = data
          .map((langData) => ({
            id: langData.langId,
            query: langData.query,
            langName: langData.langName,
          }))
          .filter((item) => item.query !== null && item.query !== "");
        setTranslatedData(queryArray);
        snack.success("Translation completed successfully.");
      } else {
        snack.error("Failed to translate query.");
      }
    } catch (error) {
      snack.error("Something went wrong.");
    } finally {
      setTranslateLoading(false);
    }
  };

  return (
    <BaseSlideModal
      open={open}
      onClose={handleClose}
      showCloseIcon
      title="Translated Queries"
      extraHeaderContent={
        <Stack direction="row" gap={1} my={1}>

          <CustomMultiSelect
            keyId="id"
            keyName="name"
            options={languages}
            title="Languages"
            selectedItems={selectedLanguages}
            setSelectedItems={setSelectedLanguages}
            dropdownWidth={250}
            dropdownToggleWidth="100%"
            height={35}
          />
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Mode</InputLabel>
            <Select
              value={selectedMode}
              onChange={(e) => setSelectedMode(e.target.value)}
              label="Mode"
              sx={{ height: 35, fontSize: "0.85rem" }}
            >
              <MenuItem value="translate">Translate</MenuItem>
              <MenuItem value="transliterate">Transliterate</MenuItem>
            </Select>
          </FormControl>
          <Button
            sx={{ minWidth: 150 }}
            variant="contained"
            size="small"
            onClick={handleTranslate}
            disabled={translateLoading}
            startIcon={<Translate />}
          >
            {selectedMode === "translate" ? "Translate" : "Transliterate"}
          </Button>
        </Stack>
      }
    >
      <Box sx={{ height: 400, width: "100%" }}>
        <BaseDataGrid
          rows={rows}
          columns={columns}
          loading={translateLoading}
          density="compact"
          checkboxSelection
          rowSelectionModel={selectionModal}
          onRowSelectionModelChange={handleSelectChange}
          slots={{ toolbar: BaseToolbar }}
        />
      </Box>
      <Divider sx={{ my: 2 }} />
      <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
        <Button variant="outlined" size="small" onClick={handleClose}>
          Cancel
        </Button>
        <Button
          variant="contained"
          size="small"
          onClick={handleValidateAndAdd}
          disabled={acceptLoading}
          sx={{ display: "flex", alignItems: "center", gap: 1 }}
        >
          {acceptLoading && <CircularProgress size={"1em"} />}
          Accept
        </Button>
      </Box>
      <PreviewModal
        handleClose={handlePreviewClose}
        open={previewOpen}
        row={row}
        query={{
          query: selectedLocalQuery,
          whichQuery: type,
        }}
      />
    </BaseSlideModal>
  );
};

LanguageQueryModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  query: PropTypes.string,
  type: PropTypes.string,
  row: PropTypes.object,
  selectedFullClient: PropTypes.object,
};

export default LanguageQueryModal;
