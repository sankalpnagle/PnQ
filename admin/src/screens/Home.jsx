import {
  Box,
  Grid,
  Typography,
  Stack,
  Button,
  Chip,
  Avatar,
  Divider,
} from "@mui/material";
import { styled, useTheme } from "@mui/system";
import { alpha } from "@mui/material/styles";
import { motion } from "framer-motion";
import TrendingFlatIcon from "@mui/icons-material/TrendingFlat";
import AutoAwesomeMotionIcon from "@mui/icons-material/AutoAwesomeMotion";
import RocketLaunchIcon from "@mui/icons-material/RocketLaunch";
import features from "../constants/features.json";

const StyledTypography = styled(Typography)(({ theme }) => ({
  border: `1px solid ${theme.palette.primary.main}`,
  borderRadius: "3px",
  padding: "10px 30px",
  backdropFilter: "blur(5px)",
  backgroundColor: theme.palette.background.paper,
  textAlign: "center",
  fontWeight: 600,
}));

const animationVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const BouncePill = styled(motion.div)(({ theme }) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: theme.spacing(1),
  borderRadius: 999,
  padding: theme.spacing(1, 2),
  border: `1px solid ${theme.palette.primary.main}`,
  backgroundColor: alpha(theme.palette.background.paper, 0.8),
}));

const GlassCard = styled(motion.div)(({ theme }) => ({
  width: "100%",
  height: "100%",
  borderRadius: theme.spacing(3),
  padding: theme.spacing(4),
  background: alpha(theme.palette.background.paper, 0.9),
  border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
  boxShadow: theme.shadows[10],
}));

const TimelineCard = styled(motion.div)(({ theme }) => ({
  borderRadius: theme.spacing(2),
  padding: theme.spacing(3),
  background: `linear-gradient(135deg, ${alpha(
    theme.palette.primary.main,
    0.08
  )}, ${alpha(theme.palette.primary.light, 0.02)})`,
  border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
  position: "relative",
  overflow: "hidden",
}));

const gradientChips = ["Editorial QC", "Client baskets", "Insights studio"];

const workflowModules = [
  "Upload print + online articles with instant diffing",
  "Curate client baskets and assign QC owners",
  "Register companies, publications, circles and beats",
  "Spin up user accounts with granular approval roles",
  "Track revisions, sign-offs and escalation notes",
];

const automationHighlights = [
  {
    title: "Publication & city setup",
    detail: "Model every city, bureau, publication and brand in one grid.",
  },
  {
    title: "Client & company registry",
    detail: "Build baskets, map SLAs, sync contacts automatically.",
  },
  {
    title: "Mail sequences",
    detail: "Push branded summaries and flagged items without leaving the hub.",
  },
  {
    title: "Reports & analytics",
    detail: "Drill into QC throughput, user productivity and client stories.",
  },
];

const heroVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: (i = 1) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1 },
  }),
};

const cardVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.4 } },
};

