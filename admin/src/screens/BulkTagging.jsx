import { useState } from "react";
import { Box, Tabs, Tab, Paper } from "@mui/material";
import PrintIcon from "@mui/icons-material/Print";
import LanguageIcon from "@mui/icons-material/Language";
import PropTypes from "prop-types";
import BulkTaggingContent from "../screen-components/bulkTagging/BulkTaggingContent";

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`bulk-tagging-tabpanel-${index}`}
      aria-labelledby={`bulk-tagging-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 0.5 }}>{children}</Box>}
    </div>
  );
}

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired,
};

function a11yProps(index) {
  return {
    id: `bulk-tagging-tab-${index}`,
    "aria-controls": `bulk-tagging-tabpanel-${index}`,
  };
}

const BulkTagging = () => {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: "100%",
        height: "100%",
        p: 1,
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      <Paper
        elevation={0}
        sx={{ mb: 1, borderRadius: 1.5, width: "100%", maxWidth: "100%" }}
      >
        <Box sx={{ borderBottom: 1, borderColor: "divider", width: "100%" }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            aria-label="bulk tagging tabs"
            sx={{
              width: "100%",
              "& .MuiTab-root": {
                textTransform: "none",
                fontWeight: 600,
                minHeight: 40,
                py: 0.5,
              },
            }}
          >
            <Tab
              icon={<PrintIcon fontSize="small" />}
              iconPosition="start"
              label="Print"
              {...a11yProps(0)}
            />
            <Tab
              icon={<LanguageIcon fontSize="small" />}
              iconPosition="start"
              label="Online"
              {...a11yProps(1)}
            />
          </Tabs>
        </Box>
      </Paper>

      <TabPanel value={activeTab} index={0}>
        <BulkTaggingContent mediaType="print" />
      </TabPanel>

      <TabPanel value={activeTab} index={1}>
        <BulkTaggingContent mediaType="online" />
      </TabPanel>
    </Box>
  );
};

export default BulkTagging;
