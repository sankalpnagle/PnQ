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

const OtherInfo = ({
  // FieldWrapper,
  // FieldLabel,
  handleClose,
  publicationId,
  tabValue,
  screen,
}) => {
  const [coverage, setCoverage] = useState("");
  const [publicationScore, setPublicationScore] = useState("");
  const [adRates, setAdRates] = useState("");
  const [tier, setTier] = useState("");
  const [circulation, setCirculation] = useState("");
  // for online only
  const [monthlyTraffic, setMonthlyTraffic] = useState("");
  const [articleReach, setArticleReach] = useState("");
  const [monthlyUniqueVisitors, setMonthlyUniqueVisitors] = useState("");
  const [mediaType, setMediaType] = useState("");
  const [deviceViewSplit, setDeviceViewSplit] = useState("");
  const [rankingIndia, setRankingIndia] = useState("");
  const [rankingIndustry, setRankingIndustry] = useState("");
  const [googleSearch, setGoogleSearch] = useState("");
  const [bingSearch, setBingSearch] = useState("");

  //   * subscription
  const [type, setType] = useState("");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  //   * priority
  const [publication, setPublication] = useState("");
  const [language, setLanguage] = useState("");
  const [level1, setLevel1] = useState("");
  const [level2, setLevel2] = useState("");
  const [level3, setLevel3] = useState("");

  const [fetchLoading, setFetchLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);

  // * destructured states
  const [publicationMetricsLocal, setPublicationMetrics] = useState({
    // for both
    publicationScore: null,
    // for print only
    fullCoverage: null,
    adRates: null,
    tier: null,
    circulation: null,
    // for online only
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
  const [priorityLocal, setPriority] = useState({
    publication: null,
    language: null,
    level1: null,
    level2: null,
    level3: null,
  });

  const fetchPublicationData = async () => {
    try {
      setFetchLoading(true);
      const data = await getPublicationDetails(screen, publicationId);
      setPublicationMetrics(data?.publicationMetrics);
      setSubscription(data?.subscription);
      setPriority(data?.priority);

      // * local state update
      setCoverage(data?.publicationMetrics?.fullCoverage ? "Yes" : "No");
      setPublicationScore(data?.publicationMetrics?.publicationScore);
      setAdRates(data?.publicationMetrics?.adRates);
      setTier(data?.publicationMetrics?.tier);
      setCirculation(data?.publicationMetrics?.circulation);
      let localType = data?.subscription?.type.toLowerCase();
      let formattedType =
        localType?.charAt(0)?.toUpperCase() + localType.slice(1);

      setType(formattedType);
      if (data?.subscription?.startDate && data?.subscription?.endDate) {
        setStartDate(
          format(data?.subscription?.startDate, "yyyy-MM-dd HH:mm:ss")
        );
        setEndDate(format(data?.subscription?.endDate, "yyyy-MM-dd HH:mm:ss"));
      }

      setPublication(data?.priority?.publication);
      setLanguage(data?.priority?.language);
      setLevel1(data?.priority?.level1);
      setLevel2(data?.priority?.level2);
      setLevel3(data?.priority?.level3);

      // *  for online
      if (screen === "online") {
        setMonthlyTraffic(data?.publicationMetrics?.monthlyTraffic);
        setArticleReach(data?.publicationMetrics?.articleReach);
        setMonthlyUniqueVisitors(
          data?.publicationMetrics?.monthlyUniqueVisitors
        );
        setMediaType(data?.publicationMetrics?.mediaType);
        setDeviceViewSplit(data?.publicationMetrics?.deviceViewSplit);
        setRankingIndia(data?.publicationMetrics?.rankingIndia);
        setRankingIndustry(data?.publicationMetrics?.rankingIndustry);
        setGoogleSearch(data?.publicationMetrics?.googleSearch);
        setBingSearch(data?.publicationMetrics?.bingSearch);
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
      const priority = {};

      if (screen === "print") {
        if ((coverage === "Yes") !== publicationMetricsLocal?.fullCoverage) {
          publicationMetrics.fullCoverage = coverage === "Yes";
        }
        if (adRates !== publicationMetricsLocal?.adRates) {
          publicationMetrics.adRates = adRates;
        }
        if (tier !== publicationMetricsLocal?.tier) {
          publicationMetrics.tier = tier;
        }
        if (circulation !== publicationMetricsLocal?.circulation) {
          publicationMetrics.circulation = circulation;
        }
      }
      // combine
      if (publicationScore !== publicationMetricsLocal?.publicationScore) {
        publicationMetrics.publicationScore = Number(publicationScore);
      }

      // for online only
      if (screen === "online") {
        if (monthlyTraffic !== publicationMetricsLocal?.monthlyTraffic) {
          publicationMetrics.monthlyTraffic = Number(monthlyTraffic);
        }
        if (
          articleReach !== Math.round(publicationMetricsLocal?.articleReach)
        ) {
          publicationMetrics.articleReach = Number(articleReach);
        }
        if (
          monthlyTraffic !== Math.round(publicationMetricsLocal?.monthlyTraffic)
        ) {
          publicationMetrics.monthlyTraffic = Number(monthlyTraffic);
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
        if (
          rankingIndia !== Math.round(publicationMetricsLocal?.rankingIndia)
        ) {
          publicationMetrics.rankingIndia = Number(rankingIndia);
        }
        if (
          rankingIndustry !==
          Math.round(publicationMetricsLocal?.rankingIndustry)
        ) {
          publicationMetrics.rankingIndustry = Number(rankingIndustry);
        }
        if (googleSearch !== publicationMetricsLocal?.googleSearch) {
          publicationMetrics.googleSearch = Number(googleSearch);
        }
        if (bingSearch !== publicationMetricsLocal?.bingSearch) {
          publicationMetrics.bingSearch = Number(bingSearch);
        }
      }

      // * Subscription
      let localTypeCase = screen === "print" ? type : type.toUpperCase();
      if (localTypeCase !== subscriptionLocal?.type) {
        let localTypeCheck = screen === "print" ? type : type.toUpperCase();
        subscription.type = localTypeCheck;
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

      // * priority
      if (publication !== priorityLocal?.publication) {
        priority.publication = Number(publication);
      }
      if (language !== priorityLocal?.language) {
        priority.language = Number(language);
      }
      if (level1 !== priorityLocal?.level1) {
        priority.level1 = Number(level1);
      }
      if (level2 !== priorityLocal?.level2) {
        priority.level2 = Number(level2);
      }
      if (level3 !== priorityLocal?.level3) {
        priority.level3 = Number(level3);
      }

      if (Object.keys(publicationMetrics).length) {
        requestData.publicationMetrics = publicationMetrics;
      }
      if (Object.keys(subscription).length) {
        requestData.subscription = subscription;
      }
      if (screen === "print") {
        if (Object.keys(priority).length) {
          requestData.priority = priority;
        }
      }
      if (Object.keys(requestData).length === 1) {
        toast.error("No data to save.");
        return;
      }
      const response = await updatePublicationDetails(screen, requestData);
      if (response.status === 200) {
        toast.success(response.data.processStatus.message);
        setPublicationMetrics(null);
        setSubscription(null);
        setPriority(null);
        fetchPublicationData();
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setUpdateLoading(false);
    }
  };

  // shortcut lists

  const priority = [
    {
      label: "Publication",
      value: publication,
      setValue: setPublication,
    },
    {
      label: "Language",
      value: language,
      setValue: setLanguage,
    },
    {
      label: "Level 1",
      value: level1,
      setValue: setLevel1,
    },
    {
      label: "Level 2",
      value: level2,
      setValue: setLevel2,
    },
    {
      label: "Level 3",
      value: level3,
      setValue: setLevel3,
    },
  ];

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

  const printMetrics = [
    {
      label: "Ad Rates",
      value: adRates,
      setValue: setAdRates,
    },
    {
      label: "Tier",
      value: tier,
      setValue: setTier,
    },
    {
      label: "Circulation",
      value: circulation,
      setValue: setCirculation,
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

              {screen === "print" ? (
                <>
                  <Grid item xs={12} md={6}>
                    <YesOrNo
                      mapValue={["Yes", "No"]}
                      placeholder="Coverage"
                      value={coverage}
                      setValue={setCoverage}
                    />
                  </Grid>
                  {printMetrics.map((item, index) => (
                    <Grid item xs={12} md={6} key={index}>
                      <CustomTextField
                        width={"100%"}
                        type={"number"}
                        placeholder={item.label}
                        value={item.value}
                        setValue={item.setValue}
                        isMediumSize
                      />
                    </Grid>
                  ))}
                </>
              ) : (
                <>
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
                </>
              )}
            </Grid>
          </Box>
          <Divider sx={{ my: 1 }} />
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <StyledTypography>Subscription</StyledTypography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <YesOrNo
                  mapValue={["Vendor"]}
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
          {screen === "print" && (
            <>
              <Divider sx={{ my: 1 }} />
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                <StyledTypography>Priority</StyledTypography>
                <Grid container spacing={2}>
                  {priority.map((item, index) => (
                    <Grid item xs={12} md={6} key={index}>
                      <CustomTextField
                        width={"100%"}
                        type={"number"}
                        placeholder={item.label}
                        value={item.value}
                        setValue={item.setValue}
                        isMediumSize
                      />
                    </Grid>
                  ))}
                </Grid>
              </Box>
            </>
          )}
        </>
      )}

      <Divider sx={{ my: 1 }} />
      <FormAction handleClose={handleClose} updateLoading={updateLoading} />
    </form>
  );
};

OtherInfo.propTypes = {
  FieldWrapper: PropTypes.elementType.isRequired,
  FieldLabel: PropTypes.oneOfType([PropTypes.string, PropTypes.elementType])
    .isRequired,
  handleClose: PropTypes.func,
  publicationId: PropTypes.string.isRequired,
  tabValue: PropTypes.number.isRequired,
  screen: PropTypes.string,
};

export default OtherInfo;
