import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  TextField,
  Typography,
  CircularProgress,
  alpha,
  IconButton,
  Fade,
  Chip,
  useTheme,
  LinearProgress,
  Tooltip,
  Zoom,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import CategoryIcon from "@mui/icons-material/Category";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import FactoryOutlinedIcon from "@mui/icons-material/FactoryOutlined";
import RocketLaunchOutlinedIcon from "@mui/icons-material/RocketLaunchOutlined";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import BoltIcon from "@mui/icons-material/Bolt";
import { generateAutoQuery } from "./utils";
import axiosInstance from "../../../axiosConfig";
import toast from "react-hot-toast";

// ─── Field config ────────────────────────────────────────────────────
const FIELDS = [
  {
    name: "companyName",
    label: "Company Name",
    icon: BusinessOutlinedIcon,
    placeholder: "Enter company name",
    required: true,
    multiline: false,
  },
  {
    name: "ceo",
    label: "CEO",
    icon: PersonOutlineIcon,
    placeholder: "CEO1, CEO2",
    required: true,
    multiline: false,
  },
  {
    name: "products",
    label: "Products / Brands",
    icon: CategoryIcon,
    placeholder: "product1, product2, product3",
    required: true,
    multiline: true,
    rows: 2,
  },
  {
    name: "keyPeoples",
    label: "Key People",
    icon: GroupsOutlinedIcon,
    placeholder: "person1, person2, person3",
    required: true,
    multiline: true,
    rows: 2,
  },
  {
    name: "companyKeywords",
    label: "Company Keywords",
    icon: BusinessOutlinedIcon,
    placeholder: "keyword1, keyword2",
    required: false,
    multiline: true,
    rows: 2,
  },
  {
    name: "industryKeywords",
    label: "Industry Keywords",
    icon: FactoryOutlinedIcon,
    placeholder: "industry1, industry2",
    required: false,
    multiline: true,
    rows: 2,
  },
];

