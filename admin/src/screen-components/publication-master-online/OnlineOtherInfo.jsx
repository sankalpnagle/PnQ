import {
  Box,
  CircularProgress,
  Divider,
  Grid,
  Typography,
} from "@mui/material";
import { format } from "date-fns";
import YesOrNo from "../../@core/YesOrNo";
import { useEffect, useState } from "react";
import CustomTextField from "../../@core/CutsomTextField";
import { styled } from "@mui/system";
import PropTypes from "prop-types";
import FormAction from "./FormAction";
import toast from "react-hot-toast";
import {
  getPublicationDetails,
  updatePublicationDetails,
} from "../../api/masters/publicationMaster";
import BaseDatePicker from "../../@core/MUI-Core/BaseDatePicker";

const StyledTypography = styled(Typography)(({ theme }) => ({
  color: theme.palette.primary.main,
  fontSize: "1em",
}));

const OnlineOtherInfo = ({ handleClose, publicationId, tabValue }) => {
  const [publicationScore, setPublicationScore] = useState("");

  // Online specific metrics
  const [monthlyTraffic, setMonthlyTraffic] = useState("");
  const [articleReach, setArticleReach] = useState("");
  const [monthlyUniqueVisitors, setMonthlyUniqueVisitors] = useState("");
  const [mediaType, setMediaType] = useState("");
  const [deviceViewSplit, setDeviceViewSplit] = useState("");
  const [rankingIndia, setRankingIndia] = useState("");
  const [rankingIndustry, setRankingIndustry] = useState("");
  const [googleSearch, setGoogleSearch] = useState("");
  const [bingSearch, setBingSearch] = useState("");

  // Subscription
  const [type, setType] = useState("");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  const [fetchLoading, setFetchLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);

  // Destructured states
  const [publicationMetricsLocal, setPublicationMetrics] = useState({
    publicationScore: null,
    monthlyTraffic: null,
    articleReach: null,
    monthlyUniqueVisitors: null,
    mediaType: null,
    deviceViewSplit: null,
    rankingIndia: null,
    rankingIndustry: null,
    googleSearch: null,
    bingSearch: null,
  });
  const [subscriptionLocal, setSubscription] = useState({
    type: null,
    startDate: null,
    endDate: null,
  });

  const fetchPublicationData = async () => {
    try {
      setFetchLoading(true);
      const data = await getPublicationDetails("online", publicationId);
      setPublicationMetrics(data?.publicationMetrics);
      setSubscription(data?.subscription);

      // Local state update
      setPublicationScore(data?.publicationMetrics?.publicationScore);
      setMonthlyTraffic(data?.publicationMetrics?.monthlyTraffic);
      setArticleReach(data?.publicationMetrics?.articleReach);
      setMonthlyUniqueVisitors(data?.publicationMetrics?.monthlyUniqueVisitors);
      setMediaType(data?.publicationMetrics?.mediaType);
      setDeviceViewSplit(data?.publicationMetrics?.deviceViewSplit);
      setRankingIndia(data?.publicationMetrics?.rankingIndia);
      setRankingIndustry(data?.publicationMetrics?.rankingIndustry);
      setGoogleSearch(data?.publicationMetrics?.googleSearch);
      setBingSearch(data?.publicationMetrics?.bingSearch);

      let localType = data?.subscription?.type?.toUpperCase();
      setType(localType);
      if (data?.subscription?.startDate && data?.subscription?.endDate) {
        setStartDate(
          format(data?.subscription?.startDate, "yyyy-MM-dd HH:mm:ss")
        );
        setEndDate(format(data?.subscription?.endDate, "yyyy-MM-dd HH:mm:ss"));
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setFetchLoading(false);
    }
  };

  useEffect(() => {
    if (tabValue && publicationId) {
      fetchPublicationData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publicationId, tabValue]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setUpdateLoading(true);
      const requestData = {
        publicationId,
      };
      const publicationMetrics = {};
      const subscription = {};

      // Publication score
      if (publicationScore !== publicationMetricsLocal?.publicationScore) {
        publicationMetrics.publicationScore = Number(publicationScore);
      }

      // Online specific metrics
      if (monthlyTraffic !== publicationMetricsLocal?.monthlyTraffic) {
        publicationMetrics.monthlyTraffic = Number(monthlyTraffic);
      }
      if (articleReach !== Math.round(publicationMetricsLocal?.articleReach)) {
        publicationMetrics.articleReach = Number(articleReach);
      }
      if (
        monthlyUniqueVisitors !==
        Math.round(publicationMetricsLocal?.monthlyUniqueVisitors)
      ) {
        publicationMetrics.monthlyUniqueVisitors = Number(
          monthlyUniqueVisitors
        );
      }
      if (mediaType !== publicationMetricsLocal?.mediaType) {
        publicationMetrics.mediaType = mediaType;
      }
      if (deviceViewSplit !== publicationMetricsLocal?.deviceViewSplit) {
        publicationMetrics.deviceViewSplit = deviceViewSplit;
      }
      if (rankingIndia !== Math.round(publicationMetricsLocal?.rankingIndia)) {
        publicationMetrics.rankingIndia = Number(rankingIndia);
      }
      if (
        rankingIndustry !== Math.round(publicationMetricsLocal?.rankingIndustry)
      ) {
        publicationMetrics.rankingIndustry = Number(rankingIndustry);
      }
      if (googleSearch !== publicationMetricsLocal?.googleSearch) {
        publicationMetrics.googleSearch = Number(googleSearch);
      }
      if (bingSearch !== publicationMetricsLocal?.bingSearch) {
        publicationMetrics.bingSearch = Number(bingSearch);
      }

      // Subscription
      if (type !== subscriptionLocal?.type) {
        subscription.type = type.toUpperCase();
      }
      if (
        startDate !==
        format(subscriptionLocal?.startDate, "yyyy-MM-dd HH:mm:ss")
      ) {
        subscription.startDate = format(startDate, "yyyy-MM-dd HH:mm:ss");
      }
      if (
        endDate !== format(subscriptionLocal?.endDate, "yyyy-MM-dd HH:mm:ss")
      ) {
        subscription.endDate = format(endDate, "yyyy-MM-dd HH:mm:ss");
      }

      if (Object.keys(publicationMetrics).length) {
        requestData.publicationMetrics = publicationMetrics;
      }
      if (Object.keys(subscription).length) {
        requestData.subscription = subscription;
      }
      if (Object.keys(requestData).length === 1) {
        toast.error("No data to save.");
        return;
      }
      const response = await updatePublicationDetails("online", requestData);
      if (response.status === 200) {
        toast.success(response.data.processStatus.message);
        setPublicationMetrics(null);
        setSubscription(null);
        fetchPublicationData();
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setUpdateLoading(false);
    }
  };

  const onlineMetrics = [
    {
      label: "Monthly Traffic",
      value: monthlyTraffic,
      setValue: setMonthlyTraffic,
    },
    {
      label: "Reach",
      value: articleReach,
      setValue: setArticleReach,
    },
    {
      label: "Visitors",
      value: monthlyUniqueVisitors,
      setValue: setMonthlyUniqueVisitors,
    },
    {
      label: "Media Type",
      value: mediaType,
      setValue: setMediaType,
    },
    {
      label: "Device View",
      value: deviceViewSplit,
      setValue: setDeviceViewSplit,
    },
    {
      label: "Ranking India",
      value: rankingIndia,
      setValue: setRankingIndia,
    },
    {
      label: "Ranking Industry",
      value: rankingIndustry,
      setValue: setRankingIndustry,
    },
    {
      label: "Google Search",
      value: googleSearch,
      setValue: setGoogleSearch,
    },
    {
      label: "Bing Search",
      value: bingSearch,
      setValue: setBingSearch,
    },
  ];

  return (
    <form className="p-1 border rounded-md" onSubmit={handleSubmit}>
      {fetchLoading ? (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CircularProgress />
        </Box>
      ) : (
        <>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <StyledTypography>Metrics</StyledTypography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <CustomTextField
                  width={"100%"}
                  type={"number"}
                  placeholder={"Publication Score"}
                  value={publicationScore}
                  setValue={setPublicationScore}
                  isMediumSize
                />
              </Grid>
              {onlineMetrics.map((item, index) => (
                <Grid item xs={12} md={6} key={index}>
                  <CustomTextField
                    width={"100%"}
                    type={item.label === "Media Type" ? "text" : "number"}
                    placeholder={item.label}
                    value={item.value}
                    setValue={item.setValue}
                    isMediumSize
                  />
                </Grid>
              ))}
            </Grid>
          </Box>
          <Divider sx={{ my: 1 }} />
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <StyledTypography>Subscription</StyledTypography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <YesOrNo
                  mapValue={["VENDOR"]}
                  placeholder="Type"
                  value={type}
                  setValue={setType}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <BaseDatePicker
                  label="Start Date"
                  value={startDate}
                  onChange={(value) => setStartDate(value)}
                  showTime
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <BaseDatePicker
                  label="End Date"
                  value={endDate}
                  onChange={(value) => setEndDate(value)}
                  showTime
                />
              </Grid>
            </Grid>
          </Box>
        </>
      )}

      <Divider sx={{ my: 1 }} />
      <FormAction handleClose={handleClose} updateLoading={updateLoading} />
    </form>
  );
};

OnlineOtherInfo.propTypes = {
  handleClose: PropTypes.func,
  publicationId: PropTypes.string.isRequired,
  tabValue: PropTypes.number.isRequired,
};

export default OnlineOtherInfo;
