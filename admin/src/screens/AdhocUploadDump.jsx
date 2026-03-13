import { useState } from "react";
import { Grid, CircularProgress, Box } from "@mui/material";
import Navigator from "../screen-components/adhoc-upload-dump/Navigator";
import Online from "../screen-components/adhoc-upload-dump/upload/Online";
import Print from "../screen-components/adhoc-upload-dump/upload/Print";
import Dump from "../screen-components/adhoc-upload-dump/dump/Dump";

/**
 * Parent keeps:
 * - activeTabs (may start null)
 * - tabOptions and mediaTypeOptions (populated by Navigator via onInit)
 * - initialized flag to control when to render main content
 */
const AdhocUploadDump = () => {
  const [activeTabs, setActiveTabs] = useState(null);
  const [tabOptions, setTabOptions] = useState([]);
  const [mediaTypeOptions, setMediaTypeOptions] = useState([]);
  const [initialized, setInitialized] = useState(false);

  // called by Navigator once it computes available options
  const handleNavInit = ({ initialActive, tabs, media }) => {
    setTabOptions(tabs || []);
    setMediaTypeOptions(media || []);
    setActiveTabs(initialActive);
    // consider initialized true only when both indices are non-null (you can relax if needed)
    setInitialized(
      Boolean(
        initialActive &&
          initialActive.screen !== null &&
          initialActive.mediaType !== null
      )
    );
  };

  // compute labels (safe access)
  const screenLabel = activeTabs ? tabOptions[activeTabs.screen]?.label : null;
  const mediaLabel = activeTabs
    ? mediaTypeOptions[activeTabs.mediaType]?.label
    : null;

  return (
    <Grid container spacing={1} p={1}>
      <Grid item xs={12}>
        {/* Navigator must always mount so it can fetch permissions and call onInit */}
        <Navigator
          activeTabs={activeTabs}
          setActiveTabs={setActiveTabs}
          onInit={handleNavInit}
        />
      </Grid>

      <Grid item xs={12}>
        {/* don't render the feature UI until navigator initialized parent */}
        {!initialized ? (
          <Box sx={{ display: "flex", justifyContent: "center", p: 2 }}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            {/* render based on labels (more robust than hard-coded index meanings) */}
            {screenLabel === "Upload" && mediaLabel === "Online" && <Online />}
            {screenLabel === "Upload" && mediaLabel === "Print" && <Print />}

            {screenLabel === "Dump" && (
              <Dump mediaType={mediaLabel === "Print" ? "print" : "online"} />
            )}

            {/* fallback when something is missing */}
            {(!screenLabel || !mediaLabel) && (
              <Box>No permission available for this view.</Box>
            )}
          </>
        )}
      </Grid>
    </Grid>
  );
};

export default AdhocUploadDump;
