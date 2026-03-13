/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useMemo, useState } from "react";
import { Box, Divider } from "@mui/material";
import { useSearchParams } from "react-router-dom";
import { formattedDate, formattedNextDay } from "../constants/dates";

//  ** third party imports
import { format } from "date-fns";

// * components
import CustomTextField from "../@core/CutsomTextField";
import BulkUpload from "../screen-components/manual-upload/BulkUpload";
import BasicTabs from "../screen-components/manual-upload/bulk-upload/CustomTabPanel";
import OtherLink from "../screen-components/manual-upload/other/OtherLink";
import UploadDialog from "../screen-components/manual-upload/UploadDialog";
import axiosInstance from "../../axiosConfig";
import SearchForm from "../screen-components/manual-upload/SearchForm";
import useSettings from "../hooks/useSettings";
import ErrorTable from "../screen-components/manual-upload/ErrorTable";
import LinearIndeterminate from "../@core/LinearProgressBar";
import axios from "axios";
import Research from "../screen-components/manual-upload/research/Research";
import MediaUpload from "../screen-components/manual-upload/media/MediaUpload";
import ResearchAutomation from "../screen-components/manual-upload/research-automation/ResearchAutomation";
import { snack } from "../@core/providers/SnackProvider";

const TAB_IDS = ["error", "research", "media", "automation"];
const TAB_ID_TO_INDEX = { error: 0, research: 1, media: 2, automation: 3 };

