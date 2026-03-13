import { useState } from "react";
import { FormControl, InputLabel, Select, MenuItem, Box } from "@mui/material";
import TvIcon from "@mui/icons-material/Tv";
import YouTubeIcon from "@mui/icons-material/YouTube";
import { SOCIAL_MEDIA_COLORS } from "../../../constants/colors";

const MediaSelector = () => {
  const [media, setMedia] = useState("TV");

  return (
    <FormControl sx={{ width: 150 }} size="small">
      <InputLabel id="media-select-label">Media</InputLabel>
      <Select
        labelId="media-select-label"
        value={media}
        label="Media"
        onChange={(e) => setMedia(e.target.value)}
      >
        <MenuItem value="TV">
          <Box display="flex" alignItems="center" gap={1}>
            <TvIcon sx={{ color: "primary.main" }} />
            TV
          </Box>
        </MenuItem>
        <MenuItem value="YouTube">
          <Box display="flex" alignItems="center" gap={1}>
            <YouTubeIcon sx={{ color: SOCIAL_MEDIA_COLORS.youtube }} /> {/* Red for YouTube */}
            YouTube
          </Box>
        </MenuItem>
      </Select>
    </FormControl>
  );
};

export default MediaSelector;
