import { Box } from "@mui/material";
import PropTypes from "prop-types";
import ConfigParameter from "./ConfigParameter";
import MailerConfigure from "./MailerConfigure";

const MailerSettings = ({ clientId, setSelectedMainTab }) => {
  const handleConfigNavigate = () => {};

  return (
    <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 3 }}>
      <Box
        sx={{
          bgcolor: "background.paper",
          borderRadius: 2,
          boxShadow: 2,
          p: 2,
        }}
      >
        <ConfigParameter
          clientId={clientId}
          setGlobalTabValue={handleConfigNavigate}
        />
      </Box>

      <Box
        sx={{
          bgcolor: "background.paper",
          borderRadius: 2,
          boxShadow: 2,
          p: 2,
        }}
      >
        <MailerConfigure
          clientId={clientId}
          setSelectedMainTab={setSelectedMainTab}
        />
      </Box>
    </Box>
  );
};

MailerSettings.propTypes = {
  clientId: PropTypes.string.isRequired,
  setSelectedMainTab: PropTypes.func.isRequired,
};

export default MailerSettings;
