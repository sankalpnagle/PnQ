import { Typography } from "@mui/material";

const CompanyCaution = () => {
  return (
    <Typography
      sx={{ fontStyle: "italic", fontSize: "0.5em", fontWeight: "bold" }}
    >
      Caution: Switching baskets without deselecting previously selected
      companies may show outdated data.
    </Typography>
  );
};

export default CompanyCaution;
