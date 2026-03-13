import { Typography } from "@mui/material";
import ClientPriority from "./ClientPriority";
import ClientSelection from "./ClientSelection";
import DateSelection from "./DateSelection";
import CommonSettings from "./Common";
import ThemeMenu from "./ThemeMenu";
import HelpSection from "./HelpSection";
import QCDone from "./QC";
import MasterSettings from "./MasterSettings";

const RenderComponent = ({ menu }) => {
  switch (menu) {
    case "Theme":
      return <ThemeMenu />;
    case "My Client":
      return <ClientSelection />;
    case "Client Priority":
      return <ClientPriority />;
    case "Date Selection":
      return <DateSelection />;
    case "QC":
      return <QCDone />;
    case "Common Settings":
      return <CommonSettings />;
    case "Masters Settings":
      return <MasterSettings />;
    case "Help":
      return <HelpSection />;
    default:
      return <Typography>Invalid Menu</Typography>;
  }
};

export default RenderComponent;
