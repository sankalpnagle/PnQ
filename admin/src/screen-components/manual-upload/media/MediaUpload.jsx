import PropTypes from "prop-types";
import { Box, Button, Paper, Stack } from "@mui/material";
import MediaSelector from "./MediaSelector";
import MediaGrid from "./MediaGrid";
import ExcelUploadInput from "./ExcelUploadInput";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import { useState } from "react";
import BaseDatePicker from "../../../@core/MUI-Core/BaseDatePicker";

const FlexWrapper = ({ children }) => (
  <Box sx={{ display: "flex", gap: 1 }}>{children}</Box>
);

FlexWrapper.propTypes = {
  children: PropTypes.any,
};

const MediaUpload = () => {
  const [activeTab, setActiveTab] = useState("upload");
  const [dates, setDates] = useState({
    startDate: null,
    endDate: null,
  });
  const [data, setData] = useState([]);
  const handleSwitch = () => {
    setActiveTab((prev) => (prev === "upload" ? "dump" : "upload"));
  };
  return (
    <Stack direction={"column"} gap={1}>
      <Box
        component={Paper}
        variant="outlined"
        p={0.5}
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {/* Left side */}
        {activeTab == "upload" ? (
          <FlexWrapper>
            <MediaSelector />
            <ExcelUploadInput setData={setData} />
          </FlexWrapper>
        ) : (
          <FlexWrapper>
            <BaseDatePicker
              label={"uploadStart"}
              value={dates.startDate}
              showTime={false}
              onChange={(start) =>
                setDates((prev) => ({ ...prev, startDate: start }))
              }
            />
            <BaseDatePicker
              label={"uploadEnd"}
              value={dates.endDate}
              showTime={false}
              onChange={(end) =>
                setDates((prev) => ({ ...prev, endDate: end }))
              }
            />
            <Button size="small" variant="outlined">
              Search
            </Button>
          </FlexWrapper>
        )}

        {/* Right side */}
        <Button
          size="small"
          variant="outlined"
          startIcon={<SwapHorizIcon />}
          onClick={handleSwitch}
        >
          Switch to {activeTab === "upload" ? "dump" : "upload"}
        </Button>
      </Box>

      <MediaGrid data={data} />
    </Stack>
  );
};

export default MediaUpload;
