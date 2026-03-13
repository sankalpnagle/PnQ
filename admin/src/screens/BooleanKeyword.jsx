import { Box } from "@mui/material";
import SearchFilters from "../screen-components/BooleanKeyword/SearchFilters";
import BooleanGrid from "../screen-components/BooleanKeyword/BooleanGrid";
import { useState } from "react";

const BooleanKeyword = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [selectedClient, setSelectedClient] = useState("");
  return (
    <Box sx={{ px: 2 }}>
      <SearchFilters
        loading={loading}
        setLoading={setLoading}
        setData={setData}
        setSelectedClient={setSelectedClient}
      />
      <BooleanGrid
        data={data}
        loading={loading}
        setData={setData}
        selectedClient={selectedClient}
      />
    </Box>
  );
};

export default BooleanKeyword;
