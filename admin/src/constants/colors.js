/**
 * Color Constants
 *
 * Centralized color definitions for consistency across the app.
 * Matches Taskflo color system for consistency across PnQ projects.
 *
 * CSS Variables are defined in index.css (:root and .dark)
 * These constants can be used in JS/JSX for inline styles
 * For CSS-in-JS, prefer using var(--variable-name) syntax
 */

// ===== CSS VARIABLE REFERENCES =====
// Use these in sx props or styled components: `var(--foreground)`
export const CSS_VARS = {
  // Core theme colors (auto-switch light/dark)
  background: 'var(--background)',
  foreground: 'var(--foreground)',
  card: 'var(--card)',
  cardForeground: 'var(--card-foreground)',
  muted: 'var(--muted)',
  mutedForeground: 'var(--muted-foreground)',
  border: 'var(--border)',
  input: 'var(--input)',

  // Primary colors
  primary: 'var(--primary)',
  primaryForeground: 'var(--primary-foreground)',
  primaryLight: 'var(--primary-light)',
  primaryDark: 'var(--primary-dark)',

  // Secondary/Accent
  secondary: 'var(--secondary)',
  secondaryForeground: 'var(--secondary-foreground)',
  accent: 'var(--accent)',
  accentForeground: 'var(--accent-foreground)',

  // Destructive
  destructive: 'var(--destructive)',
  destructiveForeground: 'var(--destructive-foreground)',

  // Status
  warning: 'var(--warning)',
  error: 'var(--error)',
  success: 'var(--success)',
  info: 'var(--info)',

  // Shadows
  shadowSm: 'var(--shadow-sm)',
  shadowMd: 'var(--shadow-md)',
  shadowLg: 'var(--shadow-lg)',
  shadowXl: 'var(--shadow-xl)',
  shadowElevated: 'var(--shadow-elevated)',

  // Gradients
  gradientPrimary: 'var(--gradient-primary)',
  gradientSecondary: 'var(--gradient-secondary)',
  gradientAccent: 'var(--gradient-accent)',
};

// ===== BRAND COLORS =====
export const BRAND_COLORS = {
  PRIMARY: '#3B82F6',      // Blue-500
  SECONDARY: '#6366F1',    // Indigo-500
  ACCENT: '#F59E0B',       // Amber-500
  DARK_TEAL: '#3D4F4F',    // Dark Teal/Slate
};

// Priority Colors (Hex)
export const PRIORITY_COLORS = {
  low: '#16a34a',          // Green-600
  medium: '#ea580c',       // Orange-600
  high: '#dc2626',         // Red-600
  urgent: '#7c3aed',       // Violet-600
};

// Task Status Colors (Hex)
export const TASK_STATUS_COLORS = {
  open: '#ef4444',           // Red-500
  in_progress: '#f59e0b',    // Amber-500
  pending_review: '#8b5cf6', // Violet-500
  under_review: '#3b82f6',   // Blue-500
  approved: '#10b981',       // Emerald-500
  rejected: '#ef4444',       // Red-500
  needs_revision: '#f97316', // Orange-500
  completed: '#22c55e',      // Green-500
  closed: '#6b7280',         // Gray-500
  on_hold: '#f97316',        // Orange-500
};

// Project Status Colors (Hex)
export const PROJECT_STATUS_COLORS = {
  planning: '#8b5cf6',     // Violet-500
  active: '#22c55e',       // Green-500
  on_hold: '#f97316',      // Orange-500
  completed: '#3b82f6',    // Blue-500
  archived: '#6b7280',     // Gray-500
};

// User Status Colors
export const USER_STATUS_COLORS = {
  pending: '#f59e0b',      // Amber-500
  approved: '#22c55e',     // Green-500
  rejected: '#ef4444',     // Red-500
};

// Chart Colors (for reports/graphs)
export const CHART_COLORS = [
  '#22c55e', // Green
  '#3b82f6', // Blue
  '#f59e0b', // Amber
  '#8b5cf6', // Purple
  '#ef4444', // Red
  '#06b6d4', // Cyan
  '#a855f7', // Violet
  '#ec4899', // Pink
  '#14b8a6', // Teal
  '#f97316', // Orange
];

// Default Colors
export const DEFAULT_COLORS = {
  DIVISION: '#3B82F6',
  PROJECT: '#3B82F6',
  AVATAR_BG: '#E5E7EB',
};

// QC Status Colors (specific to adminHub)
export const QC_STATUS_COLORS = {
  qc1Online: '#047857',    // Teal/Emerald-700
  qc1Print: '#facc15',     // Yellow-400
  qc2Online: '#06b6d4',    // Cyan-500
  qc2Print: '#06b6d4',     // Cyan-500
};

