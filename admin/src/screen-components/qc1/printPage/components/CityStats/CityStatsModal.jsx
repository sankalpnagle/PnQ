import {
  Dialog,
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Card,
  CardContent,
  Grid,
  Chip,
  useTheme,
  InputAdornment,
  LinearProgress,
  Fade,
  Tooltip,
  Slide,
  AppBar,
  Toolbar,
  Container,
} from "@mui/material";
import React, { useState, useMemo } from 'react';
import PropTypes from "prop-types";
import { useThemeContext } from "../../../../../context/ThemeContext";
import CloseIcon from "@mui/icons-material/Close";
import ViewModuleIcon from "@mui/icons-material/ViewModule";
import TableRowsIcon from "@mui/icons-material/TableRows";
import SearchIcon from "@mui/icons-material/Search";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import BarChartIcon from "@mui/icons-material/BarChart";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import NumbersIcon from "@mui/icons-material/Numbers";
const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const CityStatsModal = ({ open, onClose, cityStats }) => {
  const theme = useTheme();
  const { themeColors, gradient } = useThemeContext();
  const [viewMode, setViewMode] = useState("card");
  const [searchQuery, setSearchQuery] = useState("");

  const totalCount = useMemo(() => {
    if (!cityStats) return 0;
    return cityStats.reduce((sum, item) => sum + item.count, 0);
  }, [cityStats]);

  const maxCount = useMemo(() => {
    if (!cityStats || cityStats.length === 0) return 0;
    return Math.max(...cityStats.map((item) => item.count));
  }, [cityStats]);

  // Filter and sort city stats
  const filteredStats = useMemo(() => {
    if (!cityStats || cityStats.length === 0) return [];

    return cityStats
      .filter((item) =>
        item.city.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .sort((a, b) => b.count - a.count);
  }, [cityStats, searchQuery]);

  // Split stats into two columns for side-by-side tables
  const leftColumnData = useMemo(() => filteredStats.filter((_, i) => i % 2 === 0), [filteredStats]);
  const rightColumnData = useMemo(() => filteredStats.filter((_, i) => i % 2 !== 0), [filteredStats]);

  // Get color based on count using theme colors
  const getCountColor = (count) => {
    if (maxCount === 0) return themeColors[0];
    const ratio = count / maxCount;

    // Use theme primary color with different opacities
    const primaryColor = themeColors[0];

    if (ratio >= 0.8) return primaryColor;
    if (ratio >= 0.6) return `${primaryColor}cc`;
    if (ratio >= 0.4) return `${primaryColor}99`;
    if (ratio >= 0.2) return `${primaryColor}66`;
    return `${primaryColor}33`;
  };

  const getGlassyStyle = (count) => {
    const ratio = maxCount > 0 ? count / maxCount : 0;
    const primaryColor = themeColors[0];

    return {
      background: theme.palette.mode === 'dark'
        ? `linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)`
        : `linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)`,
      backdropFilter: "blur(10px)",
      border: `1px solid ${primaryColor}${Math.round(ratio * 255).toString(16).padStart(2, '0')}`,
      boxShadow: `0 8px 32px 0 ${primaryColor}1a`,
    };
  };

  return (
    <Dialog
      fullScreen
      open={open}
      onClose={onClose}
      TransitionComponent={Transition}
      PaperProps={{
        sx: {
          bgcolor: 'background.default',
          backgroundImage: 'none',
        }
      }}
    >
      {/* Premium AppBar */}
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: 'background.paper',
          borderBottom: `1px solid ${theme.palette.divider}`,
          backdropFilter: 'blur(20px)',
          background: theme.palette.mode === 'dark' ? 'rgba(18, 18, 18, 0.8)' : 'rgba(255, 255, 255, 0.8)',
        }}
      >
        <Container maxWidth="xl">
          <Toolbar sx={{ px: { xs: 0, sm: 0 }, py: 1, display: 'flex', justifyContent: 'space-between' }}>
            <Box display="flex" alignItems="center" gap={2}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: "12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: gradient,
                  color: "white",
                  boxShadow: `0 4px 12px ${themeColors[0]}4d`,
                }}
              >
                <LocationCityIcon fontSize="small" />
              </Box>
              <Box>
                <Typography variant="h6" fontWeight="800" sx={{ color: 'text.primary', lineHeight: 1.2 }}>
                  City Distribution
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, letterSpacing: 0.5 }}>
                  {totalCount} ARTICLES • {cityStats?.length || 0} CITIES
                </Typography>
              </Box>
            </Box>

            <Box display="flex" alignItems="center" gap={2}>
              <TextField
                placeholder="Search distribution..."
                variant="outlined"
                size="small"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" sx={{ color: themeColors[0] }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  display: { xs: 'none', md: 'flex' },
                  width: 300,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "12px",
                    bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
                    "& fieldset": { border: "none" },
                    "&.Mui-focused": {
                      bgcolor: 'background.paper',
                      boxShadow: `0 0 0 2px ${themeColors[0]}33`,
                    },
                  },
                }}
              />

              <ToggleButtonGroup
                value={viewMode}
                exclusive
                onChange={(e, newValue) => newValue && setViewMode(newValue)}
                size="small"
                sx={{
                  bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                  borderRadius: "12px",
                  p: 0.5,
                }}
              >
                <ToggleButton value="card" sx={{ border: 0, borderRadius: '8px !important', px: 2 }}>
                  <ViewModuleIcon fontSize="small" />
                </ToggleButton>
                <ToggleButton value="table" sx={{ border: 0, borderRadius: '8px !important', px: 2 }}>
                  <TableRowsIcon fontSize="small" />
                </ToggleButton>
              </ToggleButtonGroup>

              <IconButton
                onClick={onClose}
                sx={{
                  bgcolor: 'error.main',
                  color: 'white',
                  borderRadius: '12px',
                  "&:hover": { bgcolor: 'error.dark', transform: 'rotate(90deg)' },
                  transition: 'all 0.3s'
                }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 4, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        {/* Mobile Search */}
        <Box sx={{ display: { xs: 'flex', md: 'none' }, mb: 3 }}>
          <TextField
            fullWidth
            placeholder="Search cities..."
            variant="outlined"
            size="small"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" sx={{ color: themeColors[0] }} />
                </InputAdornment>
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "12px",
                bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
                "& fieldset": { border: "none" },
              },
            }}
          />
        </Box>

        {filteredStats.length > 0 ? (
          viewMode === "card" ? (
            <Grid container spacing={2}>
              {filteredStats.map((item, index) => (
                <Grid item xs={12} sm={4} md={3} lg={2} xl={1.5} key={index}>
                  <Fade in timeout={300 + index * 20}>
                    <Card
                      sx={{
                        borderRadius: "16px",
                        border: `1px solid ${theme.palette.divider}`,
                        transition: "all 0.3s ease",
                        bgcolor: 'background.paper',
                        "&:hover": {
                          transform: "translateY(-4px)",
                          boxShadow: `0 12px 24px ${themeColors[0]}15`,
                          borderColor: themeColors[0],
                        },
                      }}
                    >
                      <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                          <Typography variant="body2" fontWeight="800" noWrap sx={{ maxWidth: '65%' }}>
                            {item.city}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 800,
                              color: themeColors[0],
                              bgcolor: `${themeColors[0]}10`,
                              px: 0.8,
                              borderRadius: '4px'
                            }}
                          >
                            {((item.count / totalCount) * 100).toFixed(0)}%
                          </Typography>
                        </Box>

                        <Box display="flex" alignItems="baseline" gap={0.5} mb={0.5}>
                          <Typography variant="h6" fontWeight="900" sx={{ color: themeColors[0], letterSpacing: -0.5 }}>
                            {item.count}
                          </Typography>
                          <Typography variant="caption" fontWeight="700" color="text.secondary" sx={{ fontSize: '0.6rem', opacity: 0.8 }}>
                            ARTICLES
                          </Typography>
                        </Box>

                        <LinearProgress
                          variant="determinate"
                          value={(item.count / maxCount) * 100}
                          sx={{
                            height: 4,
                            borderRadius: 2,
                            bgcolor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
                            "& .MuiLinearProgress-bar": {
                              background: gradient,
                              borderRadius: 2,
                            }
                          }}
                        />
                      </CardContent>
                    </Card>
                  </Fade>
                </Grid>
              ))}
            </Grid>
          ) : (
            <Grid container spacing={3} sx={{ overflow: 'hidden', flexGrow: 1 }}>
              {[leftColumnData, rightColumnData].map((data, groupIdx) => (
                <Grid item xs={12} md={6} key={groupIdx} sx={{ height: '100%', display: 'flex' }}>
                  <TableContainer
                    sx={{
                      borderRadius: '16px',
                      border: `1px solid ${theme.palette.divider}`,
                      bgcolor: 'background.paper',
                      overflow: 'hidden',
                      height: 'fit-content'
                    }}
                  >
                    <Table stickyHeader size="small">
                      <TableHead>
                        <TableRow sx={{ background: gradient }}>
                          <TableCell sx={{ fontWeight: 800, color: 'white', py: 1.5, background: 'transparent', borderBottom: 'none', fontSize: '0.7rem', letterSpacing: 1, textTransform: 'uppercase' }}>CITY NAME</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 800, color: 'white', py: 1.5, background: 'transparent', borderBottom: 'none', fontSize: '0.7rem', letterSpacing: 1, textTransform: 'uppercase' }}>COUNT</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 800, color: 'white', py: 1.5, background: 'transparent', borderBottom: 'none', fontSize: '0.7rem', letterSpacing: 1, textTransform: 'uppercase' }}>SHARE</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {data.map((item, index) => (
                          <TableRow
                            key={index}
                            sx={{
                              "&:hover": { bgcolor: 'action.hover' },
                              "&:last-child td": { border: 0 }
                            }}
                          >
                            <TableCell sx={{ py: 1, borderBottom: `1px solid ${theme.palette.divider}40` }}>
                              <Typography variant="body2" noWrap sx={{ maxWidth: 160, fontWeight: 700, fontSize: '0.75rem' }}>{item.city}</Typography>
                            </TableCell>
                            <TableCell align="right" sx={{ py: 1, borderBottom: `1px solid ${theme.palette.divider}40` }}>
                              <Typography variant="body2" fontWeight="800" color={themeColors[0]} sx={{ fontSize: '0.75rem' }}>{item.count}</Typography>
                            </TableCell>
                            <TableCell align="right" sx={{ py: 1, borderBottom: `1px solid ${theme.palette.divider}40` }}>
                              <Typography variant="caption" fontWeight="800" color="text.secondary" sx={{ fontSize: '0.7rem' }}>
                                {((item.count / totalCount) * 100).toFixed(1)}%
                              </Typography>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Grid>
              ))}
            </Grid>
          )
        ) : (
          <Box
            flexGrow={1}
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            textAlign="center"
            py={10}
          >
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                bgcolor: 'action.hover',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 3
              }}
            >
              <SearchIcon sx={{ fontSize: 40, color: 'text.disabled' }} />
            </Box>
            <Typography variant="h5" fontWeight="bold" color="text.secondary">
              No cities found
            </Typography>
            <Typography color="text.disabled">
              Try adjusting your search to find what you're looking for.
            </Typography>
          </Box>
        )}
      </Container>
    </Dialog>
  );
};

CityStatsModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  cityStats: PropTypes.arrayOf(
    PropTypes.shape({ city: PropTypes.string, count: PropTypes.number })
  ).isRequired,
};

export default CityStatsModal;
