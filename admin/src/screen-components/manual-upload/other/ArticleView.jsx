import PropTypes from "prop-types";
import { Box } from "@mui/material";

const ArticleView = ({ articleURL }) => {
  return (
    <Box width={"100%"}>
      <iframe src={articleURL} frameBorder="0" width="100%" height="500px" />
    </Box>
  );
};

ArticleView.propTypes = {
  articleURL: PropTypes.string.isRequired,
};

export default ArticleView;
