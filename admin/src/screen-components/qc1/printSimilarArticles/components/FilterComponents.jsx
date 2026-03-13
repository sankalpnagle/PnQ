import { useCallback, useEffect, useState } from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { makeStyles } from "@mui/styles";
import { styled } from "@mui/system";
import PropTypes from "prop-types";
import toast from "react-hot-toast";

// * components
import { formattedDate, formattedNextDay } from "../../../../constants/dates";
import CustomTextField from "../../../../@core/CutsomTextField";
import YesOrNo from "../../../../@core/YesOrNo";
import DebounceSearchHeadline from "./DebounceSearchHeadline";
import CustomMultiSelect from "../../../../@core/CustomMultiSelect";
import CustomSingleSelect from "../../../../@core/CustomSingleSelect2";
import axiosInstance from "../../../../../axiosConfig";
import useSettings from "../../../../hooks/useSettings";
import { format } from "date-fns";
import useStore from "../../../../store/store";
import { Clear, Search } from "@mui/icons-material";
import { formatMediaDate } from "../../../../utils/formatMediaDate";
import BaseDatePicker from "../../../../@core/MUI-Core/BaseDatePicker";

const useStyle = makeStyles(() => ({
  dropDowns: {
    height: 25,
    fontSize: "0.8em",
    marginTop: "1em",
  },
  clientForm: {
    width: 300,
  },
  menuPaper: {
    maxHeight: 200,
    width: 200,
    background: "#d4c8c7",
  },
  componentHeight: {
    height: 25,
    display: "flex",
    alignItems: "center",
  },
}));
const FilterComponents = ({
  setTableData,
  tableLoading,
  setTableLoading,
  fetchAfterGroup,
  setFetchAfterGroup,
}) => {
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedCompanies, setSelectedCompanies] = useState([]);
  const [fromDate, setFromDate] = useState(formattedDate);
  const [toDate, setToDate] = useState(formattedNextDay);
  const [selectedFetchedHeadline, setSelectedFetchedHeadline] = useState(null);
  const [headlineSummary, setHeadlineSummary] = useState("");
  const [allGroupedUnGrouped, setAllGroupedUnGrouped] = useState("");

  const { selectedClient: myClient, dates } = useSettings();

  useEffect(() => {
    setSelectedClient(myClient?.clientId);
    if (dates.startDate && dates.endDate) {
      setFromDate(format(dates?.startDate, "yyyy-MM-dd"));
      setToDate(format(dates?.endDate, "yyyy-MM-dd"));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  //   * data hooks
  const {
    clientData: clientArray,
    fetchClientData,
    companyData: companyArray,
    fetchCompanyData,
  } = useStore();

  useEffect(() => {
    if (!clientArray.length) {
      fetchClientData();
    }
  }, [fetchClientData, clientArray]);

  useEffect(() => {
    if (selectedClient) {
      fetchCompanyData(selectedClient);
    }
  }, [fetchCompanyData, selectedClient]);

  function mapYesNoAllToBinary(value) {
    switch (value) {
      case "Grouped":
        return "Y";
      case "Un-grouped":
        return "N";
      case "All":
        return "ALL";
      default:
        return value;
    }
  }
  // * fetch table data
  const fetchTableData = useCallback(
    async (e) => {
      e?.preventDefault();

      try {
        setTableLoading(true);

        const requestData = {
          fromDate: formatMediaDate(fromDate, "print"),
          toDate: formatMediaDate(toDate, "print"),
          ...(selectedClient ? { clientId: selectedClient } : {}),
          ...(selectedCompanies.length > 0
            ? { companyIds: selectedCompanies.join(",") }
            : {}),
          ...(selectedFetchedHeadline
            ? { headline: String(selectedFetchedHeadline) }
            : {}),
          ...(headlineSummary ? { summary: headlineSummary } : {}),
          ...(allGroupedUnGrouped
            ? { grouped: mapYesNoAllToBinary(allGroupedUnGrouped) }
            : {}),
        };

        const response = await axiosInstance.post(
          `/printOnlineGroupArticles`,
          requestData
        );

        const responseData = response.data.responseData;

        if (response.data.apiStatus.statusCode !== 1) {
          toast("No data found.");
          setTableData([]);
        } else {
          setTableData(responseData.data || []);
        }
      } catch (error) {
        console.error("Error fetching data:", error.message);
      } finally {
        setTableLoading(false);
        setFetchAfterGroup(false);
      }
    },
    [
      setTableLoading,
      allGroupedUnGrouped,
      fromDate,
      toDate,
      headlineSummary,
      selectedClient,
      selectedCompanies,
      setTableData,
      setFetchAfterGroup,
      selectedFetchedHeadline,
    ]
  );

  useEffect(() => {
    if (fetchAfterGroup) {
      fetchTableData(null, null, null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchAfterGroup]);

  // * clear dd filters
  const handleClear = () => {
    setSelectedClient("");
    setSelectedCompanies([]);
    setFromDate(formattedDate);
    setToDate(formattedNextDay);
    setSelectedFetchedHeadline("");
    setHeadlineSummary("");
    setAllGroupedUnGrouped("");
  };
  //   * mui style classes
  const classes = useStyle();
  return (
    <form onSubmit={fetchTableData}>
      <StyledBox>
        <Typography component={"div"}>
          <CustomSingleSelect
            dropdownToggleWidth={250}
            dropdownWidth={250}
            keyId="clientId"
            keyName="clientName"
            options={clientArray}
            title="Client"
            height={35}
            selectedItem={selectedClient}
            setSelectedItem={setSelectedClient}
          />
        </Typography>

        <Typography className="w-[250px]">
          <CustomMultiSelect
            dropdownToggleWidth={250}
            dropdownWidth={250}
            keyId="companyId"
            keyName="companyName"
            options={companyArray}
            selectedItems={selectedCompanies}
            setSelectedItems={setSelectedCompanies}
            title="companies"
            height={35}
          />
        </Typography>
        <BaseDatePicker
          size="small"
          label={"Start Date"}
          onChange={(value) => setFromDate(value)}
          value={fromDate}
        />
        <BaseDatePicker
          size="small"
          label={"End Date"}
          onChange={(value) => setToDate(value)}
          value={toDate}
        />
        <Typography component={"div"}>
          <DebounceSearchHeadline
            fromDate={fromDate}
            toDate={toDate}
            selectedClient={selectedClient}
            selectedCompanies={selectedCompanies}
            selectedFetchedHeadline={selectedFetchedHeadline}
            setSelectedFetchedHeadline={setSelectedFetchedHeadline}
          />
        </Typography>
        <Typography component={"div"}>
          <CustomTextField
            width={200}
            placeholder="Summary"
            type="text"
            value={headlineSummary}
            setValue={setHeadlineSummary}
            isMediumSize
          />
        </Typography>
        <Typography component={"div"}>
          <YesOrNo
            classes={classes}
            mapValue={["Grouped", "Un-grouped", "All"]}
            placeholder="AllGrouped/UnGrouped"
            value={allGroupedUnGrouped}
            setValue={setAllGroupedUnGrouped}
            width={250}
          />
        </Typography>
        <Button
          size="small"
          variant="outlined"
          onClick={handleClear}
          startIcon={<Clear />}
        >
          Clear
        </Button>
        <Button
          size="small"
          variant={tableLoading ? "outlined" : "contained"}
          sx={{ display: "flex", alignItems: "center", gap: 1 }}
          type="submit"
          disabled={tableLoading}
          startIcon={
            tableLoading ? <CircularProgress size={"1em"} /> : <Search />
          }
        >
          Search
        </Button>
      </StyledBox>
    </form>
  );
};

const StyledBox = styled(Box)({
  display: "flex",
  alignItems: "center",
  gap: 5,
  flexWrap: "wrap",
});

FilterComponents.propTypes = {
  setTableData: PropTypes.func.isRequired,
  tableLoading: PropTypes.bool.isRequired,
  setTableLoading: PropTypes.func.isRequired,
  fetchAfterGroup: PropTypes.bool,
  setFetchAfterGroup: PropTypes.func,
};

export default FilterComponents;
