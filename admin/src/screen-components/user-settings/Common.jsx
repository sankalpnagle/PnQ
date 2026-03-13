/* eslint-disable react-hooks/exhaustive-deps */
import { Box, MenuItem, Select, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import ActionHeader from "./ActionHeader";
import toast from "react-hot-toast";

const settings = [
  {
    id: 1,
    label: "Top Filter Position",
    default: "bottom",
    options: ["top", "bottom"],
  },
  {
    id: 2,
    label: "Auto Fetch Articles",
    default: "on",
    options: ["on", "off"],
  },
  {
    id: 3,
    label: "Notification Sound",
    default: "on",
    options: ["on", "off"],
  },
];

const CommonSettings = () => {
  const [selectedValue, setSelectedValue] = useState("bottom");
  const [autoFetch, setAutoFetch] = useState("on");
  const [playSound, setPlaySound] = useState("");

  const common = localStorage.getItem("common");

  useEffect(() => {
    const commonSettings = JSON.parse(common);
    if (commonSettings?.notificationSound) {
      setPlaySound(commonSettings?.notificationSound || "on");
      setAutoFetch(commonSettings?.autoFetchArticles || "on");
    }
  }, []);

  const handleClear = () => {
    setSelectedValue("bottom");
    setPlaySound("on");
    setAutoFetch("on");

    localStorage.setItem("common", JSON.stringify({}));
  };

  const handleSave = () => {
    const activeSettings = JSON.parse(localStorage.getItem("common")) || {};
    localStorage.setItem(
      "common",
      JSON.stringify({
        ...activeSettings,
        filterPosition: selectedValue,
        notificationSound: playSound,
        autoFetchArticles: autoFetch,
      })
    );
    toast.success("Settings saved successfully!");
  };

  const handleSelectChange = (label, value) => {
    if (label === "Top Filter Position") {
      setSelectedValue(value);
    } else if (label === "Notification Sound") {
      setPlaySound(value);
    } else if (label === "Auto Fetch Articles") {
      setAutoFetch(value);
    }
  };

  return (
    <Box sx={{ margin: 5, width: "100%" }}>
      <ActionHeader
        clearTooltip="Clear all selections."
        onClear={handleClear}
        saveTooltip="Save all changes"
        onCheck={handleSave}
      />
      {settings.map((setting) => (
        <Box
          key={setting.id}
          sx={{
            width: "100%",
            border: "1px solid var(--border)",
            borderRadius: "4px",
            p: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mt: 1,
          }}
        >
          <Typography>{setting.label}</Typography>
          <Select
            size="small"
            sx={{ width: 150 }}
            value={
              setting.label === "Top Filter Position"
                ? selectedValue
                : setting.label === "Notification Sound"
                ? playSound
                : autoFetch
            }
            onChange={(e) => handleSelectChange(setting.label, e.target.value)}
          >
            {setting.options.map((option) => (
              <MenuItem value={option} key={option}>
                {option}
              </MenuItem>
            ))}
          </Select>
        </Box>
      ))}
    </Box>
  );
};

export default CommonSettings;
