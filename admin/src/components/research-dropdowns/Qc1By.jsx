import { FormControl, Select, MenuItem, InputLabel } from "@mui/material";
import PropTypes from "prop-types";

const Qc1By = ({
  qcUsersData,
  qc1by,
  setQc1by,
  classes,
  isId,
  title,
  isDisabled,
}) => {
  return (
    <FormControl sx={{ width: 100 }} size="small">
      <InputLabel
        id="demo-simple-select-label"
        sx={{
          fontSize: "0.9em",
          fontWeight: 100,
        }}
      >
        Qc1 By
      </InputLabel>
      <Select
        labelId="demo-simple-select-label"
        id="demo-simple-select"
        label="Qc1 By"
        className={classes.dropDowns}
        value={qc1by}
        onChange={(e) => setQc1by(e.target.value)}
        MenuProps={{ PaperProps: { style: { height: 200 } } }}
        disabled={isDisabled}
        variant="outlined"
        sx={{ fontSize: "0.9em" }}
        size="small"
      >
        <MenuItem
          value=""
          sx={{ fontSize: "0.9em" }}
          onClick={() => setQc1by("")}
        >
          <em>{title ? title : "Qc1 by"}</em>
        </MenuItem>
        {!!qcUsersData &&
          qcUsersData?.map((item) => (
            <MenuItem
              key={item.userId}
              value={isId ? item.userId : item.userName}
              sx={{ fontSize: "0.9em" }}
            >
              {item.userName}
            </MenuItem>
          ))}
      </Select>
    </FormControl>
  );
};
Qc1By.propTypes = {
  qcUsersData: PropTypes.arrayOf(
    PropTypes.shape({
      userId: PropTypes.number.isRequired,
      userName: PropTypes.string.isRequired,
    })
  ).isRequired,
  qc1by: PropTypes.array.isRequired,
  setQc1by: PropTypes.func.isRequired,
  classes: PropTypes.object.isRequired,
  isId: PropTypes.bool,
  title: PropTypes.string,
  isDisabled: PropTypes.bool,
};
export default Qc1By;
