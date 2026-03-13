import PropTypes from "prop-types";
import { Paper, Typography } from "@mui/material";

const TotalRecordsCard = ({ totalRecords, tClass }) => {
  return (
    <Paper
      elevation={3}
      className={tClass}
      sx={{
        borderRadius: 2,
        width: 200,
        height: 40,
        display: "flex",
        alignItems: "center",
        pl: 2,
      }}
    >
      <Typography
        variant="subtitle2"
        fontWeight="bold"
        color="primary"
        sx={{ fontSize: "0.8rem" }}
      >
        Total Records : {totalRecords}
      </Typography>
    </Paper>
  );
};

TotalRecordsCard.propTypes = {
  totalRecords: PropTypes.number.isRequired,
  tClass: PropTypes.string,
};

export default TotalRecordsCard;
