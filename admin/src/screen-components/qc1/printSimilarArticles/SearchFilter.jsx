import PropTypes from "prop-types";
import FilterComponents from "./components/FilterComponents";
import { Box, Paper } from "@mui/material";

const SearchFilter = ({
  setTableData,
  setTableLoading,
  tableLoading,
  fetchAfterGroup,
  setFetchAfterGroup,
}) => {
  return (
    <Box component={Paper} elevation={0} sx={{ padding: "0 7px 7px", mt: 2 }}>
      <FilterComponents
        setTableData={setTableData}
        setTableLoading={setTableLoading}
        tableLoading={tableLoading}
        fetchAfterGroup={fetchAfterGroup}
        setFetchAfterGroup={setFetchAfterGroup}
      />
    </Box>
  );
};

SearchFilter.propTypes = {
  setTableData: PropTypes.func.isRequired,
  setTableLoading: PropTypes.func.isRequired,
  tableLoading: PropTypes.bool.isRequired,
  fetchAfterGroup: PropTypes.bool,
  setFetchAfterGroup: PropTypes.func,
};
export default SearchFilter;
