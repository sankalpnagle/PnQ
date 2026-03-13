import { useState } from "react";
import {
  Box,
  Menu,
  MenuItem,
  TextField,
  Typography,
  useTheme,
  IconButton,
} from "@mui/material";
import EmailIcon from "@mui/icons-material/Email";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import AttachFileIcon from "@mui/icons-material/AttachFile";

const HelpSection = () => {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState(null);
  const [query, setQuery] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);

  const handleMenuClick = (e) => {
    setAnchorEl(e.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleSendEmail = () => {
    const email = "it-team@example.com";
    const subject = encodeURIComponent("Help Request");
    const body = encodeURIComponent(`Description:\n${query}`);
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    handleMenuClose();
  };

  const handleSendWhatsApp = () => {
    const phoneNumber = "1234567890"; // Replace with actual IT team's phone number
    const message = encodeURIComponent(`Help Request: ${query}`);
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, "_blank");
    handleMenuClose();
  };

  // File input change handler
  const handleFileSelect = (event) => {
    setSelectedFile(event.target.files[0]);
  };

  // Drag and Drop handlers
  const handleDragOver = (event) => {
    event.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragOver(false);
    setSelectedFile(event.dataTransfer.files[0]);
  };

  return (
    <Box sx={{ margin: 4 }}>
      {/* File upload or drop section */}
      <Box
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        sx={{
          border: `1px solid ${theme.palette.primary.main}`,
          borderStyle: "dotted",
          height: 100,
          width: 400,
          borderRadius: "4px",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          marginBottom: 2,
          backgroundColor: dragOver ? "var(--muted)" : "transparent",
          transition: "background-color 0.2s ease",
          cursor: "pointer",
        }}
      >
        <input
          type="file"
          style={{
            // position: "absolute",
            opacity: 0,
            width: "100%",
            height: "100%",
            cursor: "pointer",
          }}
          onChange={handleFileSelect}
        />
        <Typography>
          {selectedFile
            ? `Selected file: ${selectedFile.name}`
            : "Select file or drop it here"}
        </Typography>
      </Box>

      {/* Text Box for describing the issue */}
      <TextField
        multiline
        rows={4}
        placeholder="Describe your issue..."
        fullWidth
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        sx={{ marginBottom: 2 }}
      />

      {/* Menu for sending the query via Email or WhatsApp */}
      <IconButton onClick={handleMenuClick}>
        <AttachFileIcon />
      </IconButton>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleSendEmail}>
          <EmailIcon color="primary" sx={{ marginRight: 1 }} />
          <Typography>Email IT Team</Typography>
        </MenuItem>
        <MenuItem onClick={handleSendWhatsApp}>
          <WhatsAppIcon color="success" sx={{ marginRight: 1 }} />
          <Typography>Send via WhatsApp</Typography>
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default HelpSection;
