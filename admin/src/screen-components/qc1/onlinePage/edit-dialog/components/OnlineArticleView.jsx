import PropTypes from "prop-types";
import { Paper } from "@mui/material";
// import AnimatedLinkButton from "../../../../@core/AnimatedHyperlink";

const OnlineArticleView = ({ iframeURI, row }) => {
  return (
    <Paper sx={{ width: "100%", p: 1, mt: 1.5 }} variant="outlined">
      <iframe
        src={iframeURI || row?.feedInfo?.link}
        frameBorder="0"
        style={{ width: "100%", height: "100vh" }}
        title="Article Viewer"
      />
    </Paper>
  );
};

OnlineArticleView.propTypes = {
  iframeURI: PropTypes.string,
  row: PropTypes.shape({
    feedInfo: PropTypes.shape({
      link: PropTypes.string,
    }),
  }),
};

export default OnlineArticleView;
