import PropTypes from "prop-types";
import { Box, Typography } from "@mui/material";
import { url_mongo } from "../../../../../constants/baseUrl";
import AnimatedLinkButton from "../../../../../@core/AnimatedHyperlink";

const ArticleView = ({ selectedArticle }) => {
  return (
    <Box>
      <Typography component={"div"} sx={{ my: 1 }}>
        <AnimatedLinkButton
          link={`/articleView/download-file/${selectedArticle?.link}`}
        />
      </Typography>

      {selectedArticle && selectedArticle.link && (
        <iframe
          title="PDF Viewer"
          src={`${url_mongo}/${selectedArticle.link}`}
          style={{ width: "100%", height: 600 }}
        />
      )}
    </Box>
  );
};

ArticleView.propTypes = {
  selectedArticle: PropTypes.shape({
    link: PropTypes.string,
  }),
};

export default ArticleView;
