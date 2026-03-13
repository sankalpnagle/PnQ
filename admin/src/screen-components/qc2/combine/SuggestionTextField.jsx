import { useState, useRef } from "react";
import PropTypes from "prop-types";
import { Box, TextField } from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import { getMatches } from "../../../utils/getSuggestions";

export default function SuggestionTextField({
  editValue,
  setEditValue,
  showSuggestions = false,
  accesskey = "remarks",
}) {
  const [ghost, setGhost] = useState("");
  const inputRef = useRef();

  const handleChange = (e) => {
    const value = e.target.value;
    setEditValue(value);

    // only check suggestions when enabled
    if (showSuggestions) {
      const matches = getMatches(accesskey, value);
      if (
        value &&
        matches.length &&
        matches[0].toLowerCase().startsWith(value.toLowerCase())
      ) {
        const remainder = matches[0].slice(value.length);
        setGhost(value + remainder);
      } else {
        setGhost("");
      }
    } else {
      setGhost("");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Tab" && ghost) {
      e.preventDefault();
      setEditValue(ghost);
      setGhost("");
    }
  };

  return (
    <Box sx={{ position: "relative", width: "100%" }}>
      {/* Animated ghost completion in the same line */}
      <AnimatePresence>
        {showSuggestions && ghost && (
          <motion.div
            key={ghost}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.35 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{
              position: "absolute",
              top: 8,
              left: 14,
              pointerEvents: "none",
              whiteSpace: "pre-wrap",
              fontSize: "0.8em",
              fontFamily: "inherit",
              color: "currentColor",
            }}
          >
            <span style={{ color: "transparent" }}>{editValue}</span>
            <span>{ghost.slice(editValue.length)}</span>
          </motion.div>
        )}
      </AnimatePresence>
      <TextField
        inputRef={inputRef}
        multiline
        fullWidth
        margin="dense"
        rows={6}
        InputProps={{ style: { fontSize: "0.8em" } }}
        value={editValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
      />
    </Box>
  );
}

SuggestionTextField.propTypes = {
  editValue: PropTypes.string.isRequired,
  setEditValue: PropTypes.func.isRequired,
  showSuggestions: PropTypes.bool,
  accesskey: PropTypes.string,
};
