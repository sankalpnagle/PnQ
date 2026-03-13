import PropTypes from "prop-types";
import { MenuItem } from "@mui/material";
import SettingsIcon from "@mui/icons-material/Settings";
import { useNavigate } from "react-router-dom";

const Settings = ({ labelWrapper }) => {
  const navigate = useNavigate();
  const handleClick = () => {
    navigate("/user/settings");
  };
  return (
    <MenuItem onClick={handleClick}>
      <span style={labelWrapper}>
        <SettingsIcon fontSize="1em" />
        Settings
      </span>
    </MenuItem>
  );
};

Settings.propTypes = {
  labelWrapper: PropTypes.object,
};
export default Settings;
