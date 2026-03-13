import { Box } from "@mui/material";
import SearchFilters from "../screen-components/delete-print-articles/SearchFilters";
import DeleteGrid from "../screen-components/delete-print-articles/DeleteGrid";
import { useState } from "react";

const DeletePrintArticles = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  return (
    <Box sx={{ px: 2 }}>
      <SearchFilters
        setData={setData}
        loading={loading}
        setLoading={setLoading}
      />
      <DeleteGrid data={data} loading={loading} setData={setData} />
    </Box>
  );
};

export default DeletePrintArticles;
