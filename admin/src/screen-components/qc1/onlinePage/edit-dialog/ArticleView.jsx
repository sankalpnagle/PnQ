import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { CloseOutlined } from "@mui/icons-material";
import { Box, Typography, IconButton, Button, Divider } from "@mui/material";
import { useEffect, useState } from "react";
import VisibilityIcon from "@mui/icons-material/Visibility";
import CalendarViewDayIcon from "@mui/icons-material/CalendarViewDay";

import TextView from "../components/TextView";
import axiosInstance from "../../../../../axiosConfig";
import PerceptionLogo from "../../../../@core/pAndQ";
import BaseSlideModal from "../../../../@core/MUI-Core/BaseSlideModal";

const ArticleView = ({ open, setOpen, clickedArticle }) => {
  const [scrolled, setScrolled] = useState(false);
  const handleClose = () => setOpen(false);
  const [openTextView, setOpenTextView] = useState(false);

  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchAndParseContent = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await axiosInstance.get(
        `/getSocialFeedText?socialFeedId=${clickedArticle?.socialFeedId}`
      );

      if (response.data.responseData.statusCode === 1) {
        setContent(response.data.responseData.data.feedData.text);
      }
    } catch (error) {
      setError("Failed to fetch or parse content");
    } finally {
      setLoading(false);
    }
  };

  // * manage scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 0) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <>
      <BaseSlideModal
        open={open}
        onClose={handleClose}
        size="xxl"
        height={"99vh"}
      >
        {/* Close Button */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            width: "100%",
            p: 1,
          }}
        >
          <IconButton
            onClick={() => setOpen(false)}
            sx={{
              color: "text.secondary",
              "&:hover": {
                backgroundColor: "action.hover",
                color: "text.primary",
              },
            }}
          >
            <CloseOutlined />
          </IconButton>
        </Box>

        {/* Header with Sticky Behavior */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "sticky",
            top: 0,
            height: 60,
            px: 3,
            py: 1,
            zIndex: 10,
            borderBottom: "2px solid",
            borderColor: "divider",
            backgroundColor: scrolled
              ? "rgba(255, 255, 255, 0.95)"
              : "background.paper",
            backdropFilter: scrolled ? "blur(8px)" : "none",
            boxShadow: scrolled ? 3 : 0,
            transition: "all 0.3s ease-in-out",
          }}
        >
          <PerceptionLogo />
          <PerceptionLogo />
        </Box>

        {/* Article Headline */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            px: 2,
            py: 1.5,
            backgroundColor: "primary.main",
            color: "primary.contrastText",
          }}
        >
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 600,
              fontSize: "0.95rem",
              lineHeight: 1.3,
            }}
          >
            {clickedArticle?.headline}
          </Typography>
        </Box>

        {/* Article Metadata */}
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 3,
            py: 2,
            px: 3,
            backgroundColor: "background.paper",
            borderRadius: 1,
            border: "1px solid",
            borderColor: "divider",
            boxShadow: 1,
          }}
        >
          {[
            { label: "News Date", value: clickedArticle?.articleDate },
            { label: "Media Type", value: "Online" },
            { label: "Publication", value: clickedArticle?.publication },
            { label: "Language", value: clickedArticle?.language },
            { label: "Author", value: clickedArticle?.journalist },
            { label: "Edition", value: "Online Web" },
          ].map((item, index) => (
            <Box
              key={index}
              sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
            >
              <Typography
                variant="body2"
                sx={{
                  color: "primary.main",
                  fontWeight: 600,
                  fontSize: "0.85rem",
                }}
              >
                {item.label}:
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: "text.primary",
                  fontSize: "0.85rem",
                }}
              >
                {item.value}
              </Typography>
            </Box>
          ))}
        </Box>

        {/* Action Buttons */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            backgroundColor: "background.paper",
            borderRadius: 1,
            border: "1px solid",
            borderColor: "divider",
            overflow: "hidden",
            mb: 2,
          }}
        >
          <Button
            component={Link}
            href={clickedArticle?.url}
            target="_blank"
            rel="noopener"
            startIcon={<VisibilityIcon />}
            sx={{
              flexGrow: 1,
              py: 1.5,
              borderRadius: 0,
              color: "text.primary",
              "&:hover": {
                backgroundColor: "action.hover",
              },
            }}
          >
            Article View
          </Button>

          <Divider orientation="vertical" flexItem />

          <Button
            onClick={() => {
              setOpenTextView(true);
              fetchAndParseContent();
            }}
            startIcon={<CalendarViewDayIcon />}
            sx={{
              flexGrow: 1,
              py: 1.5,
              borderRadius: 0,
              color: "text.primary",
              "&:hover": {
                backgroundColor: "action.hover",
              },
            }}
          >
            Text
          </Button>
        </Box>

        {/* Article Content */}
        <Box
          sx={{
            width: "100%",
            height: "100%",
            border: "1px solid",
            borderColor: "divider",
            borderRadius: 1,
            overflow: "hidden",
          }}
        >
          <iframe
            src={clickedArticle?.url}
            frameBorder="0"
            width="100%"
            height="800px"
            style={{ display: "block" }}
          />
        </Box>
      </BaseSlideModal>
      <TextView
        open={openTextView}
        setOpen={setOpenTextView}
        content={content}
        loading={loading}
        error={error}
      />
    </>
  );
};

ArticleView.propTypes = {
  open: PropTypes.bool.isRequired,
  setOpen: PropTypes.func.isRequired,
  clickedArticle: PropTypes.shape({
    socialFeedId: PropTypes.string,
    headline: PropTypes.string,
    articleDate: PropTypes.string,
    publication: PropTypes.string,
    language: PropTypes.string,
    journalist: PropTypes.string,
    url: PropTypes.string,
  }),
};
export default ArticleView;
