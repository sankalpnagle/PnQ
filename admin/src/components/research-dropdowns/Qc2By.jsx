import { FormControl, Select, MenuItem, InputLabel } from "@mui/material";
import PropTypes from "prop-types";

const Qc2By = ({ qcUsersData, classes, qc2by, setQc2by }) => {
  return (
    <FormControl size="small" sx={{ width: 200 }}>
      <InputLabel
        id="qc2by-label"
        sx={{
          fontSize: "0.9em",

          fontWeight: 100,
        }}
      >
        Qc2 By
      </InputLabel>
      <Select
        labelId="qc2by-label"
        id="qc2by"
        label="Qc2 By"
        className={classes.dropDowns}
        value={qc2by}
        onChange={(e) => setQc2by(e.target.value)}
        MenuProps={{ PaperProps: { style: { height: 200 } } }}
        inputProps={{ "aria-label": "Without label" }}
        sx={{ fontSize: "0.9em" }}
        size="small"
      >
        <MenuItem
          value=""
          sx={{ fontSize: "0.9em" }}
          onClick={() => setQc2by("")}
        >
          <em>Qc2 by</em>
        </MenuItem>
        {qcUsersData &&
          qcUsersData?.map((items) => (
            <MenuItem
              key={items.userId}
              value={items.userName}
              sx={{ fontSize: "0.9em" }}
            >
              {items.userName}
            </MenuItem>
          ))}
      </Select>
    </FormControl>
  );
};
Qc2By.propTypes = {
  qcUsersData: PropTypes.arrayOf(
    PropTypes.shape({
      userId: PropTypes.number.isRequired,
      userName: PropTypes.string.isRequired,
    })
  ).isRequired,
  classes: PropTypes.object.isRequired,
  qc2by: PropTypes.array.isRequired,
  setQc2by: PropTypes.func.isRequired,
};
export default Qc2By;
