import {
  Box,
  Dialog,
  IconButton,
  Slide,
  Slider,
  Stack,
  Switch,
  Tooltip,
  Typography,
} from "@mui/material";
import React, { Fragment, useEffect, useState, useRef } from "react";
import CloseIcon from "@mui/icons-material/Close";
import SaveIcon from "@mui/icons-material/Save";
import PropTypes from "prop-types";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import LightModeIcon from "@mui/icons-material/LightMode";
import { TEXT_COLORS } from "../../constants/colors";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

function Brightness({ open, setOpen, value, setValue }) {
  const handleChange = (event, newValue) => {
    setValue(newValue);
    localStorage.setItem("apBrightness", newValue);
  };
  const handleClose = () => {
    setOpen(false);
  };

  Brightness.propTypes = {
    open: PropTypes.bool,
    setOpen: PropTypes.func,
    value: PropTypes.any,
    setValue: PropTypes.func,
  };

  return (
    <Dialog
      open={open}
      TransitionComponent={Transition}
      keepMounted
      onClose={handleClose}
      aria-describedby="alert-dialog-slide-description"
    >
      <Stack
        spacing={2}
        direction="row"
        sx={{ alignItems: "center", mb: 1 }}
        width={300}
      >
        <IconButton onClick={() => setValue((prev) => Math.max(prev - 10, 10))}>
          <RemoveIcon />
        </IconButton>
        <Slider
          aria-label="Volume"
          min={10}
          max={100}
          step={10}
          value={value}
          onChange={handleChange}
        />
        <IconButton
          onClick={() => setValue((prev) => Math.min(prev + 10, 100))}
        >
          <AddIcon />
        </IconButton>
      </Stack>
    </Dialog>
  );
}

const ApplyFilter = ({ children, setFilterBoxState = () => {} }) => {
  const [opened, setOpened] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [brightnessOpen, setBrightnessOpen] = useState(false);
  const [brightness, setBrightness] = useState(50);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const saveButtonRef = useRef(null);
  const filterBoxRef = useRef(null);

  useEffect(() => {
    const localBrightness = localStorage.getItem("apBrightness");
    setBrightness(localBrightness);
  }, []);

  useEffect(() => {
    setFilterBoxState({
      collapsed: isCollapsed,
      landscape: false,
    });
  }, [isCollapsed, setFilterBoxState]);

  const handleMouseDown = (e, ref) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setIsDragging(true);
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e) => {
      setPosition({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y,
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, dragOffset]);

  return (
    <Fragment>
      <IconButton
        ref={saveButtonRef}
        onMouseDown={(e) => handleMouseDown(e, saveButtonRef)}
        sx={{
          position: "absolute",
          top: position.y || 40,
          left: position.x || "auto",
          right: position.x ? "auto" : 0,
          border: "1px solid",
          backgroundColor: "primary",
          "&:hover": {
            color: "primary.main",
          },
          zIndex: 999,
          display: !opened ? "none" : "",
          cursor: isDragging ? "grabbing" : "grab",
        }}
        size="small"
        onClick={() => setOpened(!opened)}
      >
        <SaveIcon />
      </IconButton>

      <Box
        ref={filterBoxRef}
        onMouseDown={(e) => {
          if (e.target.closest(".draggable-handle")) {
            handleMouseDown(e, filterBoxRef);
          }
        }}
        sx={{
          position: "absolute",
          width: isCollapsed ? 50 : 200,
          height: isCollapsed && 250 ? 250 : 550,
          border: "1px solid",
          borderRadius: "7px",
          backdropFilter: `blur(${brightness / 10}px)`,
          boxShadow: "0px 4px 12px rgba(0, 0, 0, 0.1)",
          top: position.y || 100,
          left: position.x || "auto",
          right: position.x ? "auto" : 0,
          display: opened ? "none" : "",
          zIndex: 999,
        }}
      >
        {/* Draggable handle area */}
        <Typography
          component="div"
          className="draggable-handle"
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            cursor: isDragging ? "grabbing" : "grab",
            padding: "8px",
          }}
        >
          <Switch
            size="small"
            checked={isCollapsed}
            onChange={(e) => setIsCollapsed(e.target.checked)}
          />
          <span style={{ display: isCollapsed ? "none" : "" }}>
            <Tooltip title="Brightness">
              <IconButton onClick={() => setBrightnessOpen(true)}>
                <LightModeIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Close">
              <IconButton
                onClick={() => setOpened((prev) => !prev)}
                size="small"
                sx={{ color: TEXT_COLORS.primary }}
              >
                <CloseIcon />
              </IconButton>
            </Tooltip>
          </span>
        </Typography>

        {/* Draggable content area */}
        <Box>{children}</Box>
      </Box>
      <Brightness
        open={brightnessOpen}
        setOpen={setBrightnessOpen}
        value={brightness}
        setValue={setBrightness}
      />
    </Fragment>
  );
};

ApplyFilter.propTypes = {
  children: PropTypes.node.isRequired,
  setFilterBoxState: PropTypes.func.isRequired,
};
export default ApplyFilter;
