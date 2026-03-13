import { Box, Button, CircularProgress, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { formattedDate, formattedNextDay } from "../../constants/dates";
import CustomMultiSelect from "../../@core/CustomMultiSelect";
import YesOrNo from "../../@core/YesOrNo";
import { makeStyles } from "@mui/styles";
import { timeSlots } from "../../constants/dataArray";
import { format } from "date-fns";
import axiosInstance from "../../../axiosConfig";
import toast from "react-hot-toast";
import { Mail, Search } from "@mui/icons-material";
import useStore from "../../store/store";

const useStyle = makeStyles(() => ({
  dropDowns: {
    height: 25,
    fontSize: "0.8em",
  },
}));

const SearchFilters = () => {
  const classes = useStyle();
  const [clients, setClients] = useState([]);
  const [fromDate, setFromDate] = useState(formattedDate);
  const [fromDateTimeSlot, setFromDateTimeSlot] = useState("00:00");
  const [dateNow, setDateNow] = useState(formattedNextDay);
  const [toDateTimeSlot, setToDateTimeSlot] = useState("00:00");
  const [newsType, setNewsType] = useState([]);

  const [sendLoading, setSendLoading] = useState(false);

  const { fetchClientData, clientData = [] } = useStore();

  useEffect(() => {
    fetchClientData();
  }, [fetchClientData]);

  const handleFormSubmit = async () => {
    try {
      if (!newsType.length || !clients.length) {
        toast.error("Please select clients or entity.");
        return;
      }
      const preparedData = clients.flatMap((client) =>
        newsType.map((screen) => ({
          clientId: client,
          entityType: screen,
          fromDate:
            screen === "online" || screen === "both"
              ? fromDate
              : format(fromDate, "yyyy-MM-dd"),
          toDate:
            screen === "online" || screen === "both"
              ? dateNow
              : format(dateNow, "yyyy-MM-dd"),
        }))
      );
      setSendLoading(true);
      const requests = preparedData.map((item) => {
        const { clientId, entityType, fromDate, toDate } = item;
        const requestData = {
          clientId,
          entityType,
          fromDate,
          toDate,
        };
        return axiosInstance.post("/manualArchiveLog", requestData);
      });
      const responses = await Promise.all(requests);
      const resp = responses[0];

      if (resp) {
        const message = JSON.parse(resp?.data?.response?.body);
        toast.success(message?.message);
        setClients([]);
        setNewsType([]);
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setSendLoading(false);
    }
  };
  return (
    // <form onSubmit={handleFormSubmit}>
    <Box
      sx={{ display: "flex", alignItems: "center", flexWrap: "wrap" }}
      className="gap-1 mt-1"
    >
      <Box>
        <CustomMultiSelect
          dropdownToggleWidth={300}
          dropdownWidth={300}
          keyId="clientId"
          keyName="clientName"
          options={clientData || []}
          title="clients"
          selectedItems={clients}
          setSelectedItems={setClients}
          isIncreased
          height={35}
        />
      </Box>
      <div className="flex items-center gap-1 border border-gray-300 rounded-sm p-[1px]">
        <TextField
          type="datetime-local"
          label="Start Date"
          size="small"
          InputLabelProps={{ style: { fontSize: "0.8em" } }}
          InputProps={{ style: { fontSize: "0.9em" } }}
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
        />

        <YesOrNo
          classes={classes}
          placeholder="00:00"
          mapValue={timeSlots}
          value={fromDateTimeSlot}
          setValue={setFromDateTimeSlot}
          width={120}
        />
      </div>
      <div className="flex items-center gap-1 border border-gray-300 rounded-sm p-[1px]">
        <TextField
          type="datetime-local"
          label="End Date"
          size="small"
          InputLabelProps={{ style: { fontSize: "0.8em" } }}
          InputProps={{ style: { fontSize: "0.9em" } }}
          value={dateNow}
          onChange={(e) => setDateNow(e.target.value)}
        />
        <YesOrNo
          classes={classes}
          placeholder="00:00"
          mapValue={timeSlots}
          value={toDateTimeSlot}
          setValue={setToDateTimeSlot}
          width={120}
        />
      </div>
      <div className="w-[200px]">
        <CustomMultiSelect
          dropdownToggleWidth={200}
          dropdownWidth={200}
          keyId="id"
          keyName="name"
          options={[
            { id: "print", name: "Print" },
            { id: "online", name: "Online" },
            { id: "both", name: "Combine" },
          ]}
          selectedItems={newsType}
          setSelectedItems={setNewsType}
          title="NewsType"
          height={35}
        />
      </div>

      <Button variant="outlined" size="small" startIcon={<Search />}>
        Search
      </Button>
      <Button
        variant="outlined"
        size="small"
        onClick={handleFormSubmit}
        sx={{ display: "flex", alignItems: "center", gap: 1 }}
        startIcon={<Mail />}
      >
        {sendLoading && <CircularProgress size={"1em"} />}
        Send Mail
      </Button>
    </Box>
    // </form>
  );
};

export default SearchFilters;
