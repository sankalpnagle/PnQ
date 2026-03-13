import { useEffect, useMemo, useState } from "react";
import { format, subDays } from "date-fns";
import PropTypes from "prop-types";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  MenuItem,
  Select,
  CircularProgress,
  Button,
} from "@mui/material";
import { styled } from "@mui/system";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import ThumbUpAltOutlinedIcon from "@mui/icons-material/ThumbUpAltOutlined";
import ComponentsHeader from "./ComponentsHeader";
import { makeStyles } from "@mui/styles";
import toast from "react-hot-toast";
import useFetchMongoData from "../../hooks/useFetchMongoData";
import AddColumns from "./mailerColumns/AddColumns";
import {
  getClientMailerConfig,
  updateClientMailerConfig,
} from "../../api/clientmaster/clientConfig";
import MailPreviewDialog from "./MailPreviewDialog";

const useStyle = makeStyles(() => ({
  dropDowns: {
    // height: 25,
  },
}));

const StyledTableContainer = styled(TableContainer)({
  borderRadius: "8px",
  boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
});

const StyledTableRow = styled(TableRow)(({ theme }) => ({
  "&:nth-of-type(even)": {
    backgroundColor: theme.palette.action.hover,
  },
  "&:hover": {
    backgroundColor: theme.palette.action.selected,
  },
}));

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  padding: "8px 16px",
  fontSize: "0.875rem",
  borderBottom: `1px solid ${theme.palette.divider}`,
  textAlign: "left",
}));

const StyledTableHeadCell = styled(TableCell)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.common.white,
  fontWeight: "bold",
  borderBottom: `2px solid ${theme.palette.primary.dark}`,
  padding: "10px 16px",
  textAlign: "left",
  minWidth: 150,
}));

