import { List, MenuItem } from "@mui/material";
import PropTypes from "prop-types";
const MenuBar = ({
  menuItems = [],
  selectedMenu,
  setSelectedMenu = () => {},
}) => {
  const handleSetMenu = (item) => {
    setSelectedMenu(item);
  };
  return (
    <List>
      {menuItems.map((item) => (
        <MenuItem
          key={item}
          sx={{
            letterSpacing: "1px",
            color: selectedMenu === item ? "primary.main" : "text.secondary",
          }}
          onClick={() => handleSetMenu(item)}
          selected={item === selectedMenu}
        >
          {item}
        </MenuItem>
      ))}
    </List>
  );
};

MenuBar.propTypes = {
  menuItems: PropTypes.array,
  selectedMenu: PropTypes.string,
  setSelectedMenu: PropTypes.func,
};
export default MenuBar;