const ManualUpload = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { dates } = useSettings();
  const tabFromUrl = searchParams.get("tab");
  const urlIndex =
    tabFromUrl && TAB_ID_TO_INDEX.hasOwnProperty(tabFromUrl)
      ? TAB_ID_TO_INDEX[tabFromUrl]
      : null;

  const [open, setOpen] = useState(false);
  const [tabPanelValue, setTabPanelValue] = useState(() => {
    if (urlIndex !== null && urlIndex <= 2) return urlIndex;
    return 0;
  });
  const [searchDates, setSearchDates] = useState([
    { label: "Start Date", name: "startDate", initialValue: formattedDate },
    { label: "End Date", name: "endDate", initialValue: formattedNextDay },
  ]);
  const [publicationValue, setPublicationValue] = useState("");
  const [topPublication, setTopPublication] = useState(false);
  const [errorListLoading, setErrorListLoading] = useState(false);
  const [errorList, setErrorList] = useState([]);
  const [searchLink, setSearchLink] = useState("");
  const [fetchAfterSave, setFetchAfterSave] = useState(false);
  const [isArticleSaved, setIsArticleSaved] = useState(false);
  const [modalType, setModalType] = useState();

  const [articleNumber, setArticleNumber] = useState(0);

  const [sortBy, setSortBy] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");

  // * setting up default dates
  useEffect(() => {
    if (dates.startDate && dates.endDate) {
      setSearchDates([
        {
          label: "Start Date",
          name: "startDate",
          initialValue: dates.startDate,
        },
        { label: "End Date", name: "endDate", initialValue: dates.endDate },
      ]);
    }
  }, []);

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };

  const sortedErrorList = useMemo(() => {
    return [...errorList].sort((a, b) => {
      if (sortBy === "date") {
        const dateA = new Date(a.feedDate).getTime();
        const dateB = new Date(b.feedDate).getTime();
        return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
      }
      return 0;
    });
  }, [errorList, sortBy, sortOrder]);

  let controller;

  const fetchErrorList = async (e) => {
    e?.preventDefault();

    if (controller) {
      controller.abort();
    }

    controller = new AbortController();
    const signal = controller.signal;

    try {
      const params = {
        fromDate: format(searchDates[0]?.initialValue, "yyyy-MM-dd HH:mm"),
        toDate: format(searchDates[1]?.initialValue, "yyyy-MM-dd HH:mm"),
      };
      if (publicationValue) params.searchPublication = publicationValue;
      if (topPublication) params.topPublication = topPublication ? "Y" : "N";
      if (searchLink) params.searchLink = searchLink;
      setErrorListLoading(true);

      const response = await axiosInstance.get(`/downloadErrorList`, {
        params,
        signal,
      });

      if (response.data.responseData.data.data.length) {
        setErrorList(response.data.responseData.data.data);
      } else {
        snack.info("No data found.");
        setErrorList([]);
      }
    } catch (error) {
      if (axios.isCancel(error)) {
        console.log("Request canceled:", error.message);
      } else {
        snack.error(error.message);
      }
    } finally {
      setErrorListLoading(false);
      setFetchAfterSave(false);
      setIsArticleSaved(false);
    }
  };

  // modal
  const [selectedRow, setSelectedRow] = useState(null);
  const [link, setLink] = useState(selectedRow?.articleLink);

  useEffect(() => {
    if (!modalType) {
      setLink(selectedRow?.articleLink);
    } else {
      setLink("");
    }
  }, [selectedRow]);

  const handleClose = () => {
    setSelectedRow(null);
    setOpen((prev) => !prev);
    setArticleNumber(0);
    setModalType();
  };
  const handleRowClick = (row, index) => {
    setArticleNumber(index);
    setOpen(!open);
    setSelectedRow((prev) => (prev === row ? null : row));
  };

  const handleDateChange = (newValue, fieldName) => {
    setSearchDates((prevDates) =>
      prevDates.map((field) =>
        field.name === fieldName ? { ...field, initialValue: newValue } : field
      )
    );
  };

  const [automationTabVisible, setAutomationTabVisible] = useState(false);

  // Sync tab to URL when user switches tab
  const setTabValue = (newValue) => {
    setTabPanelValue(newValue);
    setSearchParams({ tab: TAB_IDS[newValue] }, { replace: true });
  };

  // Restore automation tab from URL when permission loads
  useEffect(() => {
    if (automationTabVisible && tabFromUrl === "automation") {
      setTabPanelValue(3);
    }
  }, [automationTabVisible, tabFromUrl]);

  return (
    <Box mx={2} sx={{ pt: 2 }}>
      <BasicTabs
        value={tabPanelValue}
        setValue={setTabValue}
        setAutomationTabVisible={setAutomationTabVisible}
      />
      <Box sx={{ pt: 3 }}>
      {/* {tabPanelValue === 1 && <BulkUpload />} */}
      {tabPanelValue === 0 && (
        <>
          <SearchForm
            errorListLoading={errorListLoading}
            fetchErrorList={fetchErrorList}
            handleDateChange={handleDateChange}
            publicationValue={publicationValue}
            searchDates={searchDates}
            setPublicationValue={setPublicationValue}
            setTopPublication={setTopPublication}
            topPublication={topPublication}
          />
          <CustomTextField
            value={searchLink}
            setValue={setSearchLink}
            placeholder={"link"}
            isMediumSize
          />

          <Divider sx={{ mt: 1 }} />
          {errorListLoading && <LinearIndeterminate />}
          <ErrorTable
            errorList={errorList}
            handleRowClick={handleRowClick}
            handleSort={handleSort}
            sortBy={sortBy}
            sortOrder={sortOrder}
            sortedErrorList={sortedErrorList}
          />
          <UploadDialog
            open={open}
            handleClose={handleClose}
            selectedRow={selectedRow}
            setSelectedRow={setSelectedRow}
            type={modalType}
            link={link}
            setLink={setLink}
            setIsArticleSaved={setIsArticleSaved}
            errorList={sortedErrorList}
            articleNumber={articleNumber}
            setArticleNumber={setArticleNumber}
          />
        </>
        // <MP />
      )}
      {/* {tabPanelValue === 2 && <OtherLink />} */}
      {tabPanelValue === 1 && <Research />}
      {tabPanelValue === 2 && <MediaUpload />}
      {tabPanelValue === 3 && automationTabVisible && <ResearchAutomation />}
      </Box>
    </Box>
  );
};

export default ManualUpload;
