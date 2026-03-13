import { useState } from "react";
import PropTypes from "prop-types";
import { IconButton, Tooltip } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { CopyToClipboard } from "react-copy-to-clipboard";

const CopyButton = ({ id }) => {
  const [copied, setCopied] = useState(false);

  return (
    <CopyToClipboard text={id} onCopy={() => setCopied(true)}>
      <Tooltip title={copied ? "Copied!" : "Click to copy"}>
        <IconButton
          onMouseLeave={() => setCopied(false)}
          color="primary"
          size="small"
        >
          <ContentCopyIcon sx={{ fontSize: "1rem" }} />
        </IconButton>
      </Tooltip>
    </CopyToClipboard>
  );
};

CopyButton.propTypes = {
  id: PropTypes.string.isRequired,
};

export default CopyButton;
