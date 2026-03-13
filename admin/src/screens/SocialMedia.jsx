import { Box, Divider } from "@mui/material";
import SearchFilters from "../screen-components/socialMedia/SearchFilters";
import SocialMediaGrid from "../screen-components/socialMedia/SocialMediaGrid";
import { useState } from "react";

const SocialMedia = () => {
  const [mediaData, setMediaData] = useState([]);
  const [loading, setLoading] = useState(false);

  return (
    <Box sx={{ px: 1 }}>
      <SearchFilters
        loading={loading}
        setLoading={setLoading}
        setMediaData={setMediaData}
      />
      <Divider sx={{ my: 1 }} />
      <SocialMediaGrid mediaData={mediaData} />
    </Box>
  );
};

export default SocialMedia;
