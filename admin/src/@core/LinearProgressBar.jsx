import { Box } from "@mui/material";
import LinearProgress from "@mui/material/LinearProgress";

export default function LinearIndeterminate() {
  return (
    <Box px={2}>
      <LinearProgress
        sx={{
          "& .MuiLinearProgress-bar": {
            transitionDuration: "0.5s",
          },
        }}
      />
    </Box>
  );
}
