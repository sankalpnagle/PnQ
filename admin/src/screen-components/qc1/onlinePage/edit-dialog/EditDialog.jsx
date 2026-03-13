/* eslint-disable react-hooks/exhaustive-deps */
import { useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Typography,
  IconButton,
  Grid,
  Paper,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from "@mui/material";
import { Resizable } from "react-resizable";
import "react-resizable/css/styles.css";

// *icons
import CloseIcon from "@mui/icons-material/Close";
import { CloseOutlined } from "@mui/icons-material";

// * component imports
import toast from "react-hot-toast";
import { saveTableSettings } from "../../../../constants/saveTableSetting";
import useUserSettings from "../../../../hooks/useUserSettings";
import axiosInstance from "../../../../../axiosConfig";
import LinearIndeterminate from "../../../../@core/LinearProgressBar";
import CustomMultiSelect from "../../../../@core/CustomMultiSelect";
import { handlePaste } from "../../../../utils/handlePaste";
import { classifications } from "../../../../constants/dataArray";
import OnlineArticleView from "./components/OnlineArticleView";
import { fetchHeaderAndTagDetails } from "./actions/fetchHeaderAndTagDetails";
import { fetchTagDetails } from "./actions/fetchTagDetails";
import { handleSubmit } from "./actions/handleSubmit";
import { handleAddCompany } from "./actions/handleAddCompany";
import { handleDeleteCompany } from "./actions/handleDeleteCompany";
import useStore from "../../../../store/store";
import { format } from "date-fns";
import EditModalActions from "./components/EditModalActions";
import BaseDataGrid from "../../../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../../../@core/MUI-Core/BaseToolBar";
import BaseSlideModal from "../../../../@core/MUI-Core/BaseSlideModal";
import { TASK_STATUS_COLORS } from "../../../../constants/colors";

const titleStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  position: "sticky",
  top: 0,
  zIndex: 999,
  marginBottom: 0.2,
  borderRadius: "3px",
  px: 1,
};

const textFieldProps = {
  style: {
    fontSize: "0.8em",
  },
};

const getQc3RowClassName = (qc3Status) => {
  if (qc3Status === true) return "qc3-true";
  return "";
};

