import { useState, useEffect, useMemo } from "react";
import {
  FormGroup,
  FormControlLabel,
  Typography,
  Checkbox,
  Divider,
  Button,
  CircularProgress,
  Box,
  Paper,
} from "@mui/material";
import { format } from "date-fns";

// * constants
import { formattedDate, formattedNextDay } from "../constants/dates";

// * components
import CustomTextField from "../@core/CutsomTextField";
import UploadDialog from "../screen-components/non-tagged/editArticle/UploadDialog";
import EditModal from "../screen-components/non-tagged/editModal/editModal";
import BasicTabs from "../screen-components/dump-components/customTabPanel";
import useFetchMongoData from "../hooks/useFetchMongoData";
import CustomSingleSelect from "../@core/CustomSingleSelect2";

import MainTable from "../screen-components/non-tagged/MainTable";
import { Search } from "@mui/icons-material";
import BaseDatePicker from "../@core/MUI-Core/BaseDatePicker";
import { snack } from "../@core/providers/SnackProvider";
import { getMainData } from "../api/nonTag/nonTag";

const NonTagged = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [setFetchAfterSave] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [tableDataLoading, setTableDataLoading] = useState(false);
  const [fromDate, setFromDate] = useState(formattedDate);
  const [toDate, setToDate] = useState(formattedNextDay);
  const [publicationGroup, setPublicationGroup] = useState("");
  const [publication, setPublication] = useState("");
  const [topPublication, setTopPublication] = useState(true);
  const [nonTagged, setNonTagged] = useState(true);
  const [withChildren, setWithChildren] = useState(false);
  const [searchLink, setSearchLink] = useState("");
  const [isFirstRender, setIsFirstRender] = useState(true);
  const [articleId, setArticleId] = useState("");

  const { data: pubGroups } = useFetchMongoData("/common/publicationGroupList");
  const { data: publications } = useFetchMongoData(
    `common/publicationPrintList?pubGroupId=${publicationGroup}`
  );
  const pubGroupArray = useMemo(
    () => pubGroups?.responseData?.data || [],
    [pubGroups]
  );

  const publicationArray = useMemo(
    () => publications?.responseData?.data?.result || [],
    [publications]
  );

  useEffect(() => {
    setIsFirstRender(false);
  }, []);

  const handleDataFetch = async (e) => {
    e.preventDefault();
    if (isFirstRender) return;

    try {
      setTableDataLoading(true);

      // Common parameters for both endpoints
      const baseParams = {
        fromDate: format(fromDate, "yyyy-MM-dd HH:mm"),
        toDate: format(toDate, "yyyy-MM-dd HH:mm"),
        nonTagged: nonTagged ? "Y" : "N",
        withChildren: withChildren ? "Y" : "N",
      };

      // Online vs. Print parameters
      const params = !activeTab
        ? {
            ...baseParams,
            topPublication: topPublication ? "Y" : "N",
            ...(articleId && { socialFeedId: Number(articleId) }),
            ...(searchLink && { searchLink }),
            ...(publication && { publication }),
          }
        : {
            ...baseParams,
            ...(articleId && { articleId: Number(articleId) }),
            ...(publicationGroup && { pubGroupId: String(publicationGroup) }),
            ...(publication && { publicationId: String(publication) }),
          };

      const data = await getMainData(activeTab, params);
      if (data.responseData.statusCode === 1) {
        setTableData(data.responseData.data);
      }
    } catch (error) {
      snack.error(error.message);
    } finally {
      setTableDataLoading(false);
    }
  };

  const [sortDirection, setSortDirection] = useState("asc");

  const handleFilterItems = () => {
    const fromDateObj = new Date(fromDate.split(" ")[0]);
    const toDateObj = new Date(toDate.split(" ")[0]);

    const sortedData = [...tableData].sort((a, b) => {
      let dateA, dateB;
      if (!activeTab) {
        dateA = new Date(a.feedData.feedDate);
        dateB = new Date(b.feedData.feedDate);
      } else {
        dateA = new Date(a.articleData.articleDate);
        dateB = new Date(b.articleData.articleDate);
      }
      if (sortDirection === "asc") {
        return dateA - dateB;
      } else {
        return dateB - dateA;
      }
    });

    const filteredData = sortedData.filter((item) => {
      let itemDate;
      if (!activeTab) {
        itemDate = new Date(item.feedData.feedDate.split("T")[0]);
      } else {
        itemDate = new Date(item.articleData.articleDate.split("T")[0]);
      }
      return itemDate >= fromDateObj && itemDate <= toDateObj;
    });

    setTableData(filteredData);
  };

  const handleSortDirectionChange = () => {
    setSortDirection(sortDirection === "asc" ? "desc" : "asc");
  };

  //for edit modal
  const [open, setOpen] = useState(false);
  const [editedSingleArticle, setEditedSingleArticle] = useState(null);
  const [selectedArticle, setSelectedArticle] = useState(null);

  // Table states from edit section
  const handleClose = () => {
    setSelectedArticle(null);
    setEditedSingleArticle(null);
    setOpen(false);
  };

  const tableRowClick = (item) => {
    setOpen(true);
    setSelectedArticle((prev) => (prev === item ? null : item));
  };

  const dateFields = [
    { label: "Start Date", value: fromDate, onChange: setFromDate },
    { label: "End Date", value: toDate, onChange: setToDate },
  ];

  // clearing article id'
  useEffect(() => {
    setArticleId("");
  }, [activeTab]);

  return (
    <Box sx={{ px: 1 }}>
      <BasicTabs
        value={activeTab}
        setValue={setActiveTab}
        setSelectedColumnsForDump={setTableData}
        setJobsData={() => {}}
      />
      <Paper variant="outlined" sx={{ p: 0.5 }}>
        <Box
          component="form"
          sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1 }}
          onSubmit={handleDataFetch}
        >
          {dateFields.map((field, index) => (
            <BaseDatePicker
              key={index}
              label={field.label}
              value={field.value}
              onChange={(val) => field.onChange(val)}
            />
          ))}
          {!activeTab && (
            <CustomTextField
              placeholder={"publication"}
              value={publication}
              setValue={setPublication}
              isMediumSize
              width={200}
            />
          )}
          {!!activeTab && (
            <>
              <Typography variant="div" width={300}>
                <CustomSingleSelect
                  title="Publication Group"
                  dropdownToggleWidth={300}
                  dropdownWidth={300}
                  keyId="pubGroupId"
                  keyName="pubGroupName"
                  options={pubGroupArray}
                  height={35}
                  selectedItem={publicationGroup}
                  setSelectedItem={setPublicationGroup}
                />
              </Typography>
              <Typography variant="div" width={300}>
                <CustomSingleSelect
                  title="Publication"
                  dropdownToggleWidth={300}
                  dropdownWidth={300}
                  keyId="publicationId"
                  keyName="publicationName"
                  options={publicationArray}
                  height={35}
                  selectedItem={publication}
                  setSelectedItem={setPublication}
                />
              </Typography>
            </>
          )}
          <CustomTextField
            width={200}
            type={"text"}
            placeholder={activeTab ? "Article Id" : "SocialFeed Id"}
            value={articleId}
            isMediumSize
            setValue={setArticleId}
          />
          {!activeTab && (
            <>
              {" "}
              <FormGroup>
                <FormControlLabel
                  label={
                    <Typography variant="h6" fontSize={"0.9em"}>
                      Top Publication
                    </Typography>
                  }
                  control={
                    <Checkbox
                      checked={topPublication}
                      onChange={() => setTopPublication(!topPublication)}
                    />
                  }
                />
              </FormGroup>
            </>
          )}
          <FormGroup>
            <FormControlLabel
              label={
                <Typography variant="h6" fontSize={"0.9em"}>
                  Non Tagged
                </Typography>
              }
              control={
                <Checkbox
                  checked={nonTagged}
                  onChange={() => setNonTagged(!nonTagged)}
                />
              }
            />
          </FormGroup>
          <FormGroup>
            <FormControlLabel
              label={
                <Typography variant="h6" fontSize={"0.9em"}>
                  Show Children
                </Typography>
              }
              control={
                <Checkbox
                  checked={withChildren}
                  onChange={() => setWithChildren(!withChildren)}
                />
              }
            />
          </FormGroup>
          <Button
            type="submit"
            size="small"
            variant={tableDataLoading ? "outlined" : "contained"}
            disabled={tableDataLoading}
            startIcon={
              tableDataLoading ? <CircularProgress size={"1em"} /> : <Search />
            }
          >
            Search
          </Button>
        </Box>
        {!activeTab && (
          <CustomTextField
            value={searchLink}
            setValue={setSearchLink}
            placeholder={"search with link"}
            isMediumSize
          />
        )}
      </Paper>

      <Divider sx={{ mt: 1 }} />

      <MainTable
        activeTab={activeTab}
        // handleViewOpen={handleViewOpen}
        sortDirection={sortDirection}
        tableRowClick={tableRowClick}
        handleFilterItems={handleFilterItems}
        handleSortDirectionChange={handleSortDirectionChange}
        tableData={tableData}
      />

      {!activeTab ? (
        <UploadDialog
          open={open}
          handleClose={handleClose}
          selectedRow={selectedArticle}
          setFetchAfterSave={setFetchAfterSave}
          tableData={tableData}
          setTableData={setTableData}
        />
      ) : (
        <EditModal
          open={open}
          handleClose={handleClose}
          selectedArticle={selectedArticle}
          editedSingleArticle={editedSingleArticle}
          setEditedSingleArticle={setEditedSingleArticle}
          tableData={tableData}
          setTableData={setTableData}
        />
      )}
    </Box>
  );
};

export default NonTagged;