const Home = () => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        minHeight: "100%",
        py: { xs: 4, md: 8 },
        px: { xs: 2, md: 4 },
        maxWidth: 1440,
        mx: "auto",
        width: "100%",
        background: `radial-gradient(circle at top, ${alpha(
          theme.palette.primary.light,
          0.2
        )}, ${theme.palette.background.default} 45%)`,
      }}
    >
      <Grid container spacing={4}>
        <Grid item xs={12} md={7}>
          <Stack spacing={3}>
            <BouncePill
              initial={{ y: 0 }}
              animate={{ y: ["0%", "-25%", "0%"] }}
              transition={{ repeat: Infinity, duration: 4 }}
            >
              <TrendingFlatIcon fontSize="small" />
              <Typography variant="body2" fontWeight={600}>
                Fresh drop · November release
              </Typography>
            </BouncePill>

            <motion.div
              variants={heroVariants}
              custom={1}
              initial="hidden"
              animate="visible"
            >
              <Typography
                variant="h3"
                fontWeight={700}
                sx={{ lineHeight: 1.1 }}
              >
                The quality control canvas for every newsroom artifact
              </Typography>
            </motion.div>

            <motion.div
              variants={heroVariants}
              custom={2}
              initial="hidden"
              animate="visible"
            >
              <Typography
                variant="h6"
                color="text.secondary"
                sx={{ maxWidth: 520 }}
              >
                Upload, compare and sign off both print layouts and online
                stories, while every stakeholder sees exactly what changed and
                why.
              </Typography>
            </motion.div>

            <Stack direction="row" spacing={1} flexWrap="wrap">
              {gradientChips.map((label) => (
                <Chip
                  key={label}
                  label={label}
                  sx={{
                    background: `linear-gradient(120deg, ${alpha(
                      theme.palette.primary.main,
                      0.15
                    )}, ${alpha(theme.palette.primary.light, 0.35)})`,
                    borderRadius: 999,
                    fontWeight: 600,
                  }}
                />
              ))}
            </Stack>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <Button
                variant="contained"
                size="large"
                sx={{ borderRadius: 999, px: 4 }}
                endIcon={<RocketLaunchIcon />}
              >
                Launch dashboards
              </Button>
              <Button
                size="large"
                sx={{
                  borderRadius: 999,
                  px: 4,
                  color: theme.palette.text.primary,
                  border: `1px solid ${alpha(theme.palette.text.primary, 0.2)}`,
                }}
                endIcon={<AutoAwesomeMotionIcon />}
              >
                Watch updates
              </Button>
            </Stack>

            <Stack direction="row" spacing={3} alignItems="center">
              <Stack direction="row" spacing={1}>
                {[
                  {
                    label: "QC1",
                    color: alpha(theme.palette.success.light, 0.8),
                  },
                  {
                    label: "QC2",
                    color: alpha(theme.palette.success.main, 0.8),
                  },
                ].map((item, idx) => (
                  <Avatar
                    key={item.label}
                    sx={{
                      width: 44,
                      height: 44,
                      backgroundColor: item.color,
                      color: theme.palette.success.contrastText,
                      border: `2px solid ${theme.palette.background.default}`,
                      marginLeft: idx ? -1 : 0,
                      fontWeight: 700,
                    }}
                  >
                    {item.label}
                  </Avatar>
                ))}
              </Stack>
              <Typography variant="body2" color="text.secondary">
                Teams across in India already collaborating live
              </Typography>
            </Stack>
          </Stack>
        </Grid>

        <Grid item xs={12} md={5}>
          <Stack spacing={3}>
            <GlassCard
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              whileHover={{ y: -6 }}
            >
              <Stack spacing={2}>
                <Chip
                  label="Quality check stack"
                  size="small"
                  sx={{
                    alignSelf: "flex-start",
                    borderRadius: 999,
                    backgroundColor: alpha(theme.palette.primary.main, 0.15),
                    fontWeight: 600,
                  }}
                />
                <Typography variant="h5" fontWeight={700}>
                  Everything from upload to sign-off in one lane
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Build the pipeline once and let every editor follow the same
                  guardrails for online and print.
                </Typography>
                <Stack spacing={1.5} mt={1}>
                  {workflowModules.map((item) => (
                    <Stack
                      key={item}
                      direction="row"
                      spacing={1.5}
                      alignItems="center"
                    >
                      <Box
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          backgroundColor: theme.palette.primary.main,
                        }}
                      />
                      <Typography variant="body2">{item}</Typography>
                    </Stack>
                  ))}
                </Stack>
              </Stack>
            </GlassCard>

            <GlassCard
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              whileHover={{ y: -6 }}
            >
              <Stack spacing={2}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="subtitle2" color="text.secondary">
                    Automations & reporting
                  </Typography>
                  <Divider
                    flexItem
                    orientation="vertical"
                    sx={{
                      borderColor: alpha(theme.palette.text.primary, 0.15),
                    }}
                  />
                </Stack>
                <Typography variant="body2" color="text.secondary">
                  Switch on journeys that keep clients and leadership in the
                  loop while analytics narrate impact.
                </Typography>
                <Grid container spacing={2}>
                  {automationHighlights.map((highlight) => (
                    <Grid key={highlight.title} item xs={12}>
                      <Stack spacing={0.5}>
                        <Typography variant="subtitle2" fontWeight={600}>
                          {highlight.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {highlight.detail}
                        </Typography>
                      </Stack>
                    </Grid>
                  ))}
                </Grid>
                <Button
                  variant="contained"
                  size="large"
                  sx={{ borderRadius: 999, alignSelf: "flex-start", px: 4 }}
                >
                  Build workflows
                </Button>
              </Stack>
            </GlassCard>
          </Stack>
        </Grid>
      </Grid>

      <Stack
        alignItems="center"
        justifyContent="center"
        textAlign="center"
        mt={8}
        mb={4}
      >
        <StyledTypography sx={{ display: "flex", gap: 1 }}>
          What&apos;s New in This Version
          <TrendingFlatIcon />
        </StyledTypography>
      </Stack>

      <Grid container spacing={3}>
        {features.map((feature, index) => (
          <Grid item xs={12} md={6} key={feature.type}>
            <TimelineCard
              variants={animationVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              style={{ height: "100%" }}
            >
              <Stack spacing={1.5}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Chip
                    label={feature.type}
                    size="small"
                    sx={{
                      fontWeight: 600,
                      borderRadius: 999,
                      backgroundColor: alpha(theme.palette.primary.main, 0.15),
                    }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    Drop {index + 1}
                  </Typography>
                </Stack>
                <Typography variant="h6" fontWeight={700}>
                  {feature.name}
                </Typography>
                <Stack spacing={2}>
                  {feature.features.map((sub) => (
                    <Stack
                      key={sub.id}
                      direction="row"
                      spacing={2}
                      alignItems="flex-start"
                    >
                      <Box
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: "50%",
                          backgroundColor: alpha(
                            theme.palette.primary.main,
                            0.18
                          ),
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: 700,
                          color: theme.palette.primary.main,
                        }}
                      >
                        {sub.id}
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        {sub.text}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </Stack>
            </TimelineCard>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default Home;
