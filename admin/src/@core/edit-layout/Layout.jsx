import { useState } from "react";
import {
  Box,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  MobileStepper,
  Button,
} from "@mui/material";
import SettingsIcon from "@mui/icons-material/Settings";
import KeyboardArrowLeft from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRight from "@mui/icons-material/KeyboardArrowRight";
import LayoutCard from "./LayoutCard";
import PropTypes from "prop-types";

const layouts = [
  {
    id: "standard",
    name: "Standard Layout",
    comps: { header: "left", view: "right", table: "full" },
  },
  {
    id: "full",
    name: "Full Layout",
    comps: { header: "full", table: "full", view: "full" },
  },
  {
    id: "full view",
    name: "Full View",
    comps: { header: "left", view: "right", table: "left" },
  },
];

const Layout = ({ selectedLayout, setSelectedLayout = () => {} }) => {
  const [open, setOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const maxSteps = layouts.length;

  const handleClick = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleNext = () => {
    setActiveStep((prevActiveStep) => prevActiveStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  return (
    <Box>
      <IconButton size="small" onClick={handleClick}>
        <SettingsIcon />
      </IconButton>

      <Dialog open={open} onClose={handleClose}>
        <DialogTitle fontSize={"1em"}>Select Layout</DialogTitle>
        <DialogContent>
          <LayoutCard
            layout={layouts[activeStep]}
            selectedLayout={selectedLayout}
            setSelectedLayout={setSelectedLayout}
          />
          <MobileStepper
            steps={maxSteps}
            position="static"
            activeStep={activeStep}
            nextButton={
              <Button
                size="small"
                onClick={handleNext}
                disabled={activeStep === maxSteps - 1}
              >
                <KeyboardArrowRight />
              </Button>
            }
            backButton={
              <Button
                size="small"
                onClick={handleBack}
                disabled={activeStep === 0}
              >
                <KeyboardArrowLeft />
              </Button>
            }
          />
        </DialogContent>
        <Box sx={{ p: 1 }}>
          <Button
            onClick={handleClose}
            size="small"
            variant="contained"
            fullWidth
          >
            Close
          </Button>
        </Box>
      </Dialog>
    </Box>
  );
};

Layout.propTypes = {
  selectedLayout: PropTypes.object.isRequired,
  setSelectedLayout: PropTypes.func,
};

Layout.defaultProps = {
  setSelectedLayout: () => {},
};
export default Layout;
