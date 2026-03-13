import PropTypes from "prop-types";
import Card from "@mui/material/Card";
import AnimatedLinkButton from "../../@core/AnimatedHyperlink";
import { Typography } from "@mui/material";

const ArticleView = ({ selectedArticle }) => {
  const link = selectedArticle?.link;

  return (
    <Card sx={{ width: "100%", height: "100%" }}>
      <Typography component={"div"} my={1}>
        <AnimatedLinkButton link={link} />
      </Typography>
      {link && (
        <iframe
          src={link}
          title="Article"
          width="100%"
          height="100%"
          frameBorder="0"
        />
      )}
    </Card>
  );
};

ArticleView.propTypes = {
  selectedArticle: PropTypes.shape({
    title: PropTypes.string.isRequired,
    link: PropTypes.object,
    props: PropTypes.object,
    href: PropTypes.string,
    content: PropTypes.string.isRequired,
  }),
};

export default ArticleView;
