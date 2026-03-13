import { Box, Grid, Tab, Tabs, useTheme } from "@mui/material";
import { useState } from "react";
import { alpha } from "@mui/material/styles";
import ManualSendMailTab from "../screen-components/manual-send-mail/ManualSendMailTab";
import DeletedArticlesTab from "../screen-components/manual-send-mail/DeletedArticlesTab";
import MailerClustersTab from "../screen-components/manual-send-mail/MailerClustersTab";
import MailIcon from "@mui/icons-material/Mail";
import DeleteIcon from "@mui/icons-material/Delete";
import CategoryIcon from "@mui/icons-material/Category";
import usePermissions from "../hooks/usePermissions";

const ManualSendmail = () => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);
  const { buttonsPermission } = usePermissions("ManualSendMail");

  // Check permission for mailerCluster
  const hasMailerClusterPermission = (() => {
    if (!buttonsPermission) return false;
    if (Array.isArray(buttonsPermission)) {
      const btn = buttonsPermission.find((b) => b.buttonId === "mailerCluster");
      return btn
        ? btn.permission === true ||
        btn.permission === "Yes" ||
        btn.permission === 1
        : false;
    }
    return (
      buttonsPermission["mailerCluster"] === true ||
      buttonsPermission["mailerCluster"] === "Yes" ||
      buttonsPermission["mailerCluster"] === 1
    );
  })();

  const handleTabChange = (_, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Grid sx={{ px: 2 }} container spacing={1}>
      <Grid item xs={12}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            bgcolor: theme.palette.background.paper,
            borderRadius: 2,
            py: 0.5,
            px: 1.5,
            boxShadow: theme.shadows[1],
          }}
        >
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            centered
            TabIndicatorProps={{ sx: { display: "none" } }}
            sx={{
              "& .MuiTab-root": {
                textTransform: "none",
                fontWeight: 500,
                borderRadius: 2,
                px: 2,
                mx: 0.5,
                minHeight: 36,
                transition: "all 0.2s ease",
                color: "text.secondary",
              },
              "& .Mui-selected": {
                color: "primary.main",
                bgcolor: alpha(
                  theme.palette.primary.main,
                  theme.palette.mode === "light" ? 0.12 : 0.25
                ),
                boxShadow: theme.shadows[2],
              },
            }}
          >
            <Tab
              icon={<MailIcon />}
              iconPosition="start"
              label="Manual send mail"
              value={0}
            />
            <Tab
              icon={<DeleteIcon />}
              iconPosition="start"
              label="Deleted articles"
              value={1}
            />
            {hasMailerClusterPermission && (
              <Tab
                icon={<CategoryIcon />}
                iconPosition="start"
                label="Mailer Clusters"
                value={2}
              />
            )}
          </Tabs>
        </Box>
      </Grid>
      <Grid item xs={12}>
        {activeTab === 0 && <ManualSendMailTab />}
        {activeTab === 1 && <DeletedArticlesTab />}
        {activeTab === 2 && hasMailerClusterPermission && <MailerClustersTab />}
      </Grid>
    </Grid>
  );
};

export default ManualSendmail;
