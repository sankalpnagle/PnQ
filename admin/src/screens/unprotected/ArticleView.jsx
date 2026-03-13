import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { Box, Typography, Card, CircularProgress } from "@mui/material";
import PropTypes from "prop-types";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import ImageCarousel from "../../screen-components/unprotected-components/Carousel";
import axiosInstance from "../../../axiosConfig";
import PerceptionLogo from "../../@core/pAndQ";
import PrintView from "../../screen-components/un-protected/PrintView";
import { BACKGROUND_COLORS, TEXT_COLORS } from "../../constants/colors";

function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          <Typography>{children}</Typography>
        </Box>
      )}
    </div>
  );
}

CustomTabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired,
};

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    "aria-controls": `simple-tabpanel-${index}`,
  };
}

const ArticleView = () => {
  const [articleData, setArticleData] = useState(null);
  const [fetchArticleLoading, setFetchArticleLoading] = useState(false);
  const [value, setValue] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [textContent, setTextContent] = useState("");
  const [multipleImages, setMultipleImages] = useState([]);
  const [iframeLoading, setIframeLoading] = useState(true);

  const [openPrintView, setOpenPrintView] = useState(false);

  const { id } = useParams();
  const handleChange = (event, newValue) => {
    setValue(newValue);
    setIframeLoading(true);
  };
  const tabValue = (type) => {
    let value;
    if (type === "jpg") {
      value = 0;
    } else if (type === "htm") {
      value = 1;
    } else if (type === "pdf") {
      value = 2;
    }
    return value;
  };
  useEffect(() => {
    const getArticleHeader = async () => {
      setFetchArticleLoading(true);
      try {
        const response = await axiosInstance.get(`/articleView/`, {
          params: {
            articleCode: id,
          },
        });

        if (response.status === 200) {
          setArticleData(response.data);
          const type = tabValue(response.data.defaultType);
          setValue(type);
        } else {
          console.error(`Error: ${response.status}`);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setFetchArticleLoading(false);
      }
    };

    getArticleHeader();
  }, [id]);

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

  useEffect(() => {
    document.title = articleData
      ? articleData?.headlines
      : "Perception & Quant";
  }, [articleData]);

  useEffect(() => {
    const fetchData = async (url, callback, type) => {
      try {
        const response = await axios.get(url);
        if (type === 0) {
          callback(response.data.imageUrls);
        } else {
          callback(response.data);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    if (value === 3 && articleData?.TXTPATH) {
      fetchData(articleData.TXTPATH, setTextContent, 3);
    }

    if (value === 0 && articleData?.JPGPATH) {
      fetchData(articleData.JPGPATH, setMultipleImages, 0);
    }
  }, [value, articleData]);

  const handleIframeLoad = () => {
    setIframeLoading(false);
  };

  const articleInfo = [
    { label: "Media Type", value: articleData?.media },
    { label: "Publication Type", value: articleData?.publicationType },
    { label: "Publication", value: articleData?.publicationName },
    { label: "Language", value: articleData?.language },
    { label: "Page Number", value: articleData?.pageNumber },
    {
      label: "Size",
      value: articleData?.space
        ? Math.round(
            parseFloat(articleData.space.toString().replace(/[^0-9.]/g, ""))
          ) + " sq. cm."
        : "",
    },
    { label: "Circulation", value: articleData?.circulation },
    { label: "Edition", value: articleData?.publicationName },
  ];

  return (
    <Box sx={{ p: 1 }}>
      {/* header part */}
      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        height={50}
      >
        <PerceptionLogo />
        <PerceptionLogo />
      </Box>
      {/* mid information section */}
      <Card
        sx={{
          mt: 1,
        }}
      >
        <Box
          sx={{
            backgroundColor: "var(--foreground)",
            display: "flex",
            justifyContent: "space-between",
            px: 1,
          }}
        >
          <Typography fontSize={"0.9em"} color={BACKGROUND_COLORS.white}>
            {articleData?.headlines}
          </Typography>
          <Typography fontSize={"0.9em"} color={BACKGROUND_COLORS.white}>
            {articleData?.articleDate}
          </Typography>
        </Box>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 4, py: 1, px: 1 }}>
          {articleInfo.map((info, index) => (
            <Typography key={index} sx={{ color: "primary.main" }}>
              {info.label}: <span>{info.value}</span>
            </Typography>
          ))}
        </Box>
      </Card>
      <Card
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: 3, // padding-left + padding-right = 0.75rem * 3 = 12px
          mt: 1, // margin-top = 0.25rem * 1 = 8px
        }}
      >
        <Box sx={{ borderBottom: 1, borderColor: "divider", display: "flex" }}>
          <Tabs value={value} onChange={handleChange} aria-label="type tabs">
            <Tab label="IMAGE" {...a11yProps(0)} />
            <Tab label="HTML" {...a11yProps(1)} />
            <Tab label="PDF" {...a11yProps(2)} />
            <Tab label="TEXT" {...a11yProps(3)} />
          </Tabs>
        </Box>
        {/* handling multiple images */}
      </Card>
      <Card
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          mt: 1,
          border: 1,
          borderColor: (theme) => theme.palette.primary.main,
        }}
      >
        {fetchArticleLoading ? (
          <CircularProgress />
        ) : value === 3 ? (
          <div
            style={{
              minHeight: "800px",
              backgroundColor: BACKGROUND_COLORS.white,
              color: TEXT_COLORS.primary,
              padding: "16px",
            }}
          >
            {textContent ? (
              <pre
                style={{
                  minHeight: "800px",
                  backgroundColor: BACKGROUND_COLORS.white,
                  color: TEXT_COLORS.primary,
                  padding: "16px",
                  whiteSpace: "pre-wrap",
                }}
              >
                {textContent}
              </pre>
            ) : (
              <CircularProgress />
            )}
          </div>
        ) : value === 0 && articleData?.JPGPATH ? (
          <ImageCarousel images={multipleImages} />
        ) : (
          <>
            {iframeLoading && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: "full",
                }}
              >
                <CircularProgress />
              </Box>
            )}
            <iframe
              src={
                value === 1
                  ? articleData?.HTMLPATH
                  : value === 2
                  ? articleData?.PDFPATH
                  : ""
              }
              onLoad={handleIframeLoad}
              frameBorder="0"
              style={{
                width: "100%",
                minHeight: "800px",
                display: iframeLoading ? "none" : "block",
              }}
            />
          </>
        )}
      </Card>
      <PrintView
        open={openPrintView}
        handleClose={() => setOpenPrintView(false)}
        articleData={articleData}
      />
    </Box>
  );
};

export default ArticleView;
