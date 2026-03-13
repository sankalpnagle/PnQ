import { Box } from "@mui/material";
import DataGrid from "./DataGrid";
import SearchBar from "./SearchBar";
import { useEffect, useState } from "react";
import PropTypes from "prop-types";

const Dump = ({ mediaType }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  // reset data while media is changing
  useEffect(() => {
    setData([]);
  }, [mediaType]);

  return (
    <Box display={"flex"} flexDirection={"column"} gap={1}>
      <SearchBar
        setData={setData}
        loading={loading}
        setLoading={setLoading}
        mediaType={mediaType}
      />
      <DataGrid data={data} loading={loading} media={mediaType} />
    </Box>
  );
};
Dump.propTypes = {
  mediaType: PropTypes.string,
};
export default Dump;
