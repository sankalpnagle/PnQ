import { Stepper, Step, StepLabel, Box } from "@mui/material";
import PropTypes from "prop-types";

const BaseStepper = ({ activeStep, setActiveStep, steps = [] }) => {
  // Define your steps with corresponding icons
  //   const steps = [
  //     { label: "Client", icon: <BusinessIcon fontSize="large" /> },
  //     { label: "Delivery", icon: <Person fontSize="large" /> },
  //   ];

  // Handle icon click to set active step
  const handleStepClick = (index) => {
    setActiveStep(index);
  };

  return (
    <Box
      sx={(theme) => ({
        maxWidth: 200,
        margin: "auto",
        borderRight: `2px solid ${theme.palette.primary.main}`,
      })}
    >
      <Stepper activeStep={activeStep} orientation="vertical" connector={null}>
        {steps.map((step, index) => (
          <Step key={index}>
            <StepLabel
              icon={
                <Box
                  sx={{
                    fontSize: "1.5rem", // smaller icon size
                    color:
                      activeStep === index ? "primary.main" : "text.secondary",
                  }}
                >
                  {step.icon}
                </Box>
              }
              onClick={() => handleStepClick(index)}
              sx={(theme) => ({
                cursor: "pointer",
                flexDirection: "column",
                alignItems: "center",
                borderRadius: "12px",
                px: 1.5,
                py: 1,
                transition: "all 0.3s ease",
                backgroundColor:
                  activeStep === index
                    ? theme.palette.action.hover
                    : "transparent",

                "&:hover": {
                  backgroundColor: theme.palette.action.selected,
                },

                "& .MuiStepLabel-label": {
                  whiteSpace: "nowrap",
                  textOverflow: "ellipsis",
                  fontWeight: 800,
                  fontSize: "0.75rem",
                  textAlign: "center",
                  color:
                    activeStep === index
                      ? theme.palette.primary.main
                      : theme.palette.text.secondary,
                  mt: 0.5,
                },
              })}
            >
              {step.label}
            </StepLabel>
          </Step>
        ))}
      </Stepper>
    </Box>
  );
};

BaseStepper.propTypes = {
  activeStep: PropTypes.number.isRequired,
  setActiveStep: PropTypes.func.isRequired,
  steps: PropTypes.array.isRequired,
};

export default BaseStepper;
