import { useEffect, useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import toast from "react-hot-toast";
import PropTypes from "prop-types";
import CustomSingleSelect from "../../@core/CustomSingleSelect2";
import useFetchMongoData from "../../hooks/useFetchMongoData";
import axiosInstance from "../../../axiosConfig";
import LinearIndeterminate from "../../@core/LinearProgressBar";
import { getSocialMediaFromTabValue } from "./getSocialMediaFromTabValue";

const ActionBar = ({ selectedRow, fromWhere, query, tabValue }) => {
  const [client, setClient] = useState("");
  const [company, setCompany] = useState("");
  const { data: clientData, loading: clientLoading } =
    useFetchMongoData("/common/clientList");
  const { data: companyData, loading: companyLoading } = useFetchMongoData(
    `/common/companyList?clientId=${
      fromWhere === "Edit" ? selectedRow?.clientId : client
    }`
  );

  const clients = clientData?.responseData?.data || [];
  const companies = companyData?.responseData?.data?.result || [];

  useEffect(() => {
    if (selectedRow && fromWhere === "Edit") {
      setClient(selectedRow?.clientId || "");
    }
  }, [selectedRow, fromWhere]);

  // get full client
  function getFullClient(clientId) {
    const client = clients.find((c) => c.clientId === clientId);
    return client;
  }
  function getFullCompany(companyId) {
    const company = companies.find((c) => c.companyId === companyId);
    return company;
  }

  // * add or update query
  const addOrUpdateQuery = async () => {
    try {
      const fullClient = getFullClient(client);
      const fullCompany = getFullCompany(company);
      const requestData = {
        query,
        companyId: fullCompany?.companyId,
        companyName: fullCompany?.companyName,
        clientId: fullClient?.clientId,
        clientName: fullClient?.clientName,
        type: getSocialMediaFromTabValue(tabValue),
      };
      const response = await axiosInstance.post(`/addQuery`, requestData);
      console.log(response);
    } catch (error) {
      toast.error("Error while accepting query.");
    }
  };

  return (
    <>
      {(clientLoading || companyLoading) && <LinearIndeterminate />}

      <Box sx={{ display: "flex", gap: 1, py: 1 }}>
        {/* show when modal is for add */}
        <Typography
          component={selectedRow ? "button" : "div"}
          disabled={selectedRow}
        >
          <CustomSingleSelect
            dropdownToggleWidth={250}
            dropdownWidth={250}
            keyId="clientId"
            keyName="clientName"
            options={clients}
            title="Client"
            height={35}
            selectedItem={client}
            setSelectedItem={setClient}
          />
        </Typography>
        <Typography component={"div"}>
          <CustomSingleSelect
            dropdownToggleWidth={250}
            dropdownWidth={250}
            keyId="companyId"
            keyName="companyName"
            options={client ? companies : []}
            title="Company"
            height={35}
            selectedItem={company}
            setSelectedItem={setCompany}
          />
        </Typography>

        {/* query related only */}
        <Button size="small" variant="outlined" onClick={addOrUpdateQuery}>
          ADD Query
        </Button>
      </Box>
    </>
  );
};

ActionBar.propTypes = {
  selectedRow: PropTypes.object,
  fromWhere: PropTypes.string.isRequired,
  query: PropTypes.string,
  tabValue: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

ActionBar.defaultProps = {
  selectedRow: null,
  query: "",
  tabValue: 0,
};
export default ActionBar;