// QC3 Match Colors
export const QC3_MATCH_COLORS = {
  noMatch: 'rgb(191, 191, 191)',      // Gray - No Match (N)
  exactMatch: 'rgb(169, 208, 142)',   // Green - Exact Match (Y/Z)
  highMatch: 'rgb(198, 224, 180)',    // Light Green - High Match (P)
  mediumMatch: 'rgb(226, 239, 218)',  // Lighter Green - Medium Match (Q)
  lowMatch: 'rgb(236, 245, 228)',     // Very Light Green - Low Match (R)
  extra: 'rgb(255, 217, 102)',        // Yellow - Extra (E)
  accepted: 'rgb(144, 181, 251)',     // Blue - Accepted
};

// Row Highlight Colors
export const ROW_HIGHLIGHT_COLORS = {
  selected: '#ffeeba',     // Yellow - selected row
  updated: '#b1f0be',      // Green - updated row
  highlight: '#b1f0be',    // Green - generic highlight
  processing: '#fffd8f',   // Yellow - processing
  failed: '#f77b52',       // Orange/Red - failed
  completed: '#b0faa2',    // Green - completed
  warning: '#fff3cd',      // Light Yellow - warning
  warningHover: '#ffeaa7', // Darker Yellow - warning hover
  success: '#d4edda',      // Light Green - success
  successHover: '#c3e6cb', // Darker Green - success hover
  danger: '#f8d7da',       // Light Red - danger
  dangerHover: '#f5c6cb',  // Darker Red - danger hover
  info: '#d1ecf1',         // Light Blue - info
  infoHover: '#bee5eb',    // Darker Blue - info hover
};

// Background Colors
export const BACKGROUND_COLORS = {
  white: '#ffffff',
  paper: '#f5f5f5',
  offWhite: '#fafafa',
  lightGray: '#f9f9f9',
  dark: '#181818',
  darkPaper: '#292828',
  darkDrawer: '#0f0e0e',
};

// Text Colors
export const TEXT_COLORS = {
  primary: '#000000',
  secondary: '#424242',
  muted: '#666666',
  light: '#999999',
  dark: '#212121',
  darkModePrimary: '#B0B0B0',
  darkModeSecondary: '#A0A0A0',
  darkModeLight: '#ebe6e6',
  darkModeMenu: '#e0e0e0',
  lightModeMenu: '#333333',
};

// Border & Divider Colors
export const BORDER_COLORS = {
  light: '#e0e0e0',
  medium: '#ddd',
  dark: '#424242',
};

// Social Media Brand Colors
export const SOCIAL_MEDIA_COLORS = {
  twitter: '#000000',      // X (Twitter)
  youtube: '#FF0000',      // YouTube
  facebook: '#1877F2',     // Facebook
  instagram: '#E1306C',    // Instagram
};

// MUI Primary Blue (commonly used)
export const MUI_COLORS = {
  primaryBlue: '#1976d2',
  lightBlue: '#e3f2fd',
  darkBlue: '#1565c0',
  brightBlue: '#007BFF',
};

// Animation Colors
export const ANIMATION_COLORS = {
  borderRed: 'rgb(255, 49, 49)',
  borderGreen: 'rgb(57, 255, 20)',
};

// Scrollbar Colors
export const SCROLLBAR_COLORS = {
  thumb: '#888',
  track: '#f1f1f1',
  thumbHover: '#555',
};

// Analytics/Logs Chart Gradient Colors
export const ANALYTICS_GRADIENT_COLORS = [
  '#F44F5E',
  '#E55A89',
  '#D863B1',
  '#CA6CD8',
  '#B57BED',
  '#8D95EB',
  '#62ACEA',
  '#4BC3E6',
];

// Bulk Upload Row Colors
export const BULK_UPLOAD_COLORS = {
  yellow: 'rgb(255, 255, 153)',
  lightBlue: 'rgb(204, 229, 255)',
  lightOrange: 'rgb(255, 229, 204)',
  lightRed: 'rgb(255, 204, 204)',
  lightGreen: 'rgb(204, 255, 204)',
};

// Boolean Keyword Colors
export const KEYWORD_COLORS = {
  text: '#333',
  muted: '#666',
  link: '#0066CC',
  operator: '#FF8C00',
  background: '#f5f5f5',
};

// Dashboard Card Colors
export const CARD_COLORS = {
  greenBg: '#e6f4ea',
  blueBg: '#e5f6fd',
  redBg: '#fbeaea',
};

// Current Total Chart Colors
export const CURRENT_TOTAL_COLORS = {
  lightGreen: '#bbf7d0',
  mediumGreen: '#6ee7b7',
  darkGreen: '#065f46',
  emerald: '#10b981',
};

// Helper Functions
export const getPriorityColor = (priority) =>
  PRIORITY_COLORS[priority] || PRIORITY_COLORS.medium;

export const getTaskStatusColor = (status) =>
  TASK_STATUS_COLORS[status] || TASK_STATUS_COLORS.open;

