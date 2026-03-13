import { useState, useRef } from "react";
import PropTypes from "prop-types";
import {
  FormControl,
  MenuItem,
  ListItemText,
  Paper,
  Divider,
  Box,
  Typography,
  IconButton,
  List,
  Popper,
  ClickAwayListener,
  ListItem,
  TextField,
} from "@mui/material";
import { makeStyles } from "@mui/styles";
import SearchIcon from "@mui/icons-material/Search";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import ArrowDropUpIcon from "@mui/icons-material/ArrowDropUp";
import CheckIcon from "@mui/icons-material/Check";
import { FixedSizeList as ListWindow } from "react-window";
import { useTheme, alpha } from "@mui/material/styles";

const useStyles = makeStyles((theme) => ({
  formControl: {
    // minWidth: 240,
    // maxWidth: 360,
  },
  paperBox: {
    height: 250,
    // background: "#fff",
    overflow: "hidden",
    zIndex: 999,
  },
  select: {
    minHeight: 40,
    maxHeight: 250,
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-start",
    padding: theme.spacing(1),
  },

  optionItem: {
    minHeight: 40,
  },
  dropdownToggle: {
    border: "1px solid",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: theme.shape.borderRadius,
    // padding: theme.spacing(1),
    cursor: "pointer",
    borderColor: theme.palette.divider,
    "&:hover": {
      borderColor: alpha(theme.palette.text.primary, 0.37),
    },
    "&:focus-within": {
      borderColor: theme.palette.primary.main,
    },
  },
}));

