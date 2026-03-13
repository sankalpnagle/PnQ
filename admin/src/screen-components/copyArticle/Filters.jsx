import PropTypes from "prop-types";
import {
  Box,
  Button,
  CircularProgress,
  Paper,
  Snackbar,
  Typography,
} from "@mui/material";
import { format } from "date-fns";
import { styled } from "@mui/system";
import { useMemo, useState } from "react";
import { formattedDate } from "../../constants/dates";
import { makeStyles } from "@mui/styles";
import toast from "react-hot-toast";
// * components
import useFetchMongoData from "../../hooks/useFetchMongoData";
import CustomSingleSelect from "../../@core/CustomSingleSelect2";
import CustomMultiSelect from "../../@core/CustomMultiSelect";
import YesOrNo from "../../@core/YesOrNo";
import CustomTextField from "../../@core/CutsomTextField";
import { Save, Search } from "@mui/icons-material";
import {
  copyArticlesData,
  generateCopyArticles,
  getSelectedCopyPublications,
} from "../../api/copyArticles/copyArticles";
import BaseDatePicker from "../../@core/MUI-Core/BaseDatePicker";
import StatusTable from "./sub-components/StatusTable";

const FilterWrapper = styled(Box)({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: 3,
  padding: 10,
});
const StyledButton = styled(Button)({
  display: "flex",
  alignItems: "center",
});
const useStyle = makeStyles(() => ({
  dropDowns: {
    fontSize: "0.8em",
  },
}));
const Filters = (props) => {
  const classes = useStyle();
  const {
    gridLoading,
    setGridLoading,
    setGridData,
    setGridError,
    setSelectedPublications,
    selectedRows,
    selectedPublications,
  } = props;
  const [uploadDate, setUploadDate] = useState(formattedDate);
  const [dateType, setDateType] = useState("ARTICLE");
  const [pageNumber, setPageNumber] = useState();
  const [publication, setPublication] = useState(null);
  const [copyPublications, setCopyPublications] = useState([]);
  const [saveLoading, setSaveLoading] = useState(false);

  // log table
  const [logDetail, setLogDetails] = useState({
    open: false,
    logData: [],
  });

  const [snackOpen, setSnackOpen] = useState(false);
  const [snackMessage, setSnackMessage] = useState("");

  const { data } = useFetchMongoData(`/articlePublications`);
  const publications = useMemo(() => {
    return (
      data?.responseData?.data?.map((p) => ({
        publicationId: p.publicationInfo.publicationId,
        publicationName: p.publicationInfo.publicationName,
      })) || []
    );
  }, [data]);
  const { data: publicationsData } = useFetchMongoData(
    `copyArticlesPublications?publicationId=${publication}`
  );

  const copyPublicationData = useMemo(() => {
    return (
      publicationsData?.responseData?.data?.map((p) => ({
        publicationId: p.publicationInfo.publicationId,
        publicationName: p.publicationInfo.publicationName,
      })) || []
    );
  }, [publicationsData]);

  const handleFormSubmit = async (event) => {
    event.preventDefault();

    if (!pageNumber || !copyPublications.length) {
      toast.error("Page or copy publications required.");
      return;
    }
    try {
      setGridLoading(true);
      const params = {
        publicationId: publication,
        date: format(uploadDate, "yyyy-MM-dd"),
        pageNumber,
        dateType: dateType?.toLocaleLowerCase(),
      };
      const response = await copyArticlesData(params);
      const params2 = {
        publicationIds: copyPublications.join(","),
      };
      const response2 = await getSelectedCopyPublications(params2);

      if (response.statusCode === 1) {
        const data = response.data || [];

        setGridData(data || []);
      }
      if (response2.statusCode === 1) {
        const tempData = response2.data || [];
        setSelectedPublications(tempData || []);
      }
    } catch (error) {
      toast.error("Error while fetching data.");
      setGridError(error.message);
    } finally {
      setGridLoading(false);
    }
  };

  const handleSaveData = async () => {
    if (!selectedRows.length) {
      toast("No data selected.");
      return;
    }

    const normalizePageNumber = (pub) => {
      const raw =
        pub?.publicationInfo?.pageNumber !== undefined &&
        pub?.publicationInfo?.pageNumber !== null
          ? pub.publicationInfo.pageNumber
          : pub?.pageNumber;
      const parsed = Number(raw);
      return Number.isFinite(parsed) ? parsed : null;
    };

    const invalidPage = selectedPublications.some((pub) => {
      const value = normalizePageNumber(pub);
      return value === null || value === 0;
    });

    if (invalidPage) {
      toast.error("Please provide a valid (non-zero) page number.");
      return;
    }

    try {
      setSaveLoading(true);

      const preparedData = selectedRows.map((row) => ({
        articleId: row.id,
        publications: selectedPublications.map((pub) => ({
          publicationId: pub.publicationInfo.publicationId,
          cityId: pub.publicationInfo.cityId,
          pageNumber: normalizePageNumber(pub),
        })),
      }));

      const response = await generateCopyArticles(preparedData);
      if (response.statusCode === 1) {
        setLogDetails({
          open: false,
          logData: response.logData,
        });
        setSnackMessage("Data saved successfully. Click to view logs.");
        setSnackOpen(true);
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <>
      <Box component={"form"} onSubmit={handleFormSubmit}>
        <FilterWrapper
          component={Paper}
          sx={{ display: "flex", alignItems: "center", gap: 1 }}
        >
          <BaseDatePicker
            label="Upload Date"
            showTime
            value={uploadDate}
            onChange={(value) => setUploadDate(value)}
          />

          <Typography component={"div"}>
            <YesOrNo
              classes={classes}
              value={dateType}
              setValue={setDateType}
              width={200}
              placeholder="Date type"
              mapValue={["ARTICLE", "UPLOAD"]}
            />
          </Typography>
          <Typography component={"div"}>
            <CustomTextField
              placeholder={"Page"}
              type={"number"}
              width={100}
              value={pageNumber}
              setValue={setPageNumber}
              isMediumSize
            />
          </Typography>
          <Typography component={"div"}>
            <CustomSingleSelect
              title="Publication"
              dropdownWidth={360}
              dropdownToggleWidth={250}
              keyId="publicationId"
              keyName="publicationName"
              options={publications}
              setSelectedItem={setPublication}
              selectedItem={publication}
              isIncreased
              height={35}
            />
          </Typography>
          <Typography component={"div"} width={200}>
            <CustomMultiSelect
              title="Copy Publication"
              dropdownWidth={360}
              dropdownToggleWidth={250}
              keyId="publicationId"
              keyName="publicationName"
              options={copyPublicationData}
              selectedItems={copyPublications}
              setSelectedItems={setCopyPublications}
              isIncreased
              height={35}
            />
          </Typography>
          <Typography component={"div"} sx={{ ml: 6.2 }} width={50}>
            <StyledButton
              type="submit"
              size="small"
              disabled={gridLoading}
              variant={gridLoading ? "outlined" : "contained"}
              startIcon={
                gridLoading ? <CircularProgress size={"1em"} /> : <Search />
              }
            >
              Search
            </StyledButton>
          </Typography>
          <Typography
            component={"div"}
            sx={{ ml: 5, mb: 1.2 }}
            width={50}
            height={22}
          >
            <StyledButton
              variant="outlined"
              size="small"
              onClick={handleSaveData}
              startIcon={
                saveLoading ? <CircularProgress size={"1em"} /> : <Save />
              }
              // disabled={!selectedRows.length}
            >
              Save
            </StyledButton>
          </Typography>
        </FilterWrapper>
      </Box>
      <Snackbar
        open={snackOpen}
        autoHideDuration={5000}
        onClose={() => setSnackOpen(false)}
        message={snackMessage}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        action={
          logDetail?.logData?.length ? (
            <Button
              color="secondary"
              size="small"
              onClick={() => {
                setLogDetails((prev) => ({ ...prev, open: true }));
                setSnackOpen(false);
              }}
            >
              View Logs
            </Button>
          ) : null
        }
      />

      <StatusTable
        open={logDetail.open}
        onClose={() => setLogDetails({ open: false, logData: [] })}
        logData={logDetail.logData}
      />
    </>
  );
};

Filters.propTypes = {
  gridLoading: PropTypes.bool.isRequired,
  setGridLoading: PropTypes.func.isRequired,
  setGridData: PropTypes.func.isRequired,
  setGridError: PropTypes.func.isRequired,
  selectedRows: PropTypes.array.isRequired,
  setSelectedPublications: PropTypes.func.isRequired,
  selectedPublications: PropTypes.array.isRequired,
};

export default Filters;
