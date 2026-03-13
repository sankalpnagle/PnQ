import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Checkbox,
  FormControlLabel,
  Box,
  FormGroup,
  CircularProgress,
} from "@mui/material";
import { styled } from "@mui/system";
import ComponentsHeader from "./ComponentsHeader";
import axiosInstance from "../../../axiosConfig";
import toast from "react-hot-toast";
import AddColumns from "./mailerColumns/AddColumns";
import { getMailerColumns } from "../../api/clientmaster/mailerColumns";
const StyledFormControlLabel = styled(FormControlLabel)(({ theme }) => ({
  width: "100%",
  margin: 0,
  padding: "8px 12px",
  border: `1px solid ${theme.palette.primary.contrastText}`,
  transition: "all 0.3s ease",
  display: "flex",
  alignItems: "center",
  cursor: "pointer",

  "& .MuiFormControlLabel-label": {
    fontSize: "14px",
  },

  "&:hover": {
    backgroundColor: theme.palette.action.hover,
    boxShadow: `0 4px 8px rgba(0, 123, 255, 0.2)`,
  },

  "&.Mui-checked": {
    color: theme.palette.primary.main,
    fontWeight: "bold",
  },

  "&:focus-within": {
    backgroundColor: theme.palette.action.selected,
  },

  "&:last-child": {
    borderBottom: "none",
  },
}));

const MailerColumns = ({ clientId, setGlobalTabValue }) => {
  const [mailerColumns, setMailerColumns] = useState([]);
  const [initialState, setInitialState] = useState([]);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);

  const handleCheckboxChange = (id) => {
    setMailerColumns((prevColumns) =>
      prevColumns.map((col) =>
        col.id === id ? { ...col, checked: !col.checked } : col
      )
    );
  };

  const fetchMailerColumns = async () => {
    try {
      setFetchLoading(true);
      const response = await getMailerColumns(clientId);
      if (response.status === 200) {
        const columnsWithCheckedState = response.data.responseData.data.map(
          (col) => ({
            ...col,
            checked: col.isActive === "Y",
          })
        );

        setMailerColumns(columnsWithCheckedState);
        setInitialState(columnsWithCheckedState);
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setFetchLoading(false);
    }
  };

  useEffect(() => {
    fetchMailerColumns();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUpdateColumns = async () => {
    try {
      setUpdateLoading(true);

      const modifiedColumns = mailerColumns
        .filter((col) => {
          const initialCol = initialState.find(
            (initCol) => initCol.id === col.id
          );
          return (
            col.checked !== (initialCol ? initialCol.isActive === "Y" : false)
          );
        })
        .map((col) => ({
          colId: col.id,
          isActive: col.checked ? "Y" : "N",
        }));

      if (modifiedColumns.length === 0) {
        console.log("No changes to update.");
        setGlobalTabValue(4);
        return;
      }

      const requestData = {
        clientId,
        columns: modifiedColumns,
      };

      const response = await axiosInstance.post(
        `/addRemoveMailerColumns`,
        requestData
      );
      if (response.data.processStatus.statusCode === 1) {
        const status = "Mailer columns updated successfully.";
        toast.success(status);
        fetchMailerColumns();
        setGlobalTabValue(4);
      } else {
        toast.error("Something went wrong.");
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setUpdateLoading(false);
    }
  };

  return (
    <Box
      p={2}
      border="1px solid #ddd"
      borderRadius="4px"
      display={"flex"}
      flexDirection={"column"}
      alignItems={"center"}
      justifyContent={"center"}
      pb={2}
    >
      <Box width={600}>
        <ComponentsHeader
          title="Mailers Column"
          loading={updateLoading}
          onSave={handleUpdateColumns}
        />
      </Box>
      <AddColumns
        activeColumns={mailerColumns}
        clientId={clientId}
        fetchMailerColumns={fetchMailerColumns}
      />
      {fetchLoading ? (
        <Box
          sx={{
            width: 600,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CircularProgress />
        </Box>
      ) : (
        <FormGroup sx={{ width: 600, mb: 1 }}>
          {mailerColumns.map((column) => (
            <StyledFormControlLabel
              key={column.id}
              control={
                <Checkbox
                  checked={column.checked}
                  onChange={() => handleCheckboxChange(column.id)}
                  color="primary"
                />
              }
              label={column.name}
            />
          ))}
        </FormGroup>
      )}
    </Box>
  );
};

MailerColumns.propTypes = {
  clientId: PropTypes.string.isRequired,
  setGlobalTabValue: PropTypes.func.isRequired,
};

export default MailerColumns;
