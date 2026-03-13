/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState, useMemo } from "react";
import usePermissions from "../../hooks/usePermissions";
import { permissionYesNoToBool } from "../../utils/permissionYesNoToBool";
import {
  Box,
  MenuItem,
  FormControl,
  Select,
  Typography,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  TableSortLabel,
  Alert,
} from "@mui/material";
import axiosInstance from "../../../axiosConfig";
import useFetchMongoData from "../../hooks/useFetchMongoData";
import toast from "react-hot-toast";
import { format, parseISO } from "date-fns";
import AddGridModal from "./companyBasket/addGridModal";
import PropTypes from "prop-types";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import getSubscriptionAlert from "../../utils/getSubscriptionAlert";

const CompanyBasket = ({ clientId, setSelectedMainTab, subscriptionEndDate }) => {
  const subscriptionAlert = getSubscriptionAlert(subscriptionEndDate);
  const [modifiedData, setModifiedData] = useState([]);
  const [clientBasketData, setClientBasketData] = useState([]);
  const [clientBasketLoading, setClientBasketLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [openAdd, setOpenAdd] = useState(false);
  const [sortConfig, setSortConfig] = useState({
    field: "companyName",
    direction: "asc",
  });

  const { buttonsPermission } = usePermissions("ClientMaster");

  const hasExportPermission = useMemo(() => {
    if (!buttonsPermission) return false;

    // Check if buttonsPermission is array (new format) or object (old format)
    if (Array.isArray(buttonsPermission)) {
      // Look for a tool/button with name/id related to Export
      const exportBtn = buttonsPermission.find(
        (btn) =>
          btn.toolName === "ExportCompanyBasketData" ||
          btn.toolName === "Export" ||
          btn.toolId === "export" ||
          btn.buttonId === "export"
      );
      return exportBtn ? exportBtn.permission : false;
    }

    // Default object check
    return (
      permissionYesNoToBool(buttonsPermission?.export) ||
      permissionYesNoToBool(buttonsPermission?.exportData)
    );
  }, [buttonsPermission]);

  const { data: sectionData } = useFetchMongoData(
    `mailSectionDDL?clientId=${clientId}`
  );

  const sectionDataArray = sectionData?.responseData?.data || [];
  const getMailSectionName = (id) => {
    const found = sectionDataArray.find(
      (item) => String(item.mailSectionId) === String(id)
    );
    return found?.mailSection || "";
  };

  // Fetch client basket data
  const fetchClientBasketData = async () => {
    try {
      setClientBasketLoading(true);
      const response = await axiosInstance.get(
        `/clientBasket?clientId=${clientId}`
      );
      setClientBasketData(response.data.responseData.data || []);
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setClientBasketLoading(false);
    }
  };

  useEffect(() => {
    fetchClientBasketData();
  }, []);
  const handleSort = (field) => {
    setSortConfig((prev) => {
      if (prev.field === field) {
        return {
          field,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      return { field, direction: "asc" };
    });
  };

  const sortedClientBasketData = [...clientBasketData].sort((a, b) => {
    const { field, direction } = sortConfig;
    if (!field) return 0;

    const dir = direction === "asc" ? 1 : -1;

    const getValue = (row) => {
      switch (field) {
        case "companyName":
          return row.companyName || "";
        case "fromDate":
          return row.fromDate ? new Date(row.fromDate).getTime() : 0;
        case "toDate":
          return row.toDate ? new Date(row.toDate).getTime() : 0;
        case "emailPriority":
          return row.emailPriority
            ? Number(row.emailPriority) || Number.MAX_SAFE_INTEGER
            : Number.MAX_SAFE_INTEGER;
        case "mailSectionId":
          return getMailSectionName(row.mailSectionId);
        case "isActive":
          return row.isActive || "";
        default:
          return "";
      }
    };

    const aVal = getValue(a);
    const bVal = getValue(b);

    if (aVal < bVal) return -1 * dir;
    if (aVal > bVal) return 1 * dir;
    return 0;
  });

  const handleChange = (id, field, value) => {
    setClientBasketData((prev) => {
      return prev.map((item) =>
        item.companyId === id ? { ...item, [field]: value } : item
      );
    });

    setModifiedData((prev) => {
      const existingIndex = prev.findIndex((item) => item.companyId === id);

      if (existingIndex >= 0) {
        const updatedData = [...prev];
        updatedData[existingIndex] = {
          ...updatedData[existingIndex],
          [field]: value,
        };
        return updatedData;
      } else {
        return [...prev, { companyId: id, [field]: value }];
      }
    });
  };

  const handleUpdate = async () => {
    try {
      setUpdateLoading(true);
      if (!modifiedData.length) {
        console.log("No data to update");
        setSelectedMainTab("Online Publications");
        return;
      }

      const formattedData = modifiedData.map((item) => ({
        ...item,
        fromDate: item.fromDate
          ? format(parseISO(item.fromDate), "yyyy-MM-dd HH:mm:ss")
          : undefined,
        toDate: item.toDate
          ? format(parseISO(item.toDate), "yyyy-MM-dd HH:mm:ss")
          : undefined,
      }));

      const requestData = {
        clientId,
        clientBasket: formattedData,
      };
      const response = await axiosInstance.post(
        `/updateClientBasket`,
        requestData
      );

      if (response.data.processStatus.statusCode === 1) {
        const status = response.data.processStatus.result.success[0]?.message;
        toast.success(status);
        setModifiedData([]);
        fetchClientBasketData();
      } else {
        toast.error(response.data.processStatus.result.error[0].message);
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (!sortedClientBasketData.length) {
      toast.error("No data to export");
      return;
    }

    const headers = [
      "Company Name",
      "From Date",
      "To Date",
      "Sort Order",
      "Mail Section",
      "Active",
    ];

    const csvRows = [headers.join(",")];

    sortedClientBasketData.forEach((row) => {
      const values = [
        `"${row.companyName || ""}"`,
        `"${row.fromDate || ""}"`,
        `"${row.toDate || ""}"`,
        `"${row.emailPriority || ""}"`,
        `"${getMailSectionName(row.mailSectionId) || ""}"`,
        `"${row.isActive === "Y" ? "Yes" : "No"}"`,
      ];
      csvRows.push(values.join(","));
    });

    const csvString = csvRows.join("\n");
    const blob = new Blob([csvString], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `company_basket_${clientId}_${format(
      new Date(),
      "yyyyMMddHHmm"
    )}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Box>
      {subscriptionAlert && (
        <Alert
          severity={subscriptionAlert.severity}
          icon={
            subscriptionAlert.severity === "error" ? (
              <ErrorOutlineIcon fontSize="small" />
            ) : (
              <WarningAmberIcon fontSize="small" />
            )
          }
          sx={{
            mb: 0.5,
            borderLeft: `4px solid ${subscriptionAlert.color}`,
            backgroundColor: subscriptionAlert.bg,
            "& .MuiAlert-icon": {
              color: subscriptionAlert.color,
            },
            "& .MuiAlert-message": {
              fontWeight: 600,
              fontSize: "0.85rem",
              color: subscriptionAlert.color,
            },
          }}
        >
          {subscriptionAlert.text}
        </Alert>
      )}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          border: "1px solid #ddd",
          p: 1,
          borderRadius: "3px",
          my: 0.5,
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
          transition: "all 0.3s ease-in-out",
          "&:hover": {
            boxShadow: "0 6px 12px rgba(0, 0, 0, 0.2)",
            borderColor: "primary.main",
          },
        }}
      >
        <Typography>Add Edit Company Basket</Typography>
        <Typography component={"div"} sx={{ display: "flex", gap: 0.5 }}>
          {hasExportPermission && (
            <Button size="small" variant="outlined" onClick={handleExportCSV}>
              Export Data
            </Button>
          )}
          <Button
            size="small"
            variant="outlined"
            onClick={() => setOpenAdd((prev) => !prev)}
          >
            Add / Remove
          </Button>
          <Button
            size="small"
            variant={updateLoading ? "outlined" : "contained"}
            onClick={handleUpdate}
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
          >
            {updateLoading && <CircularProgress size={"1em"} />}
            Save
          </Button>
        </Typography>
      </Box>
      {clientBasketLoading ? (
        <Box display={"flex"} alignItems={"center"} justifyContent={"center"}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper} sx={{ maxHeight: "80vh" }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ padding: "4px 8px" }}>
                  <TableSortLabel
                    active={sortConfig.field === "companyName"}
                    direction={
                      sortConfig.field === "companyName"
                        ? sortConfig.direction
                        : "asc"
                    }
                    onClick={() => handleSort("companyName")}
                  >
                    Company Name
                  </TableSortLabel>
                </TableCell>
                <TableCell sx={{ padding: "4px 8px" }}>
                  <TableSortLabel
                    active={sortConfig.field === "fromDate"}
                    direction={
                      sortConfig.field === "fromDate"
                        ? sortConfig.direction
                        : "asc"
                    }
                    onClick={() => handleSort("fromDate")}
                  >
                    From Date
                  </TableSortLabel>
                </TableCell>
                <TableCell sx={{ padding: "4px 8px" }}>
                  <TableSortLabel
                    active={sortConfig.field === "toDate"}
                    direction={
                      sortConfig.field === "toDate"
                        ? sortConfig.direction
                        : "asc"
                    }
                    onClick={() => handleSort("toDate")}
                  >
                    To Date
                  </TableSortLabel>
                </TableCell>
                <TableCell sx={{ padding: "4px 8px" }}>
                  <TableSortLabel
                    active={sortConfig.field === "emailPriority"}
                    direction={
                      sortConfig.field === "emailPriority"
                        ? sortConfig.direction
                        : "asc"
                    }
                    onClick={() => handleSort("emailPriority")}
                  >
                    Sort Order
                  </TableSortLabel>
                </TableCell>
                <TableCell sx={{ padding: "4px 8px" }}>
                  <TableSortLabel
                    active={sortConfig.field === "mailSectionId"}
                    direction={
                      sortConfig.field === "mailSectionId"
                        ? sortConfig.direction
                        : "asc"
                    }
                    onClick={() => handleSort("mailSectionId")}
                  >
                    Mail Section
                  </TableSortLabel>
                </TableCell>
                <TableCell sx={{ padding: "4px 8px" }}>
                  <TableSortLabel
                    active={sortConfig.field === "isActive"}
                    direction={
                      sortConfig.field === "isActive"
                        ? sortConfig.direction
                        : "asc"
                    }
                    onClick={() => handleSort("isActive")}
                  >
                    Active
                  </TableSortLabel>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedClientBasketData.map((row, index) => (
                <TableRow key={index}>
                  <TableCell sx={{ padding: "4px 8px", fontSize: "0.9em" }}>
                    {row.companyName}
                  </TableCell>
                  <TableCell sx={{ padding: "4px 8px" }}>
                    <TextField
                      type="datetime-local"
                      size="small"
                      value={row?.fromDate || ""}
                      onChange={(e) =>
                        handleChange(row.companyId, "fromDate", e.target.value)
                      }
                      InputProps={{
                        style: { height: 25, fontSize: "0.9em", width: 200 },
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ padding: "4px 8px" }}>
                    <TextField
                      type="datetime-local"
                      size="small"
                      value={row?.toDate || ""}
                      onChange={(e) =>
                        handleChange(row.companyId, "toDate", e.target.value)
                      }
                      InputProps={{
                        style: { height: 25, fontSize: "0.9em", width: 200 },
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ padding: "4px 8px" }}>
                    <TextField
                      size="small"
                      value={row.emailPriority || ""}
                      onChange={(e) =>
                        handleChange(
                          row.companyId,
                          "emailPriority",
                          e.target.value
                        )
                      }
                      InputProps={{
                        style: { height: 25, fontSize: "0.9em" },
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ padding: "4px 8px" }}>
                    <FormControl fullWidth>
                      <Select
                        value={row.mailSectionId || ""}
                        onChange={(e) =>
                          handleChange(
                            row.companyId,
                            "mailSectionId",
                            e.target.value
                          )
                        }
                        size="small"
                        sx={{ height: 25, fontSize: "0.9em" }}
                      >
                        {sectionDataArray.map((item, index) => (
                          <MenuItem
                            value={item.mailSectionId}
                            key={index}
                            sx={{ height: 25, fontSize: "0.9em" }}
                          >
                            {item.mailSection}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </TableCell>
                  <TableCell sx={{ padding: "4px 8px" }}>
                    <FormControl fullWidth>
                      <Select
                        value={row.isActive || ""}
                        onChange={(e) =>
                          handleChange(
                            row.companyId,
                            "isActive",
                            e.target.value
                          )
                        }
                        size="small"
                        sx={{ height: 25, fontSize: "0.9em" }}
                      >
                        <MenuItem value="Y" sx={{ fontSize: "0.9em" }}>
                          Yes
                        </MenuItem>
                        <MenuItem value="N" sx={{ fontSize: "0.9em" }}>
                          No
                        </MenuItem>
                      </Select>
                    </FormControl>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      <AddGridModal
        open={openAdd}
        usedRows={clientBasketData}
        handleClose={() => setOpenAdd((prev) => !prev)}
        clientId={clientId}
        handleFetchMainData={fetchClientBasketData}
      />
    </Box>
  );
};

CompanyBasket.propTypes = {
  clientId: PropTypes.string.isRequired,
  setSelectedMainTab: PropTypes.func.isRequired,
  subscriptionEndDate: PropTypes.string,
};
export default CompanyBasket;
