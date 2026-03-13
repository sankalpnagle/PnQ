import { useState } from "react";
import PropTypes from "prop-types";
import { Box, IconButton, Tooltip } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { CopyToClipboard } from "react-copy-to-clipboard";

const CopyId = ({ id }) => {
  const [copied, setCopied] = useState(false);

  return (
    <Box
      sx={{
        border: "1px solid",
        borderColor: "primary.main",
        borderRadius: "3px",
        padding: "1px 25px",
        display: "flex",
        alignItems: "center",
        gap: 1,
        height: 25,
      }}
    >
      {id}
      <CopyToClipboard text={id} onCopy={() => setCopied(true)}>
        <Tooltip title={copied ? "Copied!" : "Click here to copy"}>
          <IconButton onMouseLeave={() => setCopied(false)} color="primary">
            <ContentCopyIcon sx={{ fontSize: "0.9em" }} />
          </IconButton>
        </Tooltip>
      </CopyToClipboard>
    </Box>
  );
};

CopyId.propTypes = {
  id: PropTypes.number,
};

export default CopyId;