export const getProjectStatusColor = (status) =>
  PROJECT_STATUS_COLORS[status] || PROJECT_STATUS_COLORS.planning;

export const getUserStatusColor = (status) =>
  USER_STATUS_COLORS[status] || USER_STATUS_COLORS.pending;

export const getChartColor = (index) =>
  CHART_COLORS[index % CHART_COLORS.length];

export const getQC3MatchColor = (matchType) =>
  QC3_MATCH_COLORS[matchType] || QC3_MATCH_COLORS.noMatch;

export const getSocialMediaColor = (platform) =>
  SOCIAL_MEDIA_COLORS[platform] || SOCIAL_MEDIA_COLORS.twitter;

// Theme Palette Colors (Flat list for simple pickers)
export const THEME_PALETTE_COLORS = [
  BRAND_COLORS.PRIMARY,    // Blue-500 (Primary)
  BRAND_COLORS.SECONDARY,  // Indigo-500 (Secondary)
  "#000000",               // Black
  "#7F00FF",               // Purple
  "#606060",               // Gray
  CHART_COLORS[4],         // Red-500
  CHART_COLORS[9],         // Orange-500
  BRAND_COLORS.ACCENT,     // Amber-500
  CHART_COLORS[0],         // Green-500
  CHART_COLORS[5],         // Cyan-500
  CHART_COLORS[8],         // Teal-500
  CHART_COLORS[3],         // Purple-500
  CHART_COLORS[7],         // Pink-500
];

// Structured Theme Options for Advanced Pickers
export const THEME_OPTIONS = {
  single: [
    { id: "blue", colors: ["#3B82F6"], name: "Blue" },
    { id: "indigo", colors: ["#6366F1"], name: "Indigo" },
    { id: "purple", colors: ["#8B5CF6"], name: "Purple" },
    { id: "pink", colors: ["#EC4899"], name: "Pink" },
    { id: "red", colors: ["#EF4444"], name: "Red" },
    { id: "orange", colors: ["#F97316"], name: "Orange" },
    { id: "green", colors: ["#22C55E"], name: "Green" },
    { id: "teal", colors: ["#14B8A6"], name: "Teal" },
    { id: "cyan", colors: ["#06B6D4"], name: "Cyan" },
    { id: "black", colors: ["#000000"], name: "Black" },
  ],
  twoColor: [
    { id: "blue-purple", colors: ["#3B82F6", "#8B5CF6"], name: "Blue + Purple" },
    { id: "pink-orange", colors: ["#EC4899", "#F97316"], name: "Pink + Orange" },
    { id: "green-teal", colors: ["#22C55E", "#14B8A6"], name: "Green + Teal" },
    { id: "indigo-pink", colors: ["#6366F1", "#EC4899"], name: "Indigo + Pink" },
    { id: "orange-red", colors: ["#F97316", "#EF4444"], name: "Orange + Red" },
    { id: "cyan-blue", colors: ["#06B6D4", "#3B82F6"], name: "Cyan + Blue" },
    { id: "purple-pink", colors: ["#8B5CF6", "#EC4899"], name: "Purple + Pink" },
    { id: "teal-green", colors: ["#14B8A6", "#22C55E"], name: "Teal + Green" },
  ],
  threeColor: [
    { id: "rainbow-warm", colors: ["#EF4444", "#F97316", "#F59E0B"], name: "Warm Sunset" },
    { id: "rainbow-cool", colors: ["#06B6D4", "#3B82F6", "#8B5CF6"], name: "Cool Ocean" },
    { id: "nature", colors: ["#22C55E", "#14B8A6", "#06B6D4"], name: "Nature" },
    { id: "berry", colors: ["#EC4899", "#8B5CF6", "#6366F1"], name: "Berry" },
    { id: "fire", colors: ["#EF4444", "#F97316", "#EC4899"], name: "Fire" },
    { id: "aurora", colors: ["#22C55E", "#06B6D4", "#8B5CF6"], name: "Aurora" },
    { id: "sunset", colors: ["#F59E0B", "#F97316", "#EF4444"], name: "Sunset" },
    { id: "ocean", colors: ["#3B82F6", "#6366F1", "#8B5CF6"], name: "Ocean" },
  ]
};

// Syntax Highlight Colors
export const SYNTAX_HIGHLIGHT_COLORS = {
  reserved: "#006400", // Dark green
  brackets: [
    "#8B0000", // Dark Red
    "#006400", // Dark Green
    "#483D8B", // Dark Slate Blue
    "#8B4513", // Saddle Brown
    "#2F4F4F", // Dark Slate Gray
    "#4B0082", // Indigo
    "#556B2F", // Dark Olive Green
    "#8B008B", // Dark Magenta
    "#800000", // Maroon
    "#191970", // Midnight Blue
  ]
};
