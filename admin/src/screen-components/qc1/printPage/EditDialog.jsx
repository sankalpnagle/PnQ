import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  CircularProgress,
  Grid,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Resizable } from "react-resizable";
import "react-resizable/css/styles.css";
import { CloseOutlined } from "@mui/icons-material";
import { saveTableSettings } from "../../../constants/saveTableSetting";
import CloseIcon from "@mui/icons-material/Close";
import StitchModal from "./components/StitchModal";
import ScrollNavigator from "./components/ScrollNavigator";
import useUserSettings from "../../../hooks/useUserSettings";
import CustomMultiSelect from "../../../@core/CustomMultiSelect";
import LinearIndeterminate from "../../../@core/LinearProgressBar";
import { useTheme } from "@mui/styles";
import { handlePaste } from "../../../utils/handlePaste";
import PDFView from "./components/PDFView";
import { removeSelectedCompaniesChild } from "./actions/removeSelectedCompanies";
import { handleRemoveCompanyChild } from "./actions/handleRemoveCompany";
import { handleAddCompanyChild } from "./actions/handleAddCompany";
import { fetchTagDetailsChild } from "./actions/fetchTagDetails";
import { fetchHeaderAndTagDetailsChild } from "./actions/fetchHeaderAndTagDetails";
import { updateHeaderDataChild } from "./actions/updateHeaderData";
import useStore from "../../../store/store";
import EditModalButtonGroup from "./components/EditModalAction";
import BaseDataGrid from "../../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../../@core/MUI-Core/BaseToolBar";
import BaseSlideModal from "../../../@core/MUI-Core/BaseSlideModal";
import { TASK_STATUS_COLORS } from "../../../constants/colors";

const titleStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  position: "sticky",
  top: 1,
  zIndex: 9,
  px: 1.5,
  backgroundColor: "background.default",
};

const formItemKeys = [
  "headline",
  "summary",
  "journalist",
  "page",
  "isAdvertisement",
  "articleSummary",
];

const getQc3RowClassName = (qc3Status) => {
  if (qc3Status === true) return "qc3-true";
  return "";
};