const CustomSingleSelect = ({
  title,
  options,
  selectedItem,
  setSelectedItem,
  keyId,
  keyName,
  dropdownWidth,
  dropdownToggleWidth,
  isIncreased,
  height,
  isRequired,
  placement = "bottom-end",
}) => {
  const classes = useStyles();
  const theme = useTheme();
  const [searchTerm, setSearchTerm] = useState("");
  const [listOpen, setListOpen] = useState(false);
  const anchorRef = useRef(null);

  const handleSelectChange = (option) => {
    if (selectedItem === option[keyId]) {
      setSelectedItem(null);
    } else {
      setSelectedItem(option[keyId]);
    }
    setListOpen(false);
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleToggle = (event) => {
    event?.preventDefault();
    setListOpen((prev) => !prev);
  };

  const handleClickAway = (event) => {
    if (anchorRef.current && anchorRef.current.contains(event.target)) {
      return;
    }
    setListOpen(false);
  };

  const filteredOptions = options
    .filter((option) =>
      option[keyName]?.toLowerCase().includes(searchTerm?.toLowerCase())
    )
    .sort((a, b) => {
      // Move selected item to the top
      if (selectedItem === a[keyId]) return -1;
      if (selectedItem === b[keyId]) return 1;
      return 0;
    });

  const Row = ({ index, style }) => {
    const option = filteredOptions[index];
    const isSelected = selectedItem === option[keyId];
    return (
      <MenuItem
        key={option[keyId]}
        value={option[keyId]}
        onClick={() => handleSelectChange(option)}
        selected={isSelected}
        sx={{
          minHeight: 48,
          py: 1.5,
          px: 2,
          "&:hover": {
            backgroundColor: alpha(theme.palette.primary.main, 0.08),
          },
          "&.Mui-selected": {
            backgroundColor: alpha(theme.palette.primary.main, 0.12),
            "&:hover": {
              backgroundColor: alpha(theme.palette.primary.main, 0.16),
            },
          },
        }}
        style={style}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            width: "100%",
            gap: 1.5,
          }}
        >
          {isSelected && (
            <CheckIcon
              sx={{
                color: theme.palette.primary.main,
                fontSize: 20,
                flexShrink: 0,
                fontWeight: "bold",
              }}
            />
          )}
          <ListItemText
            primary={option[keyName]}
            primaryTypographyProps={{
              noWrap: true,
              sx: {
                overflow: "hidden",
                textOverflow: "ellipsis",
                fontSize: "0.875rem",
                fontWeight: isSelected ? 600 : 400,
                color: isSelected
                  ? theme.palette.primary.main
                  : theme.palette.text.primary,
              },
            }}
          />
        </Box>
      </MenuItem>
    );
  };

  Row.propTypes = {
    index: PropTypes.number.isRequired,
    style: PropTypes.object.isRequired,
  };

  return (
    <Box sx={{ width: "100%" }}>
      <FormControl sx={{ width: dropdownToggleWidth || 200 }}>
        <Box
          ref={anchorRef}
          className={classes.dropdownToggle}
          onClick={handleToggle}
          sx={{
            width: dropdownToggleWidth || "100%",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            height: height || 40,
            minHeight: 40,
            position: "relative",
            backgroundColor: theme.palette.background.paper,
            borderColor:
              theme.palette.mode === "dark"
                ? alpha(theme.palette.common.white, 0.23)
                : alpha(theme.palette.common.black, 0.23),
            transition: "all 0.2s ease-in-out",
            "&:hover": {
              borderColor: theme.palette.primary.main,
              backgroundColor: alpha(theme.palette.primary.main, 0.04),
            },
            "&:focus-within": {
              borderColor: theme.palette.primary.main,
              borderWidth: 2,
            },
          }}
        >
          {/* place holder */}
          {selectedItem && (
            <Typography
              sx={{
                fontSize: "0.7rem",
                position: "absolute",
                left: "2%",
                top: -10,
                fontWeight: 100,
                px: 0.5,
                backgroundColor: theme.palette.background.paper,
                display: "inline-block",
                zIndex: 1,
                pointerEvents: "none",
              }}
            >
              {title}
            </Typography>
          )}

          {(() => {
            const selectedOption = options.find(
              (option) => option[keyId] === selectedItem
            );
            return (
              <Typography
                component="span"
                sx={{
                  flex: 1,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  fontSize: "0.875rem",
                  pl: 1.5,
                  color: selectedOption
                    ? theme.palette.text.primary
                    : theme.palette.text.secondary,
                  fontWeight: selectedOption ? 500 : 400,
                }}
              >
                {selectedOption
                  ? String(selectedOption?.[keyName] ?? "")
                  : `${title}${isRequired ? " *" : ""}`}
              </Typography>
            );
          })()}
          <IconButton
            aria-label="toggle list"
            sx={{
              padding: 0.5,
              color: theme.palette.text.secondary,
              "&:hover": {
                color: theme.palette.primary.main,
                backgroundColor: alpha(theme.palette.primary.main, 0.08),
              },
            }}
          >
            {listOpen ? <ArrowDropUpIcon /> : <ArrowDropDownIcon />}
          </IconButton>
        </Box>
        <Box sx={{ zIndex: 999 }}>
          <Popper
            open={listOpen}
            anchorEl={anchorRef.current}
            placement={placement}
            style={{ zIndex: 10000 }}
          >
            <ClickAwayListener onClickAway={handleClickAway}>
              <Paper
                sx={{
                  width: dropdownWidth || "100%",
                  height: isIncreased ? 400 : 250,
                  border: `1px solid ${theme.palette.divider}`,
                }}
                className={classes.paperBox}
              >
                <List sx={{ p: 0 }}>
                  <ListItem
                    dense
                    sx={{
                      position: "sticky",
                      top: 0,
                      zIndex: 1,
                      backgroundColor: theme.palette.background.paper,
                      borderBottom: `1px solid ${alpha(
                        theme.palette.text.primary,
                        0.08
                      )}`,
                    }}
                  >
                    <TextField
                      placeholder="Search..."
                      onChange={handleSearchChange}
                      value={searchTerm}
                      size="small"
                      autoFocus
                      fullWidth
                      InputProps={{
                        startAdornment: <SearchIcon />,
                      }}
                    />
                  </ListItem>
                  <Divider />
                  <ListWindow
                    height={isIncreased ? 320 : 200}
                    itemCount={filteredOptions.length}
                    itemSize={48}
                    width={dropdownWidth}
                    style={{ overflowX: "hidden" }}
                  >
                    {Row}
                  </ListWindow>
                </List>
              </Paper>
            </ClickAwayListener>
          </Popper>
        </Box>
      </FormControl>
    </Box>
  );
};

CustomSingleSelect.propTypes = {
  title: PropTypes.string.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      keyId: PropTypes.number,
      keyName: PropTypes.string,
    })
  ).isRequired,
  selectedItem: PropTypes.any,
  setSelectedItem: PropTypes.func.isRequired,
  keyId: PropTypes.string.isRequired,
  keyName: PropTypes.string.isRequired,
  dropdownWidth: PropTypes.any.isRequired,
  dropdownToggleWidth: PropTypes.any.isRequired,
  isIncreased: PropTypes.bool,
  height: PropTypes.number,
  isRequired: PropTypes.bool,
  placement: PropTypes.oneOf([
    "auto",
    "auto-end",
    "auto-start",
    "bottom",
    "bottom-end",
    "bottom-start",
    "left",
    "left-end",
    "left-start",
    "right",
    "right-end",
    "right-start",
    "top",
    "top-end",
    "top-start",
  ]),
};

export default CustomSingleSelect;