const MailerConfigure = ({ clientId, setSelectedMainTab }) => {
  const classes = useStyle();

  const [initialState, setInitialState] = useState([]);
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  // Generate date range: 2 days ago (00:00:00) to today (23:59:59)
  const { previewFromDate, previewToDate } = useMemo(() => {
    const today = new Date();
    const twoDaysAgo = subDays(today, 2);
    return {
      previewFromDate: format(twoDaysAgo, "yyyy-MM-dd") + " 00:00:00",
      previewToDate: format(today, "yyyy-MM-dd") + " 23:59:59",
    };
  }, []);
  const fetchMailerConfigure = async () => {
    try {
      setLoading(true);
      const response = await getClientMailerConfig(clientId);
      let localData = response.data.responseData.data || [];
      setTableData(localData);
      setInitialState(localData);
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMailerConfigure();
  }, [clientId]);

  const { data: fontData } = useFetchMongoData("fontsDDL");
  const fontsArray = fontData?.responseData?.data?.feildList || [];

  const handleCheckboxChange = (id, value) => {
    setTableData((prev) =>
      prev.map((row) =>
        row.fieldId === id ? { ...row, isActive: value } : row,
      ),
    );
  };

  const handleFontChange = (id, value) => {
    setTableData((prev) =>
      prev.map((row) => (row.fieldId === id ? { ...row, fontId: value } : row)),
    );
  };

  const handleFontSizeChange = (id, value) => {
    setTableData((prev) =>
      prev.map((row) =>
        row.fieldId === id ? { ...row, fontSize: value } : row,
      ),
    );
  };

  const handleColorChange = (id, value) => {
    setTableData((prev) =>
      prev.map((row) =>
        row.fieldId === id ? { ...row, fontColor: value } : row,
      ),
    );
  };

  const updateMailerConfigure = async () => {
    const updatedData = tableData.filter(
      (row, index) =>
        row.isActive !== initialState[index].isActive ||
        row.fontId !== initialState[index].fontId ||
        row.fontSize !== initialState[index].fontSize ||
        row.fontColor !== initialState[index].fontColor,
    );
    if (updatedData.length === 0) {
      setSelectedMainTab("Email Details");
      return;
    }
    try {
      setUpdateLoading(true);
      const requestData = {
        configName: "default",
        clientId,
        conFig: updatedData,
      };
      const response = await updateClientMailerConfig(requestData);
      if (response.data.processStatus.statusCode === 1) {
        let success = "Mailer Configure updated successfully.";
        toast.success(success);
        fetchMailerConfigure();
      } else {
        toast.error("Something went wrong.");
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setUpdateLoading(false);
    }
  };

  let activeColumns = tableData.map((row) => row.fieldId) || [];

  return (
    <Box sx={{ p: 4 }}>
      <ComponentsHeader
        title="Mailer Configuration"
        loading={updateLoading}
        onSave={updateMailerConfigure}
        extraActions={
          <Button
            size="small"
            variant="outlined"
            onClick={() => setPreviewOpen(true)}
            startIcon={<VisibilityOutlinedIcon sx={{ fontSize: "1rem" }} />}
            sx={{
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.8rem",
              px: 2,
              borderRadius: "6px",
            }}
          >
            Mail Preview
          </Button>
        }
      />
      <Box sx={{ my: 0.5 }}>
        <AddColumns
          clientId={clientId}
          activeColumns={tableData}
          fetchMailerColumns={fetchMailerConfigure}
        />
      </Box>
      <StyledTableContainer sx={{ width: "100%" }}>
        {loading ? (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CircularProgress />
          </Box>
        ) : (
          <Table>
            <TableHead>
              <TableRow>
                <StyledTableHeadCell>Select</StyledTableHeadCell>
                <StyledTableHeadCell>Field Name</StyledTableHeadCell>
                <StyledTableHeadCell>Font Name</StyledTableHeadCell>
                <StyledTableHeadCell>Font Size</StyledTableHeadCell>
                <StyledTableHeadCell>Font Color</StyledTableHeadCell>
                <StyledTableHeadCell>How I look?</StyledTableHeadCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {tableData.map((row) => (
                <StyledTableRow key={row.fieldId}>
                  <StyledTableCell sx={{ width: 50 }}>
                    <Select
                      value={row?.isActive}
                      onChange={(e) =>
                        handleCheckboxChange(row.fieldId, e.target.value)
                      }
                      sx={{ fontSize: "0.9em" }}
                      className={classes.dropDowns}
                      size="small"
                    >
                      <MenuItem value="Y" sx={{ fontSize: "0.9em" }}>
                        Yes
                      </MenuItem>
                      <MenuItem value="N" sx={{ fontSize: "0.9em" }}>
                        No
                      </MenuItem>
                    </Select>
                  </StyledTableCell>
                  <StyledTableCell
                    sx={{
                      width: 250,
                      fontFamily: fontsArray[row?.fontId]?.name,
                    }}
                  >
                    {row.fieldName}
                  </StyledTableCell>
                  <StyledTableCell sx={{ width: 250 }}>
                    <Select
                      value={row.fontId}
                      onChange={(e) =>
                        handleFontChange(row.fieldId, e.target.value)
                      }
                      variant="outlined"
                      size="small"
                      fullWidth
                      className={classes.dropDowns}
                      sx={{ fontFamily: row.fontName, fontSize: "0.9em" }}
                      MenuProps={{
                        PaperProps: {
                          style: {
                            maxHeight: 250,
                          },
                        },
                      }}
                    >
                      {fontsArray.map((font) => (
                        <MenuItem
                          key={font.id}
                          value={font.id}
                          style={{ fontFamily: font.name, fontSize: "0.9em" }}
                        >
                          {font.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </StyledTableCell>
                  <StyledTableCell sx={{ width: 250 }}>
                    <TextField
                      type="number"
                      value={row.fontSize}
                      onChange={(e) =>
                        handleFontSizeChange(row.fieldId, e.target.value)
                      }
                      variant="outlined"
                      size="small"
                      InputProps={{
                        min: 8,
                        max: 72,
                        style: {
                          width: 250,
                        },
                      }}
                    />
                  </StyledTableCell>
                  <StyledTableCell sx={{ width: 50 }}>
                    <TextField
                      type="color"
                      value={row.fontColor}
                      onChange={(e) =>
                        handleColorChange(row.fieldId, e.target.value)
                      }
                      variant="outlined"
                      size="small"
                      sx={{
                        width: 50,
                        "& .MuiOutlinedInput-root": {
                          "& fieldset": {
                            borderColor: row.fontColor,
                          },
                          "&:hover fieldset": {
                            borderColor: row.fontColor,
                          },
                          "&.Mui-focused fieldset": {
                            borderColor: row.fontColor,
                          },
                        },
                      }}
                    />
                  </StyledTableCell>
                  <StyledTableCell sx={{ width: 250 }}>
                    <Box
                      sx={{
                        fontFamily: fontsArray[row?.fontId]?.name,
                        fontSize: `${row.fontSize}px`,
                        color: row.fontColor,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 1,
                        borderRadius: 1,
                        px: 1.5,
                        py: 0.75,
                        bgcolor: "background.default",
                      }}
                    >
                      <ThumbUpAltOutlinedIcon
                        sx={{ fontSize: 18, color: row.fontColor }}
                      />
                      <span>looks good !</span>
                    </Box>
                  </StyledTableCell>
                </StyledTableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </StyledTableContainer>

      <MailPreviewDialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        clientId={clientId}
        fromDate={previewFromDate}
        toDate={previewToDate}
      />
    </Box>
  );
};

MailerConfigure.propTypes = {
  clientId: PropTypes.string.isRequired,
  setSelectedMainTab: PropTypes.func.isRequired,
};
export default MailerConfigure;
