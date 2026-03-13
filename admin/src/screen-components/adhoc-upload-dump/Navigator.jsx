import { useEffect, useState } from "react";
import { Box, CircularProgress, Paper } from "@mui/material";
import BaseButtonGroupTabs from "../../@core/MUI-Core/ButtonGroup";
import PropTypes from "prop-types";
import UploadIcon from "@mui/icons-material/Upload";
import DownloadIcon from "@mui/icons-material/Download";
import LanguageIcon from "@mui/icons-material/Language";
import PrintIcon from "@mui/icons-material/Print";
import usePermissions from "../../hooks/usePermissions";
import { TEXT_COLORS } from "../../constants/colors";

/**
 * Props:
 * - activeTabs: { screen: number|null, mediaType: number|null } // may be null initially
 * - setActiveTabs: fn to update parent's activeTabs
 * - onInit: optional callback called when Navigator computes available tabs:
 *     onInit({ initialActive, tabs, media })
 */
const Navigator = ({ activeTabs, setActiveTabs, onInit }) => {
  const [tabOptions, setTabOptions] = useState([]);
  const [mediaTypeOptions, setMediaTypeOptions] = useState([]);
  const { buttonsPermission, loading } = usePermissions("AdhocUploadDump");

  useEffect(() => {
    if (!buttonsPermission) return;

    // build options in a deterministic order
    const newTabs = [];
    if (buttonsPermission.upload === "Yes")
      newTabs.push({ label: "Upload", icon: UploadIcon });
    if (buttonsPermission.dump === "Yes")
      newTabs.push({ label: "Dump", icon: DownloadIcon });

    const newMedia = [];
    if (
      buttonsPermission.onlineUpload === "Yes" ||
      buttonsPermission.onlineDump === "Yes"
    )
      newMedia.push({ label: "Online", icon: LanguageIcon });
    if (
      buttonsPermission.printUpload === "Yes" ||
      buttonsPermission.printDump === "Yes"
    )
      newMedia.push({ label: "Print", icon: PrintIcon });

    setTabOptions(newTabs);
    setMediaTypeOptions(newMedia);

    const clamp = (prevIdx, len) => {
      if (len === 0) return null;
      if (prevIdx == null) return 0;
      return Math.min(prevIdx, Math.max(len - 1, 0));
    };

    // compute the initial/valid indices and notify parent
    setActiveTabs((prev) => {
      const initial = {
        screen: clamp(prev?.screen ?? null, newTabs.length),
        mediaType: clamp(prev?.mediaType ?? null, newMedia.length),
      };

      // notify parent about initial tabs + available options
      onInit?.({ initialActive: initial, tabs: newTabs, media: newMedia });

      return initial;
    });
  }, [buttonsPermission]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 1 }}>
        <CircularProgress size={20} />
      </Box>
    );
  }

  // (optional) you might want to handle error display here using `error`

  return (
    <Paper
      variant="outlined"
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        p: 0.5,
      }}
    >
      <BaseButtonGroupTabs
        activeTab={activeTabs?.screen ?? 0}
        onTabChange={(idx) =>
          setActiveTabs((prev) => ({ ...(prev || {}), screen: idx }))
        }
        tabs={tabOptions}
      />

      <Box sx={{ color: TEXT_COLORS.muted }}>/</Box>

      <BaseButtonGroupTabs
        activeTab={activeTabs?.mediaType ?? 0}
        onTabChange={(idx) =>
          setActiveTabs((prev) => ({ ...(prev || {}), mediaType: idx }))
        }
        tabs={mediaTypeOptions}
      />
    </Paper>
  );
};

Navigator.propTypes = {
  activeTabs: PropTypes.object,
  setActiveTabs: PropTypes.func.isRequired,
  onInit: PropTypes.func,
};

export default Navigator;
