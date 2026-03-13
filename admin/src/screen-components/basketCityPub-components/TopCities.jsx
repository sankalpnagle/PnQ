"use client";
import PropTypes from "prop-types";
import {
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Tooltip,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import { BACKGROUND_COLORS } from "../../constants/colors";

const TopCities = ({ cityGroups = [], selectedGroup, setSelectedGroup }) => {
  const handleSelectGroup = (group) => {
    setSelectedGroup(group?.header || ""); // empty on None
  };

  return (
    <Box sx={{ width: 400 }}>
      <FormControl fullWidth size="small">
        <InputLabel>Top Cities</InputLabel>

        <Select
          size="small"
          value={selectedGroup}
          label="Top Cities"
          renderValue={() => selectedGroup || "Select Option"}
          MenuProps={{
            PaperProps: {
              sx: {
                maxHeight: 400,
                borderRadius: 2,
                overflow: "auto",
                p: 1,
              },
            },
          }}
        >
          {/* None / Clear selection option */}
          <MenuItem
            value=""
            onClick={() => handleSelectGroup(null)}
            sx={{
              fontStyle: "italic",
              color: "text.secondary",
              borderBottom: "1px solid #eee",
            }}
          >
            None
          </MenuItem>

          {cityGroups.map((group, index) => (
            <MenuItem
              key={index}
              disableRipple
              onClick={() => handleSelectGroup(group)}
              sx={{
                py: 1,
                borderBottom: "1px solid #eee",
                "&:last-child": { borderBottom: "none" },
              }}
            >
              <Tooltip
                placement="right"
                arrow
                title={
                  <Box>
                    <Typography
                      sx={{ fontWeight: 600, fontSize: "0.8rem", mb: 0.5 }}
                    >
                      {group.header} Cities
                    </Typography>
                    <List dense disablePadding>
                      {group.cities.map((city) => (
                        <ListItem key={city.cityId} sx={{ py: 0 }}>
                          <ListItemText
                            primary={city.cityName}
                            primaryTypographyProps={{
                              fontSize: "0.75rem",
                              color: BACKGROUND_COLORS.white,
                            }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                }
              >
                <Typography
                  sx={{
                    fontWeight: 600,
                    fontSize: "0.9rem",
                    cursor: "pointer",
                  }}
                >
                  {group.header}
                </Typography>
              </Tooltip>
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
};

// ✅ PropTypes
TopCities.propTypes = {
  cityGroups: PropTypes.arrayOf(
    PropTypes.shape({
      header: PropTypes.string.isRequired,
      cities: PropTypes.arrayOf(
        PropTypes.shape({
          cityId: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
            .isRequired,
          cityName: PropTypes.string.isRequired,
        })
      ).isRequired,
    })
  ),
  selectedGroup: PropTypes.string,
  setSelectedGroup: PropTypes.func.isRequired,
};

export default TopCities;
