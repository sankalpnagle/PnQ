import { Box, Tab, Tabs, Typography } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import ClientInfo from "./ClientInfo";
import SectionOrder from "./SectionOrder";
import MailerSettings from "./MailerSettings";
import PropTypes from "prop-types";
import { getClientSettings } from "../../api/clientmaster/clientDetails";
import useDropdowns from "../../hooks/useDropdowns";

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

const ClientDetail = ({ clientId, setSelectedMainTab }) => {
  const [value, setValue] = useState(0);
  const [defaultMailerLogic, setDefaultMailerLogic] = useState("");

  const { mailerLogicArray } = useDropdowns();

  // Fetch client settings to determine the default mailer logic
  useEffect(() => {
    if (!clientId) return;
    const fetchMailerLogic = async () => {
      try {
        const data = await getClientSettings(clientId);
        setDefaultMailerLogic(data?.mailerInfo?.mailerLogic || "");
      } catch {
        // silently ignore – SectionOrder tab will stay hidden
      }
    };
    fetchMailerLogic();
  }, [clientId]);

  // Resolve logic name and check if it's section-based
  const showSectionOrder = useMemo(() => {
    if (!defaultMailerLogic || !mailerLogicArray.length) return false;
    const logicItem = mailerLogicArray.find(
      (item) => String(item.logicId) === String(defaultMailerLogic),
    );
    const name = (logicItem?.name || "").toLowerCase();
    return name.includes("section");
  }, [defaultMailerLogic, mailerLogicArray]);

  // Build dynamic tabs list
  const tabs = useMemo(() => {
    const list = [{ label: "ClientDetails", key: "clientDetails" }];
    if (showSectionOrder) {
      list.push({ label: "SectionOrder", key: "sectionOrder" });
    }
    list.push({ label: "Mailer Settings", key: "mailerSettings" });
    return list;
  }, [showSectionOrder]);

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
  };

  // Render content based on the active tab's key
  const activeKey = tabs[value]?.key;
  const renderContent = () => {
    switch (activeKey) {
      case "clientDetails":
        return <ClientInfo clientId={clientId} setGlobalTabValue={setValue} />;
      case "sectionOrder":
        return (
          <SectionOrder clientId={clientId} setGlobalTabValue={setValue} />
        );
      case "mailerSettings":
        return (
          <MailerSettings
            clientId={clientId}
            setSelectedMainTab={setSelectedMainTab}
          />
        );
      default:
        return <Typography>Invalid Tab</Typography>;
    }
  };

  return (
    <div>
      {" "}
      <form onSubmit={handleSubmit}>
        <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
          <Tabs
            value={value}
            onChange={handleChange}
            aria-label="basic tabs example"
          >
            {tabs.map((tab, index) => (
              <Tab key={tab.key} label={tab.label} {...a11yProps(index)} />
            ))}
          </Tabs>
        </Box>
        {renderContent()}
      </form>
    </div>
  );
};

ClientDetail.propTypes = {
  clientId: PropTypes.string,
  setSelectedMainTab: PropTypes.func,
};
export default ClientDetail;
