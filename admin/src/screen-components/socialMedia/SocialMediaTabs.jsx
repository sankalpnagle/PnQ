import PropTypes from "prop-types";
import { Tabs, Tab, Box, Typography, Paper } from "@mui/material";
import XIcon from "@mui/icons-material/X";
import YouTubeIcon from "@mui/icons-material/YouTube";
import FacebookIcon from "@mui/icons-material/Facebook";
import InstagramIcon from "@mui/icons-material/Instagram";
import { SOCIAL_MEDIA_COLORS } from "../../constants/colors";

// Define your social media tabs data
const socialMediaTabs = [
  { label: "X", icon: <XIcon />, color: SOCIAL_MEDIA_COLORS.twitter },
  { label: "YouTube", icon: <YouTubeIcon />, color: SOCIAL_MEDIA_COLORS.youtube },
  { label: "Facebook", icon: <FacebookIcon />, color: SOCIAL_MEDIA_COLORS.facebook },
  { label: "Instagram", icon: <InstagramIcon />, color: SOCIAL_MEDIA_COLORS.instagram },
];

const SocialMediaTabs = ({ tabValue, setTabValue }) => {
  const handleChange = (event, newValue) => {
    setTabValue(newValue);
  };

  return (
    <Box
      sx={{
        width: "100%",
        borderRadius: 2,
        boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.1)",
        p: 1,
      }}
      component={Paper}
    >
      <Tabs
        value={tabValue}
        onChange={handleChange}
        variant="fullWidth"
        aria-label="social media tabs"
      >
        {socialMediaTabs.map((tab, index) => (
          <Tab
            key={index}
            icon={
              <Box sx={{ display: "flex", alignItems: "center" }}>
                {tab.icon}
                <Typography variant="body2" sx={{ marginLeft: 1 }}>
                  {tab.label}
                </Typography>
              </Box>
            }
            sx={{
              color: tab.color,
              fontSize: "1rem",
              minHeight: 50,
              "&.Mui-selected": {
                color: tab.color,
              },
            }}
          />
        ))}
      </Tabs>
    </Box>
  );
};

// PropTypes validation
SocialMediaTabs.propTypes = {
  tabValue: PropTypes.number.isRequired,
  setTabValue: PropTypes.func.isRequired,
};

export default SocialMediaTabs;
