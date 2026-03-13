import { useEffect, useState, useMemo, useCallback } from "react";
import {
  Grid,
  IconButton,
  Box,
  Button,
  CircularProgress,
  Stack,
  FormControlLabel,
  Switch,
} from "@mui/material";
import { GridCloseIcon } from "@mui/x-data-grid";
import PropTypes from "prop-types";

import CustomMultiSelect from "../../../@core/CustomMultiSelect";
import LinearIndeterminate from "../../../@core/LinearProgressBar";
import useStore from "../../../store/store";
import useQc1ButtonPermissions from "../hook/useQc1ButtonPermissions";
import BaseDataGrid from "../../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../../@core/MUI-Core/BaseToolBar";
import BaseSlideModal from "../../../@core/MUI-Core/BaseSlideModal";
import { snack } from "../../../@core/providers/SnackProvider";
import {
  getTaggedCompaniesPrint,
  getTaggedCompaniesOnline,
  tagCompanyToArticles,
  tagCompanyToSocialFeeds,
  modifyCompanyPrint,
  modifyCompanyOnline,
  removeCompanyPrint,
  removeCompanyOnline,
} from "../../../api/qc1/company/company";

const AddCompaniesModal = ({
  open,
  setOpen,
  selectedRows,
  screen,
  setSelectionModal,
  clientId,
}) => {
  const { showClientCompaniesInDetails } = useQc1ButtonPermissions();

  const [fetchedCompanies, setFetchedCompanies] = useState([]);
  const [showOnlyClientCompanies, setShowOnlyClientCompanies] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [addCompanyLoading, setAddCompanyLoading] = useState(false);
  const [selectedRowsForDelete, setSelectedRowsForDelete] = useState([]);
  const [selectionModel, setSelectionModel] = useState([]);
  const [removeMultipleLoading, setRemoveMultipleLoading] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const {
    fetchAllCompanyData,
    allCompanyData,
    companyLoading: loading,
  } = useStore();

  const articleIds = useMemo(
    () => selectedRows.map((row) => row.articleId).filter(Boolean),
    [selectedRows],
  );

  const socialFeedIds = useMemo(
    () => selectedRows.map((row) => row.socialFeedId).filter(Boolean),
    [selectedRows],
  );

  const handleShowClientCompaniesToggle = useCallback(() => {
    setShowOnlyClientCompanies((prev) => !prev);
  }, []);

  useEffect(() => {
    fetchAllCompanyData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchAllCompanyData]);

  const handleClose = useCallback(() => {
    setSelectedRowsForDelete([]);
    setSelectionModel([]);
    setFetchedCompanies([]);
    setSelectedCompanies([]);
    setDeleteId(null);
    setOpen(false);
  }, [setOpen]);

  const fetchTaggedCompanies = useCallback(async () => {
    try {
      setFetchLoading(true);
      const ids = screen === "online" ? socialFeedIds : articleIds;

      if (ids.length === 0) {
        setFetchedCompanies([]);
        return;
      }

      const params = {
        [screen === "online" ? "socialFeedIds" : "articleIds"]: ids.join(","),
      };

      if (clientId && showOnlyClientCompanies) {
        params.clientId = clientId;
      }

      const response =
        screen === "online"
          ? await getTaggedCompaniesOnline(params)
          : await getTaggedCompaniesPrint(params);

      if (response?.data?.responseData?.statusCode === 1) {
        const data = response.data.responseData.data;
        setFetchedCompanies(screen === "online" ? data : data?.result || []);
      }
    } catch (error) {
      console.error("Error fetching tagged companies:", error);
      snack.error("Failed to fetch tagged companies");
      setFetchedCompanies([]);
    } finally {
      setFetchLoading(false);
    }
  }, [screen, articleIds, socialFeedIds, clientId, showOnlyClientCompanies]);

  useEffect(() => {
    if (open) {
      fetchTaggedCompanies();
    }
  }, [open, fetchTaggedCompanies, showOnlyClientCompanies]);

  const handleAddCompany = useCallback(async () => {
    if (!selectedCompanies.length) {
      snack.error("Please select at least one company");
      return;
    }

    const ids = screen === "online" ? socialFeedIds : articleIds;
    if (ids.length === 0) {
      snack.error("No articles selected");
      return;
    }

    try {
      setAddCompanyLoading(true);
      const requestData = {
        [screen === "online" ? "socialFeedIds" : "articleIds"]: ids,
        companyIds: selectedCompanies,
      };

      const response =
        screen === "online"
          ? await tagCompanyToSocialFeeds(requestData)
          : await tagCompanyToArticles(requestData);

      if (response?.data?.processStatus?.statusCode === 1) {
        const successMessage =
          response.data.processStatus.logData?.success?.[0]?.[
            screen === "online" ? "status" : "message"
          ] || "Companies added successfully";
        snack.success(successMessage);
        setSelectionModal([]);
        setSelectedCompanies([]);
        await fetchTaggedCompanies();
      } else {
        snack.error("Failed to add companies");
      }
    } catch (error) {
      console.error("Error adding companies:", error);
      snack.error("Failed to add companies. Please try again.");
    } finally {
      setAddCompanyLoading(false);
    }
  }, [
    selectedCompanies,
    screen,
    socialFeedIds,
    articleIds,
    setSelectionModal,
    fetchTaggedCompanies,
  ]);

  const handleDeleteRow = useCallback(
    async (row) => {
      if (!row?.companyId) {
        snack.error("Invalid company data");
        return;
      }

      try {
        setDeleteId(row.id);
        const ids = screen === "online" ? socialFeedIds : articleIds;
        const params = {
          [screen === "online" ? "socialFeedIds" : "articleIds"]: ids.join(","),
          companyId: row.companyId,
          qcType: showOnlyClientCompanies ? "QCP" : "QC1",
        };

        const response =
          screen === "online"
            ? await modifyCompanyOnline(params)
            : await modifyCompanyPrint(params);

        if (response?.data?.processStatus?.statusCode === 1) {
          const successMessage =
            response.data.processStatus.log?.success?.[0]?.status ||
            "Company removed successfully";
          snack.success(successMessage);
          await fetchTaggedCompanies();
        } else {
          snack.error("Failed to remove company");
        }
      } catch (error) {
        console.error("Error removing company:", error);
        snack.error("Failed to remove company. Please try again.");
      } finally {
        setDeleteId(null);
      }
    },
    [
      screen,
      socialFeedIds,
      articleIds,
      fetchTaggedCompanies,
      showOnlyClientCompanies,
    ],
  );

  const rows = useMemo(() => {
    const dataRows = [];
    let rowIndex = 0;

    fetchedCompanies.forEach((company) => {
      if (company.keyword_article_pair) {
        let firstPair = true;
        company.keyword_article_pair.forEach((pair) => {
          dataRows.push({
            id: rowIndex++,
            company: firstPair ? company.companyName : "",
            articleId: screen === "online" ? pair.socialFeedId : pair.articleId,
            keyword: pair.keyword,
            companyId: company.companyId,
            isPairFlag: true,
            showAction: firstPair,
          });
          firstPair = false;
        });
      } else if (company.keyword) {
        dataRows.push({
          id: rowIndex++,
          company: company.companyName,
          articleId: null,
          keyword: company.keyword,
          companyId: company.companyId,
          isPairFlag: false,
          showAction: true,
        });
      } else {
        dataRows.push({
          id: rowIndex++,
          company: company.companyName,
          articleId: null,
          keyword: null,
          companyId: company.companyId,
          isPairFlag: false,
          showAction: true,
        });
      }
    });

    return dataRows;
  }, [fetchedCompanies, screen]);

  const columns = useMemo(
    () => [
      {
        field: "action",
        headerName: "Action",
        width: 80,
        sortable: false,
        renderCell: (params) => {
          if (!params.row.showAction) return null;
          return (
            <IconButton
              color="error"
              size="small"
              onClick={() => handleDeleteRow(params.row)}
              disabled={deleteId === params.row.id}
            >
              {deleteId === params.row.id ? (
                <CircularProgress size="1em" color="error" />
              ) : (
                <GridCloseIcon />
              )}
            </IconButton>
          );
        },
      },
      {
        field: "company",
        headerName: "Company",
        width: 150,
        flex: 1,
      },
      {
        field: "articleId",
        headerName: screen === "online" ? "Social Feed ID" : "Article ID",
        width: 150,
        flex: 1,
      },
      {
        field: "keyword",
        headerName: "Keyword",
        width: 250,
        flex: 1,
      },
    ],
    [screen, handleDeleteRow, deleteId],
  );

  const removeSelectedCompanies = useCallback(async () => {
    if (selectedRowsForDelete.length === 0) {
      snack.error("Please select companies to remove");
      return;
    }

    const uniqueCompanyIds = [
      ...new Set(selectedRowsForDelete.map((row) => row.companyId)),
    ].filter(Boolean);

    if (uniqueCompanyIds.length === 0) {
      snack.error("No valid companies selected");
      return;
    }

    const ids = screen === "online" ? socialFeedIds : articleIds;
    if (ids.length === 0) {
      snack.error("No articles selected");
      return;
    }

    try {
      setRemoveMultipleLoading(true);
      const params = {
        [screen === "online" ? "socialFeedIds" : "articleIds"]: ids.join(","),
        companyIds: uniqueCompanyIds.join(","),
        qcType: showOnlyClientCompanies ? "QCP" : "QC1",
      };

      const response =
        screen === "online"
          ? await removeCompanyOnline(params)
          : await removeCompanyPrint(params);

      if (response?.data?.processStatus?.statusCode === 1) {
        const successMessage =
          response.data.processStatus.log?.success?.[0]?.status ||
          "Companies removed successfully";
        snack.success(successMessage);
        setSelectionModel([]);
        setSelectedRowsForDelete([]);
        await fetchTaggedCompanies();
      } else {
        snack.error("Failed to remove companies");
      }
    } catch (error) {
      console.error("Error removing companies:", error);
      snack.error("Failed to remove companies. Please try again.");
    } finally {
      setRemoveMultipleLoading(false);
    }
  }, [
    selectedRowsForDelete,
    screen,
    socialFeedIds,
    articleIds,
    fetchTaggedCompanies,
    showOnlyClientCompanies,
  ]);

  const handleSelectionModelChange = useCallback(
    (newSelectionModel) => {
      setSelectionModel(newSelectionModel);
      const selectedRowsData = rows.filter((row) =>
        newSelectionModel.includes(row.id),
      );
      setSelectedRowsForDelete(selectedRowsData);
    },
    [rows],
  );

  return (
    <BaseSlideModal
      open={open}
      onClose={handleClose}
      size="md"
      height={"80vh"}
      showCloseIcon
      title={"Add Companies"}
    >
      <Grid container spacing={2} alignItems="center" sx={{ py: 1 }}>
        <Grid item>
          <Box sx={{ width: 280, minWidth: 200 }}>
            <CustomMultiSelect
              dropdownToggleWidth={280}
              dropdownWidth={300}
              keyId="companyId"
              keyName="companyName"
              options={allCompanyData}
              selectedItems={selectedCompanies}
              setSelectedItems={setSelectedCompanies}
              title="Company"
              height={35}
            />
          </Box>
        </Grid>

        {/* spacer pushes buttons to right */}
        {/* <Grid item xs /> */}

        <Grid item>
          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              variant={addCompanyLoading ? "outlined" : "contained"}
              onClick={handleAddCompany}
              disabled={addCompanyLoading}
              startIcon={
                addCompanyLoading ? (
                  <CircularProgress size="1em" color="inherit" />
                ) : null
              }
              sx={{ textTransform: "none" }}
            >
              Add
            </Button>
            {selectedRowsForDelete.length > 0 && (
              <Button
                size="small"
                variant="outlined"
                color="error"
                onClick={removeSelectedCompanies}
                disabled={removeMultipleLoading}
                startIcon={
                  removeMultipleLoading ? (
                    <CircularProgress size="1em" color="inherit" />
                  ) : null
                }
                sx={{ textTransform: "none" }}
              >
                Remove ({selectedRowsForDelete.length})
              </Button>
            )}
          </Stack>
        </Grid>
        {showClientCompaniesInDetails && (
          <Grid item>
            <FormControlLabel
              control={
                <Switch
                  checked={showOnlyClientCompanies}
                  onChange={handleShowClientCompaniesToggle}
                  size="small"
                />
              }
              label="Client companies"
            />
          </Grid>
        )}

        {loading && (
          <Grid item xs={12}>
            <LinearIndeterminate />
          </Grid>
        )}
        <Grid item xs={12}>
          <Box sx={{ height: 400, width: "100%" }}>
            <BaseDataGrid
              rows={rows}
              columns={columns}
              density="compact"
              checkboxSelection
              rowSelectionModel={selectionModel}
              onRowSelectionModelChange={handleSelectionModelChange}
              loading={fetchLoading}
              slots={{
                toolbar: BaseToolbar,
              }}
            />
          </Box>
        </Grid>
      </Grid>
    </BaseSlideModal>
  );
};

AddCompaniesModal.propTypes = {
  open: PropTypes.bool.isRequired,
  setOpen: PropTypes.func.isRequired,
  selectedRows: PropTypes.arrayOf(PropTypes.number).isRequired,
  screen: PropTypes.string.isRequired,
  setSelectionModal: PropTypes.func.isRequired,
  clientId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

export default AddCompaniesModal;
