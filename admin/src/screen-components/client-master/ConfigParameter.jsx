import { Fragment, useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Select,
  MenuItem,
  Box,
  Paper,
  CircularProgress,
} from "@mui/material";
import { styled } from "@mui/system";
import ComponentsHeader from "./ComponentsHeader";
import axiosInstance from "../../../axiosConfig";
import toast from "react-hot-toast";
import PropTypes from "prop-types";
import UploadLogo from "./config-parameter/UploadLogo";

const StyledTableCell = styled(TableCell)({
  fontWeight: "bold",
});

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  "&:nth-of-type(odd)": {
    backgroundColor: theme.palette.action.hover,
  },
}));

const ConfigParameter = ({ clientId, setGlobalTabValue }) => {
  const [configData, setConfigData] = useState([]);
  const [initialConfigData, setInitialConfigData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [logoUrl, setLogoUrl] = useState("");

  const handleChange = (id, value) => {
    setConfigData((prevData) =>
      prevData.map((item) => (item.id === id ? { ...item, value } : item)),
    );
  };

  const fetchSectionDetails = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(
        `/configParams?clientId=${clientId}`,
      );

      const mailerInfo = response.data.responseData.data.mailerInfo;
      setLogoUrl(response.data.responseData.data?.logoUrl);

      const configParameters = [
        {
          id: 0,
          name: "Show Top Center Logo",
          key: "showTopCenterLogo", // Added key
          type: "select",
          value: mailerInfo.showTopCenterLogo === "Y" ? "YES" : "NO",
        },
        {
          id: 1,
          name: "Show Left Logo",
          key: "showMailerLeftLogo", // Added key
          type: "select",
          value: mailerInfo.showMailerLeftLogo === "Y" ? "YES" : "NO",
        },
        {
          id: 2,
          name: "Show Right Logo",
          key: "showMailerRightLogo", // Added key
          type: "select",
          value: mailerInfo.showMailerRightLogo === "Y" ? "YES" : "NO",
        },
        {
          id: 3,
          name: "Show Unsubscribe",
          key: "showUnsubscribe", // Added key
          type: "select",
          value: mailerInfo.showUnsubscribe === "Y" ? "YES" : "NO",
        },
        {
          id: 4,
          name: "Show Table Print Count",
          key: "showTablePrintCount",
          type: "select",
          value: mailerInfo.showTablePrintCount === "Y" ? "YES" : "NO",
        },
        {
          id: 5,
          name: "Show Table PrintSOV Count",
          key: "showTablePrintSovCount",
          type: "select",
          value: mailerInfo.showTablePrintSovCount === "Y" ? "YES" : "NO",
        },
        {
          id: 6,
          name: "Show Table Online Count",
          key: "showTableOnlineCount",
          type: "select",
          value: mailerInfo.showTableOnlineCount === "Y" ? "YES" : "NO",
        },
        {
          id: 7,
          name: "Show Table OnlineSOV Count",
          key: "showTableOnlineSovCount",
          type: "select",
          value: mailerInfo.showTableOnlineSovCount === "Y" ? "YES" : "NO",
        },
        {
          id: 8,
          name: "Show Mailer Title",
          key: "showMailerTitle",
          type: "select",
          value: mailerInfo.showMailerTitle === "Y" ? "YES" : "NO",
        },
        {
          id: 9,
          name: "Show Mailer Subtitle",
          key: "showMailerSubtitle",
          type: "select",
          value: mailerInfo.showMailerSubtitle === "Y" ? "YES" : "NO",
        },
        {
          id: 10,
          name: "Show Bottom Logo",
          key: "showMailerBottomLogo",
          type: "select",
          value: mailerInfo.showMailerBottomLogo === "Y" ? "YES" : "NO",
        },
        {
          id: 10,
          name: "Show Bottom Logo",
          key: "showMailerBottomLogo",
          type: "select",
          value: mailerInfo.showMailerBottomLogo === "Y" ? "YES" : "NO",
        },
        {
          id: 11,
          name: "Show Company On Top Of Table",
          key: "showCompanyOnTopTable",
          type: "select",
          value: mailerInfo.showCompanyOnTopTable === "Y" ? "YES" : "NO",
        },
        {
          id: 12,
          name: "Show Company In Table",
          key: "showCompanyInTable",
          type: "select",
          value: mailerInfo.showCompanyInTable === "Y" ? "YES" : "NO",
        },
        {
          id: 13,
          name: "Show Subtitle With Date Range",
          key: "showSubTitleWithDateRange",
          type: "select",
          value: mailerInfo.showSubTitleWithDateRange === "Y" ? "YES" : "NO",
        },
        {
          id: 14,
          name: "Show Subtitle With Date",
          key: "showSubTitleWithDate",
          type: "select",
          value: mailerInfo.showSubTitleWithDate === "Y" ? "YES" : "NO",
        },
        {
          id: 15,
          name: "Show Editions in Publication",
          key: "showEditionsInPublication",
          type: "select",
          value: mailerInfo.showEditionsInPublication === "Y" ? "YES" : "NO",
        },
        {
          id: 16,
          name: "Show Publication Column",
          key: "showPublicationColumn",
          type: "select",
          value: mailerInfo.showPublicationColumn === "Y" ? "YES" : "NO",
        },
        {
          id: 17,
          name: "Show Details Column",
          key: "showDetailsColumn",
          type: "select",
          value: mailerInfo.showDetailsColumn === "Y" ? "YES" : "NO",
        },
        {
          id: 18,
          name: "Show Edition Column",
          key: "showEditionColumn",
          type: "select",
          value: mailerInfo.showEditionColumn === "Y" ? "YES" : "NO",
        },
        {
          id: 19,
          name: "Show Journalist Column",
          key: "showJournalistColumn",
          type: "select",
          value: mailerInfo.showJournalistColumn === "Y" ? "YES" : "NO",
        },
        {
          id: 20,
          name: "Show Page Number Column",
          key: "showPageNumberColumn",
          type: "select",
          value: mailerInfo.showPageNumberColumn === "Y" ? "YES" : "NO",
        },
        {
          id: 21,
          name: "Show Media Type",
          key: "showMediaType",
          type: "select",
          value: mailerInfo.showMediaType === "Y" ? "YES" : "NO",
        },
        {
          id: 21,
          name: "Show ClientName as Title",
          key: "showClientNameAsTitle",
          type: "select",
          value: mailerInfo.showClientNameAsTitle === "Y" ? "YES" : "NO",
        },
        {
          id: 22,
          name: "Show Mailer Table",
          key: "showMailerTable",
          type: "select",
          value: mailerInfo.showMailerTable === "Y" ? "YES" : "NO",
        },
        {
          id: 23,
          name: "Fallback Summary",
          key: "fallBackSummary",
          type: "select",
          value: mailerInfo.fallBackSummary === "Y" ? "YES" : "NO",
        },
      ];

      setInitialConfigData(configParameters);
      setConfigData(configParameters);
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (clientId) {
      fetchSectionDetails();
    }
  }, [clientId]);

  const getUpdatedFields = () => {
    return configData.reduce((updatedFields, current) => {
      const initial = initialConfigData.find((item) => item.id === current.id);
      if (initial && initial.value !== current.value) {
        const fieldKey = current.key || current.name;
        updatedFields[fieldKey] = current.value === "YES" ? "Y" : "N";
      }

      return updatedFields;
    }, {});
  };

  const updateConfigParameter = async () => {
    try {
      setUpdateLoading(true);

      const updatedFields = getUpdatedFields();
      if (Object.keys(updatedFields).length === 0) {
        setGlobalTabValue(3);
        console.log("No changes detected.");
        return;
      }

      const requestData = {
        clientId,
        mailerInfo: updatedFields,
      };

      const response = await axiosInstance.post(
        `/updateConfigParams`,
        requestData,
      );
      if (response.data.processStatus.statusCode === 1) {
        toast.success(response.data.processStatus.message);
        fetchSectionDetails();
        setGlobalTabValue(3);
      } else {
        toast.error(response.data.processStatus.message);
      }
    } catch (error) {
      toast.error("Failed to update configuration.");
    } finally {
      setUpdateLoading(false);
    }
  };

  return (
    <Box
      p={2}
      display={"flex"}
      flexDirection={"column"}
      justifyContent={"center"}
      alignItems={"center"}
    >
      <Box width={600}>
        <ComponentsHeader
          title="Config Parameter"
          loading={updateLoading}
          onSave={updateConfigParameter}
        />
      </Box>

      {loading ? (
        <Box
          sx={{
            height: "100%",
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CircularProgress />
        </Box>
      ) : (
        <Fragment>
          <UploadLogo
            clientId={clientId}
            logoUrl={logoUrl}
            fetchData={fetchSectionDetails}
          />
          <TableContainer component={Paper} sx={{ width: "100%" }}>
            <Table size="small" aria-label="config parameter table">
              <TableHead>
                <TableRow>
                  <StyledTableCell>Config Parameter</StyledTableCell>
                  <StyledTableCell>Value</StyledTableCell>
                  <StyledTableCell>Config Parameter</StyledTableCell>
                  <StyledTableCell>Value</StyledTableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {Array.from({ length: Math.ceil(configData.length / 2) }).map(
                  (_, index) => {
                    const first = configData[index * 2];
                    const second = configData[index * 2 + 1];

                    return (
                      <StyledTableRow key={first.id}>
                        {/* First config pair */}
                        <StyledTableCell>{first.name}</StyledTableCell>
                        <TableCell>
                          {first.type === "select" ? (
                            <Select
                              value={first.value}
                              onChange={(e) =>
                                handleChange(first.id, e.target.value)
                              }
                              fullWidth
                              size="small"
                              variant="outlined"
                              style={{ fontSize: "0.9em" }}
                            >
                              <MenuItem value="YES" sx={{ fontSize: "0.9em" }}>
                                YES
                              </MenuItem>
                              <MenuItem value="NO" sx={{ fontSize: "0.9em" }}>
                                NO
                              </MenuItem>
                            </Select>
                          ) : (
                            <TextField
                              value={first.value}
                              onChange={(e) =>
                                handleChange(first.id, e.target.value)
                              }
                              fullWidth
                              size="small"
                              variant="outlined"
                              inputProps={{
                                style: {
                                  height: 25,
                                  fontSize: "0.9em",
                                },
                              }}
                            />
                          )}
                        </TableCell>

                        {/* Second config pair (optional) */}
                        {second ? (
                          <>
                            <StyledTableCell>{second.name}</StyledTableCell>
                            <TableCell>
                              {second.type === "select" ? (
                                <Select
                                  value={second.value}
                                  onChange={(e) =>
                                    handleChange(second.id, e.target.value)
                                  }
                                  fullWidth
                                  size="small"
                                  variant="outlined"
                                  style={{ fontSize: "0.9em" }}
                                >
                                  <MenuItem
                                    value="YES"
                                    sx={{ fontSize: "0.9em" }}
                                  >
                                    YES
                                  </MenuItem>
                                  <MenuItem
                                    value="NO"
                                    sx={{ fontSize: "0.9em" }}
                                  >
                                    NO
                                  </MenuItem>
                                </Select>
                              ) : (
                                <TextField
                                  value={second.value}
                                  onChange={(e) =>
                                    handleChange(second.id, e.target.value)
                                  }
                                  fullWidth
                                  size="small"
                                  variant="outlined"
                                  inputProps={{
                                    style: {
                                      height: 25,
                                      fontSize: "0.9em",
                                    },
                                  }}
                                />
                              )}
                            </TableCell>
                          </>
                        ) : (
                          <>
                            <StyledTableCell />
                            <TableCell />
                          </>
                        )}
                      </StyledTableRow>
                    );
                  },
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Fragment>
      )}
    </Box>
  );
};

ConfigParameter.propTypes = {
  clientId: PropTypes.string.isRequired,
};
export default ConfigParameter;
