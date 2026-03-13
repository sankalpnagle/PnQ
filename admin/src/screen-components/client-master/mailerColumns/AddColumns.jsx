import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
} from "@mui/material";
import { useMemo, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import PropTypes from "prop-types";
import useFetchMongoData from "../../../hooks/useFetchMongoData";
import toast from "react-hot-toast";
import { addMailerColumns } from "../../../api/clientmaster/mailerColumns";

const AddColumns = ({
  activeColumns = [],
  clientId,
  fetchMailerColumns = () => { },
}) => {
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [loading, setLoading] = useState(false);
  const { data } = useFetchMongoData(`/mailerColumnsDDL`);
  const columns = useMemo(() => {
    const d = data?.responseData?.data;
    return (
      d?.fieldList ||
      d?.feildList ||
      d?.columnList ||
      d?.mailerColumnList ||
      []
    );
  }, [data]);


  const handleChange = (e) => {
    const {
      target: { value },
    } = e;
    setSelectedColumns(typeof value === "string" ? value.split(",") : value);
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      const changedRows = selectedColumns.map((column) => {
        return columns.find((c) => c.id === column);
      });

      const requestData = {
        clientId,
        columns: changedRows.map((row) => ({
          id: row.id,
          name: row.name,
        })),
      };

      const response = await addMailerColumns(requestData);

      if (response.processStatus.statusCode === 1) {
        toast.success(response.processStatus.message.success[0]?.status);
        fetchMailerColumns();
        setSelectedColumns([]);
      } else {
        toast.error(response.processStatus.message.error[0]?.status);
      }
    } catch (error) {
      toast.error("Error while adding section.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        width: 600,
        mt: 0.4,
      }}
    >
      <FormControl id="add-column" size="small" fullWidth>
        <InputLabel id="add-column">Add Columns</InputLabel>
        <Select
          labelId="add-column"
          label="Add Columns"
          fullWidth
          multiple
          value={selectedColumns}
          onChange={handleChange}
          MenuProps={{
            PaperProps: {
              style: {
                maxHeight: 200,
              },
            },
          }}
        >
          {columns.map((column) => (
            <MenuItem key={column.id} value={column.id}>
              {column.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <Button
        size="small"
        variant="outlined"
        onClick={handleSubmit}
        sx={{ display: "flex", alignItems: "center", gap: 1 }}
        disabled={loading || !selectedColumns.length}
      >
        {loading ? <CircularProgress size={"1.9em"} /> : <AddIcon />}
      </Button>
    </Box>
  );
};

AddColumns.propTypes = {
  activeColumns: PropTypes.arrayOf(PropTypes.string),
  clientId: PropTypes.string.isRequired,
  fetchMailerColumns: PropTypes.func,
};
export default AddColumns;