const EditDialog = ({
  open,
  setOpen,
  row,
  selectedItems,
  setSelectedItems,
  setSelectionModal,
  isMultiple,
  clientId,
}) => {
  // * user settings
  const userColumnSettings = useUserSettings("print", "EditMain");
  const theme = useTheme();

  // * multiple articles edit
  const [activeArticle, setActiveArticle] = useState(null);

  // show only client related companies
  const [showOnlyClientCompanies, setShowOnlyClientCompanies] = useState(false);

  // main changers (memoized)
  const { articleId, defaultLink, articleDate, link, imageId, isSticth } =
    useMemo(() => {
      if (isMultiple) {
        return {
          articleId: activeArticle?.articleId,
          defaultLink: activeArticle?.defaultLink,
          articleDate: activeArticle?.articleInfo?.articleDate,
          link: activeArticle?.link,
          imageId: activeArticle?.uploadInfo.imageId,
          isSticth:
            activeArticle?.articleStitch?.isMainArticle ||
            activeArticle?.articleStitch?.isChildArticle,
        };
      }
      return {
        articleId: row?.main_id || row?.mainId,
        defaultLink: row?.defaultLink,
        articleDate: row?.article_date,
        link: row?.link,
        imageId: row?.imageId,
        isSticth: row?.stitch_articles === "Yes",
      };
    }, [isMultiple, activeArticle, row]);

  // detail states
  const [articleTagDetails, setArticleTagDetails] = useState([]);
  const [articleTagDetailsLoading, setArticleTagDetailsLoading] =
    useState(false);
  const [headerData, setHeaderData] = useState(null);
  const [formItems, setFormItems] = useState({
    headline: "",
    summary: "",
    journalist: "",
    page: "",
    articleSummary: "",
    isAdvertisement: false,
    isWrongCropped: false,
  });

  // is wrong cropped
  const isWrongCropped = useMemo(() => {
    return formItems.isWrongCropped;
  }, [formItems.isWrongCropped]);

  // zustand store
  const { fetchAllCompanyData, allCompanyData: companiesArray } = useStore();
  useEffect(() => {
    if (!companiesArray.length && open) {
      fetchAllCompanyData("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [companiesArray.length, open]);

  // * set first articles when user land first time
  useEffect(() => {
    if (isMultiple && open) {
      setActiveArticle(selectedItems[0]);
    }
  }, [isMultiple, open, setActiveArticle, selectedItems]);

  // * page for filter articles
  const [pageNumber, setPageNumber] = useState(null);

  const handleClose = () => {
    setFormItems({
      headline: "",
      summary: "",
      journalist: "",
      page: "",
      articleSummary: "",
      isAdvertisement: false,
      isWrongCropped: false,
    });
    setOpen(false);
    setPageNumber(null);
    setArticleTagDetails([]);
    setSelectedItems([]);
    setSelectionModal([]);
    setActiveArticle(null);
  };

  // * fetch data
  const fetchHeaderAndTagDetails = useCallback(async () => {
    await fetchHeaderAndTagDetailsChild(
      setArticleTagDetailsLoading,
      articleId,
      setHeaderData,
      setFormItems,
    );
  }, [articleId]);
  const fetchTagDetails = async () => {
    await fetchTagDetailsChild(
      setArticleTagDetailsLoading,
      articleId,
      setArticleTagDetails,
      clientId,
      showOnlyClientCompanies,
    );
  };

  useEffect(() => {
    if (open && articleId !== undefined) {
      fetchHeaderAndTagDetails();
      fetchTagDetails();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [articleId, open, showOnlyClientCompanies]);

  // * updating header data
  const [updateHeaderLoading, setUpdateHeaderLoading] = useState(false);
  const updateHeaderData = async (isPartial) => {
    await updateHeaderDataChild(
      isPartial,
      setUpdateHeaderLoading,
      articleId,
      formItems,
      headerData,
      isMultiple,
      selectedItems,
      setSelectedItems,
      setFormItems,
      setActiveArticle,
      setSelectionModal,
      setOpen,
    );
  };

  const [selectedCompanies, setSelectedCompanies] = useState([]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormItems({
      ...formItems,
      [name]: name === "isAdvertisement" ? value === "true" : value,
    });
  };

  // * add new company
  const [addCompanyLoading, setAddCompanyLoading] = useState(false);

  const handleAddCompany = async () => {
    await handleAddCompanyChild(
      selectedCompanies,
      companiesArray,
      articleTagDetails,
      setAddCompanyLoading,
      articleId,
      articleDate,
      setSelectedCompanies,
      fetchTagDetails,
      showOnlyClientCompanies,
    );
  };

  // * remove company
  const [removeCompanyLoading, setRemoveCompanyLoading] = useState(false);
  const handleRemoveCompany = async (selectedRow) => {
    await handleRemoveCompanyChild(
      selectedRow,
      setRemoveCompanyLoading,
      articleId,
      fetchTagDetails,
      showOnlyClientCompanies,
    );
  };

  // * stitch modal
  const [modalOpen, setModalOpen] = useState(false);
  const [stitchUnStitch, setStitchUnStitch] = useState({
    stitch: false,
    unStitch: false,
  });
  const handleStitchOpen = () => {
    setStitchUnStitch({
      stitch: true,
      unStitch: false,
    });
    setModalOpen(true);
  };
  const handleUnStitchOpen = () => {
    setStitchUnStitch({
      stitch: false,
      unStitch: true,
    });
    setModalOpen(true);
  };

  // * skip the article if user don`t want
  const handleSkip = () => {
    const unSkippedArticles = selectedItems.filter(
      (i) => i.articleId !== activeArticle?.articleId,
    );
    if (!unSkippedArticles.length) {
      setSelectedItems([]);
      setSelectionModal([]);
      setOpen(false);
    } else {
      setSelectedItems(unSkippedArticles);
    }
  };

  // * grid rows and columns
  const columns = [
    {
      field: "Action",
      headerName: "Action",
      width: userColumnSettings?.Action || 70,
      renderCell: (params) => (
        <IconButton
          sx={{ color: TASK_STATUS_COLORS.rejected }}
          onClick={() => handleRemoveCompany(params.row)}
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
      field: "keyword",
      headerName: "Keyword",
      width: userColumnSettings?.Keyword || 300,
    },
    {
      field: "qc3Status",
      headerName: "QC3 Status",
      width: userColumnSettings?.qc3Status || 100,
    },
  ];

  const rows = useMemo(
    () =>
      articleTagDetails.map((item) => ({
        id: item.companyId,
        companyId: item.companyId,
        CompanyName: item.companyName,
        keyword: item.keyword,
        qc3Status: item.qc3Status,
      })),
    [articleTagDetails],
  );

  const [selectionModel, setSelectionModel] = useState([]);
  const [removeMultipleLoading, setRemoveMultipleLoading] = useState(false);

  // Handle row selection change
  const handleRowSelection = (newSelectionModel) => {
    setSelectionModel(newSelectionModel);
  };

  const removeSelectedCompanies = async () => {
    await removeSelectedCompaniesChild(
      setRemoveMultipleLoading,
      articleId,
      selectionModel,
      setSelectionModal,
      fetchTagDetails,
      showOnlyClientCompanies,
    );
  };
  // * save button text
  const buttonText = isMultiple ? "Save Partial & Next" : "save";

  // * resize columns
  const handleColumnResize = (params) => {
    let field = params.colDef.field;
    let width = params.width;
    saveTableSettings("print", "EditMain", field, width);
  };

  // * minimizing the stitch modal
  const [isMinimized, setIsMinimized] = useState(false);
  // * layout
  const [selectedLayout, setSelectedLayout] = useState("Standard");
  useEffect(() => {
    let storedLayout = localStorage.getItem("print");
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

  // change show client companies toggle
  const handleShowClientCompaniesToggle = useCallback(() => {
    setShowOnlyClientCompanies((prev) => !prev);
  }, []);

  return (
    <Fragment>
      <BaseSlideModal
        open={open}
        onClose={handleClose}
        size="xxl"
        height={"100vh"}
      >
        <Box
          sx={{ ...titleStyle }}
          component={Paper}
          variant="elevation"
          background={1}
        >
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
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
          >
            <EditModalButtonGroup
              buttonText={buttonText}
              setPageNumber={setPageNumber}
              updateHeaderData={updateHeaderData}
              handleSkip={handleSkip}
              handleStitchOpen={handleStitchOpen}
              handleUnStitchOpen={handleUnStitchOpen}
              isMultiple={isMultiple}
              pageNumber={pageNumber}
              link={`/articleView/download-file/${link}`}
              articleId={articleId}
              isWrongCropped={isWrongCropped}
              onMarkCroppingSuccess={fetchHeaderAndTagDetails}
              handleShowClientCompaniesToggle={handleShowClientCompaniesToggle}
              showOnlyClientCompanies={showOnlyClientCompanies}
            />

            <IconButton onClick={handleClose}>
              <CloseOutlined />
            </IconButton>
          </Typography>
        </Box>
        {(addCompanyLoading ||
          removeMultipleLoading ||
          removeCompanyLoading ||
          updateHeaderLoading) && <LinearIndeterminate />}
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            pt: 1,
            gap: 1,
            p: 1,
          }}
        >
          <Box display={"flex"} flexDirection={"column"} width="100%">
            <Box sx={{ display: "flex", gap: 0.5, width: "100%" }}>
              {isMultiple ? (
                <>
                  <Grid
                    container
                    spacing={0.5}
                    height={150}
                    width="calc(100% - 150px)"
                  >
                    {formItemKeys.map((i) => {
                      const isAdvertisementField = i === "isAdvertisement";
                      const isTripleRowField =
                        i === "journalist" ||
                        i === "page" ||
                        isAdvertisementField;
                      const smSize =
                        i === "articleSummary" ? 12 : isTripleRowField ? 4 : 6;
                      return (
                        <Grid item xs={12} sm={smSize} key={i}>
                          <TextField
                            label={i}
                            size="small"
                            fullWidth
                            name={i}
                            select={isAdvertisementField}
                            SelectProps={
                              isAdvertisementField
                                ? { native: true }
                                : undefined
                            }
                            InputLabelProps={{
                              style: {
                                fontSize: "0.8em",
                                textTransform: "capitalize",
                              },
                            }}
                            InputProps={{
                              style: {
                                fontSize: "0.8em",
                              },
                            }}
                            value={
                              isAdvertisementField
                                ? String(formItems[i])
                                : formItems[i]
                            }
                            onChange={handleChange}
                            multiline={
                              !isAdvertisementField &&
                              (i === "articleSummary" ||
                                i === "headline" ||
                                i === "summary")
                            }
                            rows={
                              i === "articleSummary" &&
                              selectedLayout === "Compact"
                                ? 10
                                : 3
                            }
                            sx={{
                              boxShadow: theme.shadows[25],
                              width: "100%",
                            }}
                            onPaste={
                              !isAdvertisementField ? handlePaste : undefined
                            }
                          >
                            {isAdvertisementField && (
                              <>
                                <option value="true">Yes</option>
                                <option value="false">No</option>
                              </>
                            )}
                          </TextField>
                        </Grid>
                      );
                    })}
                  </Grid>
                  <Box sx={{ mt: 0, minWidth: 150, maxWidth: 150 }}>
                    <ScrollNavigator
                      selectedItems={selectedItems}
                      activeArticle={activeArticle}
                      setActiveArticle={setActiveArticle}
                      setSelectedItems={setSelectedItems}
                      setOpen={setOpen}
                      setSelectionModal={setSelectionModal}
                    />
                  </Box>
                </>
              ) : (
                <Grid container spacing={0.5} height={190} width="100%">
                  {formItemKeys.map((i) => {
                    const isAdvertisementField = i === "isAdvertisement";
                    const isTripleRowField =
                      i === "journalist" ||
                      i === "page" ||
                      isAdvertisementField;
                    const smSize =
                      i === "articleSummary" ? 12 : isTripleRowField ? 4 : 6;
                    return (
                      <Grid item xs={12} sm={smSize} key={i}>
                        <TextField
                          label={i}
                          size="small"
                          fullWidth
                          name={i}
                          select={isAdvertisementField}
                          SelectProps={
                            isAdvertisementField ? { native: true } : undefined
                          }
                          InputLabelProps={{
                            style: {
                              fontSize: "0.8em",
                              textTransform: "capitalize",
                            },
                          }}
                          InputProps={{
                            style: {
                              fontSize: "0.8em",
                            },
                          }}
                          value={
                            isAdvertisementField
                              ? String(formItems[i])
                              : formItems[i]
                          }
                          onChange={handleChange}
                          multiline={
                            !isAdvertisementField &&
                            (i === "articleSummary" ||
                              i === "headline" ||
                              i === "summary")
                          }
                          rows={
                            i === "articleSummary" &&
                            selectedLayout === "Compact"
                              ? 10
                              : 3
                          }
                          sx={{
                            boxShadow: theme.shadows[25],
                            width: "100%",
                          }}
                          onPaste={
                            !isAdvertisementField ? handlePaste : undefined
                          }
                        >
                          {isAdvertisementField && (
                            <>
                              <option value="true">Yes</option>
                              <option value="false">No</option>
                            </>
                          )}
                        </TextField>
                      </Grid>
                    );
                  })}
                </Grid>
              )}
            </Box>
            <Box mt={0.4} display="flex" flexDirection="column">
              <Stack direction="row" alignItems="center" spacing={1} my={0.5}>
                <Typography width={"100%"}>
                  <CustomMultiSelect
                    dropdownToggleWidth={"100%"}
                    dropdownWidth={350}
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
                  onClick={handleAddCompany}
                  disabled={addCompanyLoading || !selectedCompanies.length}
                >
                  Add
                </Button>

                <Button
                  size="small"
                  variant="outlined"
                  disabled={removeMultipleLoading || !selectionModel.length}
                  onClick={removeSelectedCompanies}
                >
                  Remove
                </Button>
              </Stack>
              <Resizable
                height={height}
                width={0}
                onResize={handleResize}
                resizeHandles={["s"]}
                minConstraints={[0, 100]}
                maxConstraints={[0, 1000]}
              >
                <Box height={height} style={{ width: "47vw" }} sx={{ pb: 1 }}>
                  <BaseDataGrid
                    rows={rows}
                    columns={columns}
                    density="compact"
                    checkboxSelection
                    onColumnResize={handleColumnResize}
                    onRowSelectionModelChange={handleRowSelection}
                    loading={articleTagDetailsLoading && <CircularProgress />}
                    pageSize={5}
                    columnVisibilityModel={{ qc3Status: false }}
                    getRowClassName={(params) =>
                      getQc3RowClassName(params.row.qc3Status)
                    }
                    slots={{
                      toolbar: BaseToolbar,
                    }}
                  />
                </Box>
              </Resizable>
            </Box>
          </Box>

          <PDFView
            defaultLink={!isSticth ? imageId : defaultLink}
            isSticth={isSticth}
            paperProps={{
              border: isWrongCropped
                ? `1px solid ${theme.palette.error.main}`
                : undefined,
            }}
          />
        </Box>
      </BaseSlideModal>
      <StitchModal
        open={modalOpen}
        setOpen={setModalOpen}
        articleId={articleId}
        articleDate={articleDate}
        isStitch={stitchUnStitch.stitch}
        isUnStitch={stitchUnStitch.unStitch}
        pageNumber={pageNumber}
        setPageNumber={setPageNumber}
        fetchTagDetails={fetchTagDetails}
        isMinimized={isMinimized}
        setIsMinimized={setIsMinimized}
        parentPageNumber={formItems.page}
      />
    </Fragment>
  );
};

EditDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  setOpen: PropTypes.func.isRequired,
  row: PropTypes.shape({
    main_id: PropTypes.number,
    defaultLink: PropTypes.string,
    link: PropTypes.string,
    mainId: PropTypes.any,
    article_date: PropTypes.string,
    imageId: PropTypes.any,
    stitch_articles: PropTypes.bool,
  }),
  selectedItems: PropTypes.array,
  setSelectedItems: PropTypes.func,
  setSelectionModal: PropTypes.func,
  isMultiple: PropTypes.bool,
  clientId: PropTypes.string,
};
export default EditDialog;
