import { Button } from "@mui/material";
import { useState } from "react";

import PropTypes from "prop-types";
import TrackChangesIcon from "@mui/icons-material/TrackChanges";
import StatsModal from "./StatsModal";

const Process = ({ clientId, dateCriteria }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        size="small"
        onClick={async () => {
          setOpen(true);
        }}
        variant="contained"
        startIcon={<TrackChangesIcon />}
      >
        Process & Logs
      </Button>

      <StatsModal
        open={open}
        clientId={clientId}
        dateCriteria={dateCriteria}
        onClose={() => setOpen(false)}
      />
    </>
  );
};

Process.propTypes = {
  clientId: PropTypes.string,
  dateCriteria: PropTypes.number,
};
export default Process;
