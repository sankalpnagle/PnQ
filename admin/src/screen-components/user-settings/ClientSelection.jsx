import { Box, Button, Tooltip } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import useFetchMongoData from "../../hooks/useFetchMongoData";
import CloseIcon from "@mui/icons-material/Close";
import LinearIndeterminate from "../../@core/LinearProgressBar";
import CustomSingleSelect from "../../@core/CustomSingleSelect2";

const ClientSelection = () => {
  const [selectedClient, setSelectedClient] = useState("");

  const { data, loading } = useFetchMongoData("/common/clientList");
  const clientArray = useMemo(() => {
    return data?.responseData?.data || [];
  }, [data]);

  //   * fetch select client if present
  useEffect(() => {
    const client = JSON.parse(localStorage.getItem("my-client"));
    if (client) {
      setSelectedClient(client?.clientId);
    }
  }, []);
  const handleChange = (selectedValue) => {
    const fullClient = clientArray.find(
      (client) => client.clientId === selectedValue
    );
    localStorage.setItem("my-client", JSON.stringify(fullClient));
    setSelectedClient(selectedValue);
  };
  const handleClear = () => {
    localStorage.removeItem("my-client");
    setSelectedClient("");
  };
  return (
    <Box width={"100%"}>
      {loading && <LinearIndeterminate />}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          margin: 5,
        }}
      >
        <CustomSingleSelect
          keyId="clientId"
          keyName="clientName"
          options={clientArray}
          title="Client"
          dropdownToggleWidth={500}
          dropdownWidth={500}
          selectedItem={selectedClient}
          setSelectedItem={handleChange}
        />
        <Tooltip title="Clear Selection">
          <Button variant="outlined" color="primary" onClick={handleClear}>
            <CloseIcon />
          </Button>
        </Tooltip>
      </Box>
    </Box>
  );
};

export default ClientSelection;
