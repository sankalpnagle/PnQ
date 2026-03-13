import { Box, Typography, alpha } from "@mui/material";
import LanguageIcon from "@mui/icons-material/Language";
import NewspaperIcon from "@mui/icons-material/Newspaper";
import ImportContactsIcon from "@mui/icons-material/ImportContacts";
import SettingsIcon from "@mui/icons-material/Settings";
import TuneIcon from "@mui/icons-material/Tune";
import { useEffect, useState } from "react";
import useDropdowns from "../../../hooks/useDropdowns";
import SingleSelectDropdown from "../SingleSelect";
import useStore from "../../../store/store";
import PropTypes from "prop-types";

const types = [
  { key: "default", label: "Default", icon: <SettingsIcon />, color: "#3b82f6", gradient: "linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)" },
  { key: "online", label: "Online", icon: <LanguageIcon />, color: "#0d9488", gradient: "linear-gradient(135deg, #0d9488 0%, #2dd4bf 100%)" },
  { key: "print", label: "Print", icon: <NewspaperIcon />, color: "#ea580c", gradient: "linear-gradient(135deg, #ea580c 0%, #fb923c 100%)" },
  { key: "both", label: "Both", icon: <ImportContactsIcon />, color: "#7c3aed", gradient: "linear-gradient(135deg, #7c3aed 0%, #a78bfa 100%)" },
];

const MailerFormatSelector = ({
  mailerLogicAndFormat,
  setMailerLogicAndFormat,
}) => {
  const [activeKey, setActiveKey] = useState("default");

  const { mailerLogicArray: mailerLogicOptions } = useDropdowns();
  const { mailerFormatData: filteredFormats, fetchMailerFormatData } =
    useStore();

  const currentLogicId = mailerLogicAndFormat[`${activeKey}MailerLogic`];

  useEffect(() => {
    if (currentLogicId) {
      fetchMailerFormatData(currentLogicId);
    }
  }, [currentLogicId, fetchMailerFormatData]);

  const handleLogicChange = (value) => {
    setMailerLogicAndFormat((prev) => ({
      ...prev,
      [`${activeKey}MailerLogic`]: value,
    }));
  };

  const handleFormatChange = (value) => {
    setMailerLogicAndFormat((prev) => ({
      ...prev,
      [`${activeKey}MailerFormat`]: value,
    }));
  };

  return (
    <Box
      sx={(theme) => ({
        p: 1.5,
        borderRadius: "8px",
        border: "1px solid",
        borderColor: alpha(theme.palette.divider, 0.1),
        background:
          theme.palette.mode === "dark"
            ? alpha(theme.palette.background.default, 0.3)
            : alpha("#f8fafc", 0.6),
        display: "flex",
        flexDirection: "column",
        height: "100%",
      })}
    >
      {/* ── Section Header ── */}
      <Box
        sx={(theme) => ({
          display: "flex",
          alignItems: "center",
          gap: 0.75,
          mb: 1.5,
          pb: 0.5,
          borderBottom: "2px solid",
          borderImage: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.primary.light}, transparent) 1`,
        })}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 22,
            height: 22,
            borderRadius: "6px",
            background: "var(--gradient-primary)",
            color: "#fff",
            flexShrink: 0,
            "& svg": { color: "#fff !important", fontSize: "inherit" },
          }}
        >
          <TuneIcon />
        </Box>
        <Typography
          variant="subtitle2"
          sx={{
            fontWeight: 700,
            fontSize: "0.8rem",
            letterSpacing: "0.3px",
            color: "primary.main",
          }}
        >
          Choose Mailer Format
        </Typography>
      </Box>

      {/* ── Tab Bar ── */}
      <Box
        sx={(theme) => ({
          display: "flex",
          alignItems: "center",
          borderBottom: "1px solid",
          borderColor: alpha(theme.palette.divider, 0.1),
          mb: 1.5,
        })}
      >
        {types.map((t) => {
          const isActive = activeKey === t.key;
          return (
            <Box
              key={t.key}
              onClick={() => setActiveKey(t.key)}
              sx={(theme) => ({
                display: "flex",
                alignItems: "center",
                gap: 0.5,
                px: 1.2,
                py: 0.7,
                cursor: "pointer",
                borderRadius: "6px 6px 0 0",
                position: "relative",
                transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                userSelect: "none",
                ...(isActive
                  ? {
                    "&::after": {
                      content: '""',
                      position: "absolute",
                      bottom: 0,
                      left: 0,
                      right: 0,
                      height: "2.5px",
                      background: t.gradient,
                      borderRadius: "4px 4px 0 0",
                    },
                  }
                  : {
                    "&:hover": {
                      background: alpha(t.color, 0.05),
                    },
                  }),
                "& svg": {
                  fontSize: "0.95rem",
                  color: isActive ? t.color : theme.palette.text.disabled,
                  transition: "color 0.2s",
                },
              })}
            >
              {t.icon}
              <Typography
                sx={{
                  fontSize: "0.72rem",
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? t.color : "text.secondary",
                  letterSpacing: "0.2px",
                  transition: "all 0.2s",
                }}
              >
                {t.label}
              </Typography>
              {isActive && (
                <Box
                  sx={{
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    background: t.gradient,
                    ml: 0.2,
                    animation: "mfPulse 2s infinite",
                    "@keyframes mfPulse": {
                      "0%": { opacity: 1, transform: "scale(1)" },
                      "50%": { opacity: 0.4, transform: "scale(1.4)" },
                      "100%": { opacity: 1, transform: "scale(1)" },
                    },
                  }}
                />
              )}
            </Box>
          );
        })}
      </Box>

      {/* Dropdowns */}
      <Box sx={{ display: "flex", gap: 1.5, width: "100%", alignItems: "center" }}>
        <Box sx={{ flex: 1 }}>
          <SingleSelectDropdown
            label="name"
            id="logicId"
            options={mailerLogicOptions || []}
            value={mailerLogicAndFormat[`${activeKey}MailerLogic`]}
            onChange={(e) => handleLogicChange(e.target.value)}
            inputLabel={"Logic"}
            menuUp
          />
        </Box>
        <Box sx={{ flex: 1 }}>
          <SingleSelectDropdown
            label="name"
            id="formatId"
            options={filteredFormats || []}
            value={mailerLogicAndFormat[`${activeKey}MailerFormat`]}
            onChange={(e) => handleFormatChange(e.target.value)}
            inputLabel={"Format"}
            menuUp
          />
        </Box>
      </Box>
    </Box>
  );
};

MailerFormatSelector.propTypes = {
  mailerLogicAndFormat: PropTypes.object,
  setMailerLogicAndFormat: PropTypes.func,
};

export default MailerFormatSelector;
