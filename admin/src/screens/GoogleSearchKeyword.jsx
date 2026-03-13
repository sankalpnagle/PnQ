import { Box } from "@mui/material";
import SearchFilters from "../screen-components/googleSearchKeyword/SearchFilters";
import GoogleSearchKeywordGrid from "../screen-components/googleSearchKeyword/GoogleSearchKeywordGrid";
import { useState } from "react";

const GoogleSearchKeyword = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);

  return (
    <Box sx={{ px: 2 }}>
      <SearchFilters
        loading={loading}
        setLoading={setLoading}
        setData={setData}
      />
      <GoogleSearchKeywordGrid
        data={data}
        loading={loading}
        setData={setData}
      />
    </Box>
  );
};

export default GoogleSearchKeyword;
