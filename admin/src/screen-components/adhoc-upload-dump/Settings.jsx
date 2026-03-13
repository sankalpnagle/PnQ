import { useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  IconButton,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
  Switch,
  Stack,
} from "@mui/material";
import SettingsIcon from "@mui/icons-material/Settings";
import { motion } from "framer-motion";

const MotionIcon = motion(SettingsIcon);

const Settings = ({ onPreviewClick, onTagSuggestionsClick }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [showPreview, setShowPreview] = useState(true);
  const [showTags, setShowTags] = useState(true);

  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handlePreviewToggle = () => {
    const newValue = !showPreview;
    setShowPreview(newValue);
    onPreviewClick?.(newValue);
  };

  const handleTagsToggle = () => {
    const newValue = !showTags;
    setShowTags(newValue);
    onTagSuggestionsClick?.(newValue);
  };

  return (
    <Box>
      <Tooltip title="Settings">
        <IconButton onClick={handleClick} color="primary">
          <MotionIcon
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 2.5, ease: "linear" }}
          />
        </IconButton>
      </Tooltip>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
      >
        <MenuItem disableRipple>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            width="100%"
          >
            <Typography variant="body2">Show Preview Link</Typography>
            <Switch
              size="small"
              checked={showPreview}
              onChange={handlePreviewToggle}
              color="primary"
            />
          </Stack>
        </MenuItem>

        <MenuItem disableRipple>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            width="100%"
          >
            <Typography variant="body2">Show Tag Suggestions</Typography>
            <Switch
              size="small"
              checked={showTags}
              onChange={handleTagsToggle}
              color="primary"
            />
          </Stack>
        </MenuItem>
      </Menu>
    </Box>
  );
};

Settings.propTypes = {
  onPreviewClick: PropTypes.func,
  onTagSuggestionsClick: PropTypes.func,
};
export default Settings;