const AutoGenerateModal = ({
  open,
  handleClose,
  row,
  language,
  fromWhere,
  selectedFullClient,
  fetchBooleanKeywords,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const primary = theme.palette.primary.main;
  const primaryLight = theme.palette.primary.light;
  const primaryDark = theme.palette.primary.dark;
  const contrastText = theme.palette.primary.contrastText;

  const [formValues, setFormValues] = useState({
    companyName: "",
    ceo: "",
    products: "",
    keyPeoples: "",
    companyKeywords: "",
    industryKeywords: "",
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [initialState, setInitialState] = useState(null);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setFormValues({ ...formValues, [e.target.name]: e.target.value });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  useEffect(() => {
    const fetchCompanyDetails = async () => {
      try {
        setFetching(true);
        const companyId =
          fromWhere === "Add" ? selectedFullClient?.companyId : row?.companyId;
        const response = await axiosInstance.get(
          `/companyDetail?companyId=${companyId}`
        );
        if (response.status === 200) {
          let companyDetails = response.data?.responseData.data;
          setInitialState(companyDetails);
          setFormValues({
            companyName: companyDetails?.companyInfo.companyName,
            ceo: companyDetails.keywordInfo && companyDetails?.keywordInfo?.ceo,
            products: companyDetails?.keywordInfo?.product,
            keyPeoples: companyDetails?.keywordInfo?.keyPeople,
            companyKeywords: companyDetails?.keywordInfo?.companyKeyword,
            industryKeywords: companyDetails?.keywordInfo?.industryKeyword,
          });
        }
      } catch (error) {
        toast.error("Something went wrong while fetching.");
      } finally {
        setFetching(false);
      }
    };
    if (open) {
      fetchCompanyDetails();
    }
  }, [open, fromWhere, row?.companyId, selectedFullClient]);

  const validateForm = () => {
    let tempErrors = {};
    if (!formValues.companyName)
      tempErrors.companyName = "Company name is required.";
    if (!formValues.ceo) tempErrors.ceo = "CEO name is required.";
    if (!formValues.products)
      tempErrors.products = "Products/Brands are required.";
    if (!formValues.keyPeoples)
      tempErrors.keyPeoples = "Key peoples are required.";
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const updateCompanyKeyword = async () => {
    try {
      const requestData = {
        ceo: formValues.ceo,
        keyPeople: formValues.keyPeoples,
        product: formValues.products,
        companyKeyword: formValues.companyKeywords,
        industryKeyword: formValues.industryKeywords,
      };
      let companyId =
        fromWhere === "Add" ? selectedFullClient?.companyId : row?.companyId;
      const response = await axiosInstance.put(
        `/updateCompanyKeywords/?companyId=${companyId}`,
        requestData
      );
      console.log(response.data.message.message);
    } catch (error) {
      console.log(error.message);
    }
  };

  const hasFormChanged = () => {
    return (
      formValues.ceo !== initialState?.keywordInfo?.ceo ||
      formValues.products !== initialState?.keywordInfo?.product ||
      formValues.keyPeoples !== initialState?.keywordInfo?.keyPeople ||
      formValues.companyKeywords !== initialState?.keywordInfo?.companyKeyword ||
      formValues.industryKeywords !== initialState?.keywordInfo?.industryKeyword
    );
  };

  const handleSubmit = async () => {
    if (validateForm()) {
      try {
        setLoading(true);
        const query = generateAutoQuery(formValues);
        const requestData = {
          companyId:
            fromWhere === "Add"
              ? selectedFullClient?.companyId
              : row?.companyId,
          companyName:
            fromWhere === "Add"
              ? selectedFullClient?.companyName
              : row?.companyName,
          includeQuery: [{ query, langId: language }],
        };
        const response = await axiosInstance.post("/newBoolean", requestData);
        if (response.data.processStatus.statusCode === 1) {
          toast.success(response.data.processStatus.message);
          handleClose();
          if (hasFormChanged()) {
            await updateCompanyKeyword();
          }
          if (fromWhere === "Edit") {
            fetchBooleanKeywords();
          }
          setFormValues({
            companyName: "",
            ceo: "",
            products: "",
            keyPeoples: "",
            companyKeywords: "",
            industryKeywords: "",
          });
        }
      } catch (error) {
        toast.error("Something went wrong.");
      } finally {
        setLoading(false);
      }
    }
  };

  const filledCount = FIELDS.filter(
    (f) => f.required && formValues[f.name]
  ).length;
  const requiredCount = FIELDS.filter((f) => f.required).length;
  const progressPercent = (filledCount / requiredCount) * 100;
  const allFilled = filledCount === requiredCount;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      TransitionComponent={Fade}
      transitionDuration={350}
      PaperProps={{
        sx: {
          borderRadius: "20px",
          overflow: "hidden",
          background: isDark
            ? theme.palette.background.paper
            : "#fff",
          boxShadow: isDark
            ? `0 30px 80px rgba(0,0,0,0.6), 0 0 0 1px ${alpha(primary, 0.1)}`
            : `0 30px 80px ${alpha(primary, 0.12)}, 0 0 0 1px ${alpha(primary, 0.06)}`,
        },
      }}
    >
      {/* ── Animated top accent bar ── */}
      <Box
        sx={{
          height: 3,
          background: `linear-gradient(90deg, ${primary}, ${primaryLight}, ${primary})`,
          backgroundSize: "200% 100%",
          animation: "shimmer 3s ease-in-out infinite",
          "@keyframes shimmer": {
            "0%": { backgroundPosition: "200% 0" },
            "100%": { backgroundPosition: "-200% 0" },
          },
        }}
      />

      {/* ── Header ── */}
      <Box
        sx={{
          position: "relative",
          px: 3,
          pt: 2,
          pb: 1.5,
          overflow: "hidden",
        }}
      >
        {/* Background pattern */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            opacity: isDark ? 0.03 : 0.025,
            backgroundImage: `radial-gradient(${primary} 1px, transparent 1px)`,
            backgroundSize: "20px 20px",
            pointerEvents: "none",
          }}
        />

        {/* Glow orb */}
        <Box
          sx={{
            position: "absolute",
            top: -30,
            right: 30,
            width: 120,
            height: 120,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${alpha(primary, isDark ? 0.08 : 0.06)}, transparent 70%)`,
            filter: "blur(20px)",
            pointerEvents: "none",
          }}
        />

        <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", position: "relative", zIndex: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            {/* Icon with pulse */}
            <Box sx={{ position: "relative" }}>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: "14px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: `linear-gradient(135deg, ${primary} 0%, ${primaryDark} 100%)`,
                  boxShadow: `0 6px 20px ${alpha(primary, 0.35)}`,
                  position: "relative",
                  zIndex: 1,
                }}
              >
                <AutoAwesomeIcon sx={{ fontSize: "1.3rem", color: contrastText }} />
              </Box>
              {/* Pulse ring */}
              <Box
                sx={{
                  position: "absolute",
                  inset: -4,
                  borderRadius: "18px",
                  border: `2px solid ${alpha(primary, 0.2)}`,
                  animation: "pulse-ring 2.5s ease-out infinite",
                  "@keyframes pulse-ring": {
                    "0%": { transform: "scale(1)", opacity: 1 },
                    "100%": { transform: "scale(1.3)", opacity: 0 },
                  },
                }}
              />
            </Box>

            <Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 800,
                    fontSize: "1.1rem",
                    color: "text.primary",
                    letterSpacing: "-0.03em",
                    lineHeight: 1.3,
                  }}
                >
                  Auto Generate
                </Typography>
                <Chip
                  icon={<BoltIcon sx={{ fontSize: "0.75rem !important", color: `${contrastText} !important` }} />}
                  label="AI"
                  size="small"
                  sx={{
                    fontWeight: 800,
                    fontSize: "0.62rem",
                    height: 20,
                    borderRadius: "6px",
                    background: `linear-gradient(135deg, ${primary}, ${primaryDark})`,
                    color: contrastText,
                    letterSpacing: "0.05em",
                    "& .MuiChip-icon": { ml: "4px" },
                  }}
                />
              </Box>
              <Typography variant="caption" sx={{ color: "text.disabled", fontSize: "0.72rem", mt: 0.2, display: "block" }}>
                Fill in the details to auto-generate boolean queries
              </Typography>
            </Box>
          </Box>

          <IconButton
            onClick={handleClose}
            size="small"
            sx={{
              mt: 0.5,
              color: "text.disabled",
              width: 32,
              height: 32,
              borderRadius: "10px",
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              background: alpha(theme.palette.background.default, 0.5),
              backdropFilter: "blur(8px)",
              "&:hover": {
                background: alpha(theme.palette.error.main, 0.08),
                borderColor: alpha(theme.palette.error.main, 0.2),
                color: "error.main",
              },
              transition: "all 0.25s",
            }}
          >
            <CloseIcon sx={{ fontSize: "0.95rem" }} />
          </IconButton>
        </Box>

        {/* Progress section */}
        <Box sx={{ mt: 2, position: "relative", zIndex: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 0.75 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              {FIELDS.filter((f) => f.required).map((f) => {
                const filled = !!formValues[f.name];
                return (
                  <Tooltip key={f.name} title={f.label} placement="top" arrow>
                    <Box sx={{ transition: "all 0.3s" }}>
                      {filled ? (
                        <CheckCircleIcon sx={{ fontSize: "0.9rem", color: "success.main", transition: "all 0.3s" }} />
                      ) : (
                        <RadioButtonUncheckedIcon sx={{ fontSize: "0.9rem", color: alpha(theme.palette.text.disabled, 0.4) }} />
                      )}
                    </Box>
                  </Tooltip>
                );
              })}
            </Box>
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                fontSize: "0.7rem",
                color: allFilled ? "success.main" : "text.disabled",
              }}
            >
              {allFilled ? "Ready to generate!" : `${filledCount} of ${requiredCount} required`}
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={progressPercent}
            sx={{
              height: 4,
              borderRadius: 2,
              backgroundColor: alpha(theme.palette.divider, 0.08),
              "& .MuiLinearProgress-bar": {
                borderRadius: 2,
                background: allFilled
                  ? `linear-gradient(90deg, ${theme.palette.success.main}, ${theme.palette.success.light || theme.palette.success.main})`
                  : `linear-gradient(90deg, ${primary}, ${primaryLight})`,
                transition: "transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
              },
            }}
          />
        </Box>
      </Box>

      {/* ── Divider ── */}
      <Box sx={{ px: 3 }}>
        <Box sx={{ height: "1px", background: `linear-gradient(90deg, transparent, ${alpha(theme.palette.divider, 0.12)}, transparent)` }} />
      </Box>

      {/* ── Content ── */}
      <DialogContent
        sx={{
          px: 2.5,
          py: 1.5,
          maxHeight: "70vh",
          "&::-webkit-scrollbar": { width: 5 },
          "&::-webkit-scrollbar-track": { background: "transparent" },
          "&::-webkit-scrollbar-thumb": {
            background: alpha(primary, 0.15),
            borderRadius: 10,
            "&:hover": { background: alpha(primary, 0.25) },
          },
        }}
      >
        {fetching ? (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              py: 8,
              gap: 2.5,
            }}
          >
            <Box sx={{ position: "relative" }}>
              <CircularProgress
                size={48}
                thickness={3}
                sx={{
                  color: primary,
                  "& .MuiCircularProgress-circle": {
                    strokeLinecap: "round",
                  },
                }}
              />
              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <AutoAwesomeIcon sx={{ fontSize: "1rem", color: primary, opacity: 0.6 }} />
              </Box>
            </Box>
            <Box sx={{ textAlign: "center" }}>
              <Typography variant="body2" sx={{ color: "text.primary", fontWeight: 600, fontSize: "0.85rem" }}>
                Loading company data
              </Typography>
              <Typography variant="caption" sx={{ color: "text.disabled", fontSize: "0.72rem" }}>
                Fetching details for auto-fill...
              </Typography>
            </Box>
          </Box>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            {FIELDS.map((field, index) => {
              const Icon = field.icon;
              const hasError = !!errors[field.name];
              const hasValue = !!formValues[field.name];

              return (
                <Fade in key={field.name} timeout={200 + index * 80}>
                  <Box>
                    {/* Label row */}
                    <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.5 }}>
                      <Box
                        sx={{
                          width: 28,
                          height: 28,
                          borderRadius: "8px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: hasError
                            ? alpha(theme.palette.error.main, 0.1)
                            : alpha(primary, hasValue ? 0.12 : 0.06),
                          transition: "all 0.3s",
                        }}
                      >
                        <Icon
                          sx={{
                            fontSize: "0.9rem",
                            color: hasError ? "error.main" : primary,
                            transition: "all 0.3s",
                          }}
                        />
                      </Box>
                      <Typography
                        variant="subtitle2"
                        sx={{
                          fontWeight: 700,
                          fontSize: "0.8rem",
                          color: hasError ? "error.main" : "text.primary",
                          letterSpacing: "-0.01em",
                        }}
                      >
                        {field.label}
                      </Typography>
                      {field.required && (
                        <Box
                          sx={{
                            width: 6,
                            height: 6,
                            borderRadius: "50%",
                            background: hasValue ? "success.main" : theme.palette.error.main,
                            transition: "background 0.3s",
                          }}
                        />
                      )}
                      {!field.required && (
                        <Typography
                          variant="caption"
                          sx={{
                            color: "text.disabled",
                            fontSize: "0.65rem",
                            fontStyle: "italic",
                          }}
                        >
                          optional
                        </Typography>
                      )}
                      {hasValue && !hasError && (
                        <Zoom in>
                          <CheckCircleIcon
                            sx={{ fontSize: "0.85rem", color: "success.main", ml: "auto" }}
                          />
                        </Zoom>
                      )}
                    </Box>

                    {/* Input */}
                    <TextField
                      fullWidth
                      name={field.name}
                      value={formValues[field.name] || ""}
                      onChange={handleChange}
                      error={hasError}
                      helperText={errors[field.name]}
                      size="small"
                      placeholder={field.placeholder}
                      multiline={field.multiline}
                      rows={field.rows || 1}
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "10px",
                          fontSize: "0.85rem",
                          fontWeight: 500,
                          background: isDark
                            ? alpha(theme.palette.background.default, 0.5)
                            : alpha("#fff", 0.8),
                          transition: "all 0.3s",
                          "& fieldset": {
                            borderColor: hasError
                              ? alpha(theme.palette.error.main, 0.4)
                              : alpha(theme.palette.divider, 0.15),
                            borderWidth: "1.5px",
                            transition: "all 0.3s",
                          },
                          "&:hover fieldset": {
                            borderColor: hasError
                              ? theme.palette.error.main
                              : alpha(primary, 0.35),
                          },
                          "&.Mui-focused fieldset": {
                            borderColor: hasError ? theme.palette.error.main : primary,
                            borderWidth: "2px",
                            boxShadow: `0 0 0 3px ${alpha(
                              hasError ? theme.palette.error.main : primary,
                              0.08
                            )}`,
                          },
                          "&.Mui-focused": {
                            background: isDark
                              ? alpha(theme.palette.background.default, 0.7)
                              : "#fff",
                          },
                        },
                        "& .MuiOutlinedInput-input::placeholder": {
                          fontSize: "0.8rem",
                          opacity: 0.5,
                        },
                        "& .MuiFormHelperText-root": {
                          fontSize: "0.7rem",
                          mt: 0.5,
                          fontWeight: 500,
                        },
                      }}
                    />
                  </Box>
                </Fade>
              );
            })}
          </Box>
        )}
      </DialogContent>

      {/* ── Footer ── */}
      <Box sx={{ px: 3, pb: 0.5 }}>
        <Box sx={{ height: "1px", background: `linear-gradient(90deg, transparent, ${alpha(theme.palette.divider, 0.12)}, transparent)` }} />
      </Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: 3,
          py: 2,
        }}
      >
        <Typography variant="caption" sx={{ color: "text.disabled", fontSize: "0.68rem" }}>
          <BoltIcon sx={{ fontSize: "0.7rem", verticalAlign: "middle", mr: 0.3 }} />
          Powered by boolean engine
        </Typography>

        <Box sx={{ display: "flex", gap: 1.5 }}>
          <Button
            onClick={handleClose}
            size="small"
            sx={{
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.82rem",
              borderRadius: "10px",
              px: 2,
              py: 0.75,
              color: "text.secondary",
              background: alpha(theme.palette.divider, 0.06),
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              "&:hover": {
                background: alpha(theme.palette.divider, 0.12),
                borderColor: alpha(theme.palette.divider, 0.2),
              },
              transition: "all 0.25s",
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            size="small"
            variant="contained"
            disabled={loading || fetching}
            startIcon={
              loading ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <RocketLaunchOutlinedIcon sx={{ fontSize: "1rem !important" }} />
              )
            }
            sx={{
              textTransform: "none",
              fontWeight: 700,
              fontSize: "0.82rem",
              borderRadius: "10px",
              px: 2.5,
              py: 0.75,
              background: `linear-gradient(135deg, ${primary} 0%, ${primaryDark} 100%)`,
              boxShadow: `0 4px 16px ${alpha(primary, 0.3)}, inset 0 1px 0 ${alpha("#fff", 0.15)}`,
              color: contrastText,
              position: "relative",
              overflow: "hidden",
              "&::before": {
                content: '""',
                position: "absolute",
                inset: 0,
                background: `linear-gradient(135deg, transparent, ${alpha("#fff", 0.1)}, transparent)`,
                opacity: 0,
                transition: "opacity 0.3s",
              },
              "&:hover": {
                background: `linear-gradient(135deg, ${primaryDark} 0%, ${primary} 100%)`,
                boxShadow: `0 8px 25px ${alpha(primary, 0.4)}, inset 0 1px 0 ${alpha("#fff", 0.2)}`,
                transform: "translateY(-1px)",
                "&::before": { opacity: 1 },
              },
              "&:active": {
                transform: "translateY(0)",
                boxShadow: `0 2px 8px ${alpha(primary, 0.3)}`,
              },
              "&.Mui-disabled": {
                background: `linear-gradient(135deg, ${primary} 0%, ${primaryDark} 100%)`,
                opacity: 0.45,
                color: contrastText,
              },
              transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
            }}
          >
            {loading ? "Generating..." : "Generate & Include"}
          </Button>
        </Box>
      </Box>
    </Dialog>
  );
};

AutoGenerateModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  companyName: PropTypes.string,
  row: PropTypes.shape({
    companyId: PropTypes.string,
    companyName: PropTypes.string,
  }),
  language: PropTypes.string,
  fromWhere: PropTypes.string,
  selectedFullClient: PropTypes.object,
  fetchBooleanKeywords: PropTypes.func,
};

export default AutoGenerateModal;
