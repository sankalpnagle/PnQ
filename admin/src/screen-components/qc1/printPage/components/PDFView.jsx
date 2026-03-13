import { Paper } from "@mui/material";
import PropTypes from "prop-types";
import { useMemo } from "react";
import { url_mongo } from "../../../../constants/baseUrl";

const IMAGE_KIT = "https://ik.imagekit.io/ryyfwnt2f/pnqImage/";
const PDFView = ({ isSticth, defaultLink, paperProps = {} }) => {
  const URI = useMemo(() => {
    if (!defaultLink) return "";

    const timestamp = new Date().getTime();

    return (
      IMAGE_KIT + defaultLink.replace(/\.jpg$/i, ".pdf") + `?v=${timestamp}`
    );
  }, [defaultLink]);
  return (
    <Paper sx={{ width: "100%", p: 1, ...paperProps }} variant="outlined">
      <iframe
        src={!isSticth ? URI : url_mongo + "/" + defaultLink}
        frameBorder="0"
        style={{ width: "100%", height: "100vh", borderRadius: "2px" }}
      />
    </Paper>
  );
};

PDFView.propTypes = {
  isSticth: PropTypes.bool,
  defaultLink: PropTypes.string,
  paperProps: PropTypes.object,
};
export default PDFView;