const EditDialog = ({
  rowData,
  setSelectedItems,
  setSelectionModal,
  rowNumber,
  setRowNumber,
  open,
  setOpen,
  isFiltered,
  isSimilar,
  isMultipleArticles,
  clientId,
}) => {
  // * user setting
  const userColumnSettings = useUserSettings(
    "printSimilarArticles",
    "EditMain",
  );

  const [row, setRow] = useState(null);
  const articleIds = rowData.map((i) => i.id);

  // zustand store
  const { fetchAllCompanyData, allCompanyData: companiesArray } = useStore();
  useEffect(() => {
    if (!companiesArray.length && open) {
      fetchAllCompanyData("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companiesArray.length, open]);

  const handleClose = () => {
    setFormItems({
      headline: "",
      summary: "",
      journalist: "",
      tag: "",
      classifications: "",
    });
    setRowNumber(0);
    setRow(null);
    setSocialFeedTagDetails([]);
    if (isMultipleArticles) {
      setSelectedItems([]);
      setSelectionModal([]);
    }
    setOpen(false);
  };

  useEffect(() => {
    if (open) {
      let data;
      if (isFiltered) {
        data = rowData.find((item) => item.id === rowNumber);
      } else {
        data = rowData[rowNumber || 0];
      }
      setRow(data);
    }
  }, [rowData, rowNumber, setRow, open]);

  const socialFeedId = row?.socialFeedId;
  const socialFeedDate = row?.feedData?.feedDateTime || new Date();
  const formattedDate = format(new Date(socialFeedDate), "yyyy-MM-dd HH:mm:ss");
  const iframeURI = isFiltered ? row?.url : row?.link;
  const [formItems, setFormItems] = useState({
    headline: "",
    summary: "",
    journalist: "",
    tag: "",
    classification: "",
  });

  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [socialFeedTagDetails, setSocialFeedTagDetails] = useState([]);
  const [socialFeedTagDetailsLoading, setSocialFeedTagDetailsLoading] =
    useState(false);
  const [headerData, setHeaderData] = useState(null);
  const [showOnlyClientCompanies, setShowOnlyClientCompanies] = useState(false);

  // * fetching header & tag details

  const fetchHeaderAndTagDetailsParent = async () => {
    await fetchHeaderAndTagDetails(
      setSocialFeedTagDetailsLoading,
      socialFeedId,
      setHeaderData,
      setFormItems,
    );
  };

  const fetchTagDetailsParent = async () => {
    await fetchTagDetails(
      setSocialFeedTagDetailsLoading,
      socialFeedId,
      setSocialFeedTagDetails,
      showOnlyClientCompanies,
      clientId,
    );
  };

  useEffect(() => {
    if (open && socialFeedId !== undefined) {
      fetchHeaderAndTagDetailsParent();
      fetchTagDetailsParent();
    }
  }, [socialFeedId, open, showOnlyClientCompanies]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormItems({
      ...formItems,
      [name]: value,
    });
  };

  const handleSubmitParent = async (isSkip, isPartial) => {
    await handleSubmit(
      isSkip,
      isPartial,
      socialFeedId,
      formItems,
      headerData,
      isMultipleArticles,
      rowNumber,
      rowData,
      setOpen,
      setFormItems,
      setSelectedItems,
      setSelectionModal,
      setRowNumber,
      setRow,
      isFiltered,
      handleClose,
      articleIds,
      setSelectedCompanies,
    );
  };

  const [addLoading, setAddLoading] = useState(false);
  const handleAddCompanyParent = async () => {
    await handleAddCompany(
      selectedCompanies,
      companiesArray,
      socialFeedTagDetails,
      setAddLoading,
      socialFeedId,
      formattedDate,
      setSelectedCompanies,
      fetchTagDetailsParent,
    );
  };

  const handleDeleteCompanyParent = async (selectedRow) => {
    await handleDeleteCompany(
      selectedRow,
      socialFeedId,
      fetchTagDetailsParent,
      showOnlyClientCompanies,
    );
  };

  const columns = [
    {
      field: "Action",
      headerName: "Action",
      width: userColumnSettings?.action || 70,
      renderCell: (params) => (
        <IconButton
          sx={{ color: TASK_STATUS_COLORS.rejected }}
          onClick={() => handleDeleteCompanyParent(params.row)}
        >
          <CloseIcon />
        </IconButton>
      ),
    },
    {
      field: "CompanyName",
      headerName: "Company",
      width: userColumnSettings?.CompanyName || 300,
    },
    {
      field: "Keyword",
      headerName: "Keyword",
      width: userColumnSettings?.KeyWord || 300,
    },
    {
      field: "qc3Status",
      headerName: "QC3 Status",
      width: userColumnSettings?.qc3Status || 120,
    },
  ];

  const rows = (socialFeedTagDetails || []).map((detail, index) => ({
    id: index + 1,
    CompanyName: detail.companyName,
    Keyword: detail.keyword,
    companyId: detail.companyId,
    qc3Status: detail.qc3Status,
  }));

  const handleColumnResize = (params) => {
    let field = params.colDef.field;
    let width = params.width;
    saveTableSettings("printSimilarArticles", "EditMain", field, width);
  };

  const [selectedRowsForDelete, setSelectedRowsForDelete] = useState([]);
  const [selectionModel, setSelectionModel] = useState([]);
  const [removeMultipleLoading, setRemoveMultipleLoading] = useState(false);

  // Handle row selection change

  const handleRowSelection = (newSelectionModel) => {
    setSelectionModel(newSelectionModel);
    const selectedRows = rows.filter((row) =>
      newSelectionModel.includes(row.id),
    );
    setSelectedRowsForDelete(selectedRows);
  };

  const removeSelectedCompanies = async () => {
    const url3 = `/removeCompanyOnline`;

    try {
      setRemoveMultipleLoading(true);
      const params = {
        socialFeedIds: socialFeedId,
        companyIds: selectedRowsForDelete.map((i) => i.companyId).join(","),
        qcType: showOnlyClientCompanies ? "QCP" : "QC1",
      };
      const response = await axiosInstance.delete(url3, {
        params,
      });
      if (response.data.processStatus.statusCode === 1) {
        toast.success(response.data.processStatus.log.success[0]?.status);
        setSelectionModel([]);
        setSelectedRowsForDelete([]);
        fetchTagDetailsParent();
      }
    } catch (error) {
      toast.error("Error removing companies:", error.message);
    } finally {
      setRemoveMultipleLoading(false);
    }
  };

  const handleSkipAndNext = () => {
    if (Number(rowNumber) === rowData.length - 1 && !isMultipleArticles) {
      setOpen(false);
      setRowNumber(0);
      setRow(null);

      setFormItems({
        headline: "",
        summary: "",
        journalist: "",
        tag: "",
      });
    }
    if (isMultipleArticles) {
      if (Number(rowNumber) === rowData.length - 1) {
        setOpen(false);
        setSelectionModal([]);
        setSelectedItems([]);
        setRowNumber(0);
        setRow(null);

        setFormItems({
          headline: "",
          summary: "",
          journalist: "",
          tag: "",
        });
      }
      setRowNumber((prev) => prev + 1);
      return;
    }
    if (!isFiltered) {
      setFormItems({
        headline: "",
        summary: "",
        journalist: "",
        tag: "",
      });
      setRowNumber((prev) => prev + 1);
    } else {
      setFormItems({
        headline: "",
        summary: "",
        journalist: "",
        tag: "",
      });
      setRowNumber((prevRowNumber) => {
        const currentIndex = articleIds.indexOf(prevRowNumber);

        const nextIndex = (currentIndex + 1) % articleIds.length;
        const nextArticleId = articleIds[nextIndex];

        return nextArticleId;
      });
    }
  };

  const handleSaveAndClose = async (isPartial) => {
    try {
      const requestData = {
        data: [
          {
            updateType: "U",
            socialFeedId,
            headline: formItems.headline,
            summary: formItems.summary,
            author: formItems.journalist,
            tag: formItems.tag,
            classification: formItems.classification,
          },
        ],
        qcType: isPartial ? "QCP" : "QC1",
      };
      const response = await axiosInstance.post(
        `/updateSocialFeedHeader`,
        requestData,
      );
      if (response.data.processStatus.statusCode === 1) {
        toast.success(
          response.data.processStatus.log.result.success[0]?.updateStatus,
          {
            position: "bottom-right",
          },
        );
        setOpen(false);
        setRowNumber(0);
        setRow(null);
        handleClose();
      } else {
        const errorMSG = response.data?.result?.errors[0] || {};
        toast.error(errorMSG.warning);
      }
    } catch (error) {
      console.log(error.message);
    }
  };

  const capitalizeFirstLetter = (string) => {
    return string.charAt(0).toUpperCase() + string.slice(1);
  };

  // * layout
  const [selectedLayout, setSelectedLayout] = useState("Standard");
  useEffect(() => {
    let storedLayout = localStorage.getItem("online");
    storedLayout
      ? setSelectedLayout(storedLayout)
      : setSelectedLayout("Standard");
  }, []);

  // * resizable
  const defaultHeight = selectedLayout === "Standard" ? 570 : 200;
  const [height, setHeight] = useState(defaultHeight);

  const handleResize = (e, { size }) => {
    setHeight(size.height);
  };
  const handleShowClientCompaniesToggle = useCallback(() => {
    setShowOnlyClientCompanies((prev) => !prev);
  }, []);
  return (
    <BaseSlideModal
      open={open}
      onClose={handleClose}
      size="xxl"
      height={"100vh"}
    >
      <Box sx={{ ...titleStyle, backgroundColor: "background.default" }}>
        <Typography
          id="edit-dialog-title"
          variant="h6"
          component="h6"
          fontSize={"1em"}
        >
          Edit
        </Typography>
        <Typography
          id="edit-dialog-description"
          component={"div"}
          display={"flex"}
          flexWrap={"wrap"}
          alignItems={"center"}
          gap={1}
          mb={0.5}
        >
          <EditModalActions
            handleSaveAndClose={handleSaveAndClose}
            handleSkipAndNext={handleSkipAndNext}
            handleSubmitParent={handleSubmitParent}
            isFiltered={isFiltered}
            isSimilar={isSimilar}
            socialFeedId={socialFeedId}
            iframeURI={iframeURI}
            row={row}
            showOnlyClientCompanies={showOnlyClientCompanies}
            handleShowClientCompaniesToggle={handleShowClientCompaniesToggle}
          />

          <IconButton onClick={handleClose}>
            <CloseOutlined />
          </IconButton>
        </Typography>
      </Box>
      {(removeMultipleLoading || addLoading) && <LinearIndeterminate />}
      <Box
        sx={{
          display: "flex",
          gap: 0.5,
          flexDirection: selectedLayout === "Standard" ? "row" : "column",
        }}
      >
        <Box
          component={Paper}
          sx={{
            px: 0.5,
            display: "flex",
            gap: 1,
            flexDirection: selectedLayout === "Standard" ? "column" : "row",
          }}
        >
          <Grid container spacing={0.7} mt={1} minWidth={"50%"} height={180}>
            {Object.keys(formItems).map((key) => (
              <Grid
                key={key}
                item
                xs={12}
                sm={key !== "classification" ? 6 : 0}
              >
                {key === "classification" ? (
                  <FormControl fullWidth size="small">
                    <InputLabel id="classification" sx={{ fontSize: "0.8em" }}>
                      Classification
                    </InputLabel>
                    <Select
                      size="small"
                      fullWidth
                      label={"classification"}
                      labelId="classification"
                      name={key}
                      value={formItems[key]}
                      onChange={handleChange}
                      sx={{ fontSize: "0.8em" }}
                    >
                      {classifications.map((classification) => (
                        <MenuItem
                          key={classification}
                          value={classification}
                          sx={{ fontSize: "0.8em" }}
                        >
                          {classification}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                ) : (
                  <TextField
                    InputLabelProps={{ ...textFieldProps, shrink: true }}
                    InputProps={{ ...textFieldProps }}
                    label={capitalizeFirstLetter(key)}
                    fullWidth
                    size="small"
                    name={key}
                    value={formItems[key]}
                    onChange={handleChange}
                    multiline={key === "headline" || key === "summary"}
                    rows={3}
                    onPaste={handlePaste}
                  />
                )}
              </Grid>
            ))}
          </Grid>

          <Box minWidth={"50%"} sx={{ pt: 0.7 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "start",
                alignItems: "center",
                gap: 1,
                pb: 0.5,
                width: "100%",
              }}
            >
              <Typography component={"div"} width={"100%"}>
                <CustomMultiSelect
                  dropdownToggleWidth={"100%"}
                  dropdownWidth={"100%"}
                  keyId="companyId"
                  keyName="companyName"
                  options={companiesArray}
                  title="Company"
                  height={35}
                  selectedItems={selectedCompanies}
                  setSelectedItems={setSelectedCompanies}
                />
              </Typography>

              <Button
                size="small"
                variant="contained"
                disabled={addLoading || !selectedCompanies.length}
                onClick={handleAddCompanyParent}
              >
                {addLoading ? "adding" : "Add"}
              </Button>
              {!!selectionModel.length && (
                <Button
                  onClick={removeSelectedCompanies}
                  isDanger
                  size="small"
                  variant="outlined"
                  color="error"
                  disabled={removeMultipleLoading}
                >
                  {removeMultipleLoading ? "Removing" : "Remove"}
                </Button>
              )}
            </Box>
            <Resizable
              height={height}
              width={0}
              onResize={handleResize}
              resizeHandles={["s"]}
              minConstraints={[0, 100]}
              maxConstraints={[0, 1000]}
            >
              <Box height={height}>
                <BaseDataGrid
                  rows={rows}
                  columns={columns}
                  density="compact"
                  checkboxSelection
                  onColumnResize={handleColumnResize}
                  rowSelectionModel={selectionModel}
                  onRowSelectionModelChange={handleRowSelection}
                  loading={socialFeedTagDetailsLoading}
                  columnVisibilityModel={{ qc3Status: false }}
                  getRowClassName={(params) =>
                    getQc3RowClassName(params.row.qc3Status)
                  }
                  slots={{ toolbar: BaseToolbar }}
                />
              </Box>
            </Resizable>
          </Box>
        </Box>

        <OnlineArticleView iframeURI={iframeURI} row={row} />
      </Box>
    </BaseSlideModal>
  );
};

EditDialog.propTypes = {
  rowData: PropTypes.array.isRequired,
  rowNumber: PropTypes.number.isRequired,
  setRowNumber: PropTypes.func.isRequired,
  open: PropTypes.bool.isRequired,
  setOpen: PropTypes.func.isRequired,
  isFiltered: PropTypes.bool,
  isSimilar: PropTypes.bool,
  isMultipleArticles: PropTypes.bool,
  setSelectedItems: PropTypes.func,
  setSelectionModal: PropTypes.func,
  clientId: PropTypes.string,
};

export default EditDialog;
