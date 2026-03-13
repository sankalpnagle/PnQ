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
  Button,
  Chip,
  Stack,
} from "@mui/material";
import { makeStyles } from "@mui/styles";
import SearchIcon from "@mui/icons-material/Search";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import ArrowDropUpIcon from "@mui/icons-material/ArrowDropUp";
import CheckIcon from "@mui/icons-material/Check";
import { FixedSizeList as ListWindow } from "react-window";
import { useTheme, alpha } from "@mui/material/styles";
import { Close, DoneAll } from "@mui/icons-material";

const useStyles = makeStyles((theme) => ({
  formControl: {
    // minWidth: 240,
    // maxWidth: 360,
    width: "100%",
  },
  paperBox: {
    // height: 250,
    // background: "#fff",
    overflow: "hidden",
  },
  select: {
    minHeight: 40,
    maxHeight: 160,
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-start",
    padding: theme.spacing(1),
  },
  searchInput: {
    padding: "8px 12px",
  },
  optionItem: {
    minHeight: 40,
  },
  dropdownToggle: {
    border: "1px solid",
    // height: 25,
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

const CustomMultiSelect = ({
  title,
  options,
  selectedItems = [],
  setSelectedItems,
  keyId,
  keyName,
  dropdownWidth,
  dropdownToggleWidth,
  isIncreased,
  isDisabled,
  isRequired = false,
  height,
}) => {
  // Ensure selectedItems is always an array
  const safeSelectedItems = Array.isArray(selectedItems) ? selectedItems : [];
  const theme = useTheme();

  const classes = useStyles();
  const [searchTerm, setSearchTerm] = useState("");
  const [listOpen, setListOpen] = useState(false);
  const anchorRef = useRef(null);

  const handleSelectChange = (option) => {
    if (safeSelectedItems.includes(option[keyId])) {
      const newSelection = safeSelectedItems.filter(
        (item) => item !== option[keyId]
      );
      setSelectedItems(newSelection);
    } else {
      const newSelection = [...safeSelectedItems, option[keyId]];
      setSelectedItems(newSelection);
    }
  };

  const handleSelectAll = () => {
    const filteredIds = filteredOptions.map((option) => option[keyId]);
    const otherSelected = safeSelectedItems.filter(
      (id) => !filteredOptions.some((o) => o[keyId] === id)
    );
    setSelectedItems([...otherSelected, ...filteredIds]);
  };

  const handleSelectNone = () => {
    setSelectedItems([]);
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

  const normalize = (str) =>
    str
      .toLowerCase()
      .replace(/&/g, "and") // allow "L&T" vs "L and T"
      .replace(/\s+/g, " ") // collapse multiple spaces
      .trim();

  const filteredOptions = options
    ?.filter((option) =>
      normalize(option[keyName]).includes(normalize(searchTerm))
    )
    .sort((a, b) => {
      // Move selected items to the top
      const aSelected = safeSelectedItems.includes(a[keyId]);
      const bSelected = safeSelectedItems.includes(b[keyId]);
      if (aSelected && !bSelected) return -1;
      if (!aSelected && bSelected) return 1;
      return 0;
    });

  const Row = ({ index, style }) => {
    const option = filteredOptions[index];
    const isSelected = safeSelectedItems.includes(option[keyId]);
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

  // Calculate virtual list height so items are not clipped at the bottom.
  const listHeight = Math.min(
    filteredOptions.length * 48,
    isIncreased ? 300 : 180
  );

  return (
    <Box sx={{ width: "100%" }}>
      <FormControl className={classes.formControl}>
        <Box
          ref={anchorRef}
          className={classes.dropdownToggle}
          onClick={handleToggle}
          sx={{
            width: dropdownToggleWidth || "100%",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            cursor: isDisabled ? "not-allowed" : "pointer",
            height: height || 40,
            minHeight: 40,
            position: "relative",
            backgroundColor: isDisabled
              ? theme.palette.action.disabledBackground
              : theme.palette.background.paper,
            borderColor:
              theme.palette.mode === "dark"
                ? alpha(theme.palette.common.white, 0.23)
                : alpha(theme.palette.common.black, 0.23),
            transition: "all 0.2s ease-in-out",
            opacity: isDisabled ? 0.6 : 1,
            "&:hover": {
              borderColor: isDisabled ? undefined : theme.palette.primary.main,
              backgroundColor: isDisabled
                ? undefined
                : alpha(theme.palette.primary.main, 0.04),
            },
            "&:focus-within": {
              borderColor: theme.palette.primary.main,
              borderWidth: 2,
            },
          }}
          disabled={isDisabled}
        >
          {!!safeSelectedItems.length && (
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
              {title} {isRequired && "*"}
            </Typography>
          )}
          <Box
            sx={{
              flex: 1,
              pl: 1.5,
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            {safeSelectedItems.length > 0 ? (
              <Stack
                direction="row"
                spacing={0.5}
                sx={{ flexWrap: "wrap", gap: 0.5 }}
              >
                <Chip
                  label={`${safeSelectedItems.length} selected`}
                  size="small"
                  color="primary"
                  sx={{
                    height: 24,
                    fontSize: "0.75rem",
                    fontWeight: 500,
                  }}
                />
              </Stack>
            ) : (
              <Typography
                component="span"
                sx={{
                  fontSize: "0.875rem",
                  color: theme.palette.text.secondary,
                  fontWeight: 400,
                }}
              >
                {title}
                {isRequired && (
                  <Typography
                    component="span"
                    sx={{ color: "error.main", ml: 0.5 }}
                  >
                    *
                  </Typography>
                )}
              </Typography>
            )}
          </Box>

          <IconButton
            aria-label="toggle list"
            disabled={isDisabled}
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
        <Popper
          open={listOpen}
          anchorEl={anchorRef.current}
          placement="bottom-end"
          style={{ zIndex: 10000 }}
        >
          <ClickAwayListener onClickAway={handleClickAway}>
            <Paper
              sx={{
                width: dropdownWidth || "100%",
                maxHeight: isIncreased ? 400 : 260,
                border: `1px solid ${theme.palette.divider}`,
                overflow: "hidden",
              }}
              className={classes.paperBox}
            >
              <List>
                <ListItem dense>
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
                <ListItem
                  dense
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 1,
                    py: 0.5,
                    px: 1.5,
                    backgroundColor: alpha(theme.palette.primary.main, 0.02),
                    borderBottom: `1px solid ${alpha(
                      theme.palette.divider,
                      0.5
                    )}`,
                  }}
                >
                  <Button
                    startIcon={<DoneAll fontSize="small" />}
                    onClick={handleSelectAll}
                    size="small"
                    variant="text"
                    color="primary"
                    sx={{
                      textTransform: "none",
                      fontSize: "0.75rem",
                      fontWeight: 500,
                      py: 0.25,
                      px: 1,
                      minWidth: "auto",
                      "&:hover": {
                        backgroundColor: alpha(
                          theme.palette.primary.main,
                          0.08
                        ),
                      },
                    }}
                  >
                    Select All
                  </Button>
                  <Button
                    startIcon={<Close fontSize="small" />}
                    onClick={handleSelectNone}
                    size="small"
                    variant="text"
                    color="error"
                    sx={{
                      textTransform: "none",
                      fontSize: "0.75rem",
                      fontWeight: 500,
                      py: 0.25,
                      px: 1,
                      minWidth: "auto",
                      "&:hover": {
                        backgroundColor: alpha(theme.palette.error.main, 0.08),
                      },
                    }}
                  >
                    Clear All
                  </Button>
                </ListItem>
                <Divider />
                <ListWindow
                  height={listHeight}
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
      </FormControl>
    </Box>
  );
};

CustomMultiSelect.propTypes = {
  title: PropTypes.string.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      keyId: PropTypes.any,
      keyName: PropTypes.string,
    })
  ).isRequired,
  selectedItems: PropTypes.array.isRequired,
  setSelectedItems: PropTypes.func.isRequired,
  keyId: PropTypes.string.isRequired,
  keyName: PropTypes.string.isRequired,
  dropdownWidth: PropTypes.any.isRequired,
  dropdownToggleWidth: PropTypes.any.isRequired,
  isIncreased: PropTypes.bool,
  isDisabled: PropTypes.bool,
  isRequired: PropTypes.bool,
  height: PropTypes.number,
};

export default CustomMultiSelect;
