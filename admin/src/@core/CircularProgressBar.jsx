import { CircularProgress, Box } from "@mui/material";

const CircularProgressBar = () => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
      }}
    >
      <CircularProgress sx={{ animationDuration: "550ms" }} />
    </Box>
  );
};

export default CircularProgressBar;
