import { Box, Typography } from "@mui/material";
import { FaExternalLinkAlt } from "react-icons/fa";
import PropTypes from "prop-types";
import { url_mongo } from "../../../../constants/baseUrl";
import toast from "react-hot-toast";
import axiosInstance from "../../../../../axiosConfig";

const ArticleView = ({ selectedArticle }) => {
  const handleViewOpen = async (id) => {
    try {
      const response = await axiosInstance.get(`/encryptId/?articleId=${id}`);
      if (response.data.responseData.statusCode === 1) {
        const link = response.data.responseData.data.result;
        window.open(`/articleView/download-file/${link}`, "_blank");
      }
    } catch (error) {
      toast.error("Error while opening the link.");
    }
  };
  return (
    <Box width={"100%"} height={"100vh"}>
      <Typography
        variant="h6"
        component={"a"}
        display="flex"
        alignItems="center"
        gap={1}
        fontSize={"0.9em"}
        className="underline text-primary"
      >
        <Typography
          onClick={() => handleViewOpen(selectedArticle?.articleId)}
          className="flex cursor-pointer"
          fontSize={"0.9em"}
        >
          Article View <FaExternalLinkAlt style={{ fontSize: "1.2em" }} />
        </Typography>
      </Typography>
      {selectedArticle && selectedArticle?.articleId && (
        <iframe
          title="PDF Viewer"
          src={`${
            url_mongo +
            "/" +
            `readArticleFile/?articleId=${selectedArticle?.articleId}&fileType=pdf`
          }`}
          style={{
            height: "100%",
            width: "100%",
          }}
        />
      )}
    </Box>
  );
};

// Define PropTypes for the component
ArticleView.propTypes = {
  selectedArticle: PropTypes.shape({
    link: PropTypes.string,
    articleId: PropTypes.number,
    uploadInfo: PropTypes.shape({
      uploadId: PropTypes.string,
    }),
  }),
};

export default ArticleView;
