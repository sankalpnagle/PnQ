import { useRef, useEffect, useState, useCallback } from "react";
import { Box, Typography } from "@mui/material";
import PropTypes from "prop-types";
import { parseBracketsWithColors } from "./utils";
import { TEXT_COLORS, BACKGROUND_COLORS } from "../../constants/colors";

const ColoredQueryInput = ({
  value,
  onChange,
  onFocus,
  onBlur,
  placeholder,
  error,
  helperText,
  rows = 4,
  endAdornment,
  ...otherProps
}) => {
  const contentEditableRef = useRef(null);
  const [isFocused, setIsFocused] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef(null);
  const lastValueRef = useRef("");
  const isInternalUpdateRef = useRef(false);

  // Get current cursor position
  const getCursorPosition = () => {
    if (!contentEditableRef.current) return 0;
    const selection = window.getSelection();
    if (
      selection.rangeCount > 0 &&
      contentEditableRef.current.contains(selection.anchorNode)
    ) {
      const range = selection.getRangeAt(0);
      const preCaretRange = range.cloneRange();
      preCaretRange.selectNodeContents(contentEditableRef.current);
      preCaretRange.setEnd(range.endContainer, range.endOffset);
      return preCaretRange.toString().length;
    }
    return 0;
  };

  // Restore cursor position
  const restoreCursorPosition = (targetPos) => {
    if (
      !contentEditableRef.current ||
      targetPos === null ||
      targetPos === undefined ||
      targetPos < 0
    )
      return;

    try {
      const selection = window.getSelection();
      const range = document.createRange();

      // Find the text node and position
      let charCount = 0;
      const walker = document.createTreeWalker(
        contentEditableRef.current,
        NodeFilter.SHOW_TEXT,
        null
      );

      let node;
      let found = false;
      while ((node = walker.nextNode())) {
        const nodeLength = node.textContent.length;
        if (charCount + nodeLength >= targetPos) {
          const offset = Math.min(targetPos - charCount, nodeLength);
          range.setStart(node, offset);
          range.collapse(true);
          selection.removeAllRanges();
          selection.addRange(range);
          found = true;
          break;
        }
        charCount += nodeLength;
      }

      // If position is beyond all text, set cursor at end
      if (!found) {
        const allTextNodes = [];
        const textWalker = document.createTreeWalker(
          contentEditableRef.current,
          NodeFilter.SHOW_TEXT,
          null
        );
        let textNode;
        while ((textNode = textWalker.nextNode())) {
          allTextNodes.push(textNode);
        }

        if (allTextNodes.length > 0) {
          const lastNode = allTextNodes[allTextNodes.length - 1];
          range.setStart(lastNode, lastNode.textContent.length);
          range.collapse(true);
          selection.removeAllRanges();
          selection.addRange(range);
        }
      }
    } catch (error) {
      // Silently fail if cursor restoration fails
      console.warn("Cursor restoration failed:", error);
    }
  };

  // Function to apply colored brackets
  const applyColoredBrackets = useCallback(
    (text, savedPos) => {
      if (!contentEditableRef.current) return;

      isInternalUpdateRef.current = true;

      // Clear and rebuild content
      contentEditableRef.current.innerHTML = "";

      if (!text) {
        // Empty state - show placeholder if not focused
        if (placeholder && !isFocused) {
          const placeholderSpan = document.createElement("span");
          placeholderSpan.textContent = placeholder;
          placeholderSpan.style.color = "#999";
          placeholderSpan.style.fontStyle = "italic";
          contentEditableRef.current.appendChild(placeholderSpan);
        }
      } else {
        const parsedParts = parseBracketsWithColors(text);

        parsedParts.forEach((part) => {
          if (part.isBracket) {
            // Colored brackets
            const span = document.createElement("span");
            span.textContent = part.text;
            span.style.color = part.color;
            span.style.fontWeight = "bold";
            span.style.fontSize = "1.1em";
            span.style.textShadow = `0 0 2px ${part.color}40`;
            contentEditableRef.current.appendChild(span);
          } else if (part.isReserved) {
            // Reserved keywords in dark green
            const span = document.createElement("span");
            span.textContent = part.text;
            span.style.color = part.color || "#006400"; // Dark green
            span.style.fontWeight = "bold";
            span.style.fontSize = "1em";
            contentEditableRef.current.appendChild(span);
          } else if (part.isUnquoted) {
            // Unquoted unreserved keywords - highlight in orange with underline
            const span = document.createElement("span");
            span.textContent = part.text;
            span.style.color = part.color || "#FF8C00"; // Dark orange
            span.style.fontWeight = "bold";
            span.style.textDecoration = "underline";
            span.style.textDecorationStyle = "wavy";
            span.style.backgroundColor = "#FFF4E6"; // Light orange background
            span.style.padding = "2px 0";
            span.title = "This keyword should be in quotes";
            contentEditableRef.current.appendChild(span);
          } else if (part.isQuoted) {
            // Quoted strings
            const span = document.createElement("span");
            span.textContent = part.text;
            if (part.color) {
              span.style.color = part.color; // Blue for quoted content
            } else {
              span.style.color = "#666"; // Gray for quotes
            }
            contentEditableRef.current.appendChild(span);
          } else if (part.text) {
            // Regular text
            const textNode = document.createTextNode(part.text);
            contentEditableRef.current.appendChild(textNode);
          }
        });
      }

      // Restore cursor position after DOM update
      requestAnimationFrame(() => {
        restoreCursorPosition(savedPos);
        isInternalUpdateRef.current = false;
      });
    },
    [placeholder, isFocused]
  );

  // Update content with colored brackets (only when value changes externally, not from user input)
  useEffect(() => {
    if (!contentEditableRef.current || isInternalUpdateRef.current) return;

    const currentText = contentEditableRef.current.textContent || "";
    // Don't update while user is actively typing or if text matches
    if (isTyping || currentText === value || value === lastValueRef.current)
      return;

    // Save current cursor position before updating
    const savedPos = getCursorPosition();
    lastValueRef.current = value;
    applyColoredBrackets(value, savedPos);
  }, [value, placeholder, isFocused, isTyping, applyColoredBrackets]);

  const handleInput = (e) => {
    const text = e.target.textContent || "";

    // Don't trigger updates if this is an internal update
    if (isInternalUpdateRef.current) {
      return;
    }

    setIsTyping(true);
    lastValueRef.current = text;

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Update colors after user stops typing (300ms delay for better cursor stability)
    typingTimeoutRef.current = setTimeout(() => {
      if (!isInternalUpdateRef.current) {
        const currentPos = getCursorPosition();
        setIsTyping(false);
        applyColoredBrackets(text, currentPos);
      }
    }, 300);

    onChange({ target: { value: text } });
  };

  const handleFocus = (e) => {
    setIsFocused(true);
    if (onFocus) onFocus(e);
  };

  const handleBlur = (e) => {
    setIsFocused(false);
    setIsTyping(false);
    // Clear any pending timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    // Apply colors on blur
    const text = contentEditableRef.current?.textContent || "";
    const savedPos = getCursorPosition();
    lastValueRef.current = text;
    applyColoredBrackets(text, savedPos);
    if (onBlur) onBlur(e);
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  const handleKeyDown = (e) => {
    // Handle Enter key for multiline
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      document.execCommand("insertLineBreak");
    }
  };

  return (
    <Box
      sx={{
        position: "relative",
        width: "100%",
        maxWidth: "100%",
        boxSizing: "border-box",
      }}
    >
      <Box
        ref={contentEditableRef}
        contentEditable
        onInput={handleInput}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        suppressContentEditableWarning
        sx={{
          width: "100%",
          maxWidth: "100%",
          minHeight: `${rows * 24}px`,
          maxHeight: `${rows * 24}px`,
          overflowY: "auto",
          overflowX: "hidden",
          padding: "16.5px 14px",
          paddingRight: endAdornment ? "40px" : "14px",
          border: (theme) => `1px solid ${error ? theme.palette.error.main : theme.palette.divider}`,
          borderRadius: "4px",
          fontFamily: "monospace",
          fontSize: "0.875rem",
          lineHeight: 1.5,
          outline: "none",
          backgroundColor: (theme) => theme.palette.background.paper,
          wordBreak: "break-word",
          whiteSpace: "pre-wrap",
          boxSizing: "border-box",
          "&:hover": {
            borderColor: (theme) => error ? theme.palette.error.main : theme.palette.text.primary,
          },
          "&:focus": {
            borderColor: (theme) => error ? theme.palette.error.main : theme.palette.primary.main,
            borderWidth: "2px",
            padding: "15.5px 13px",
            paddingRight: endAdornment ? "39px" : "13px",
          },
          "&:empty:before": {
            content: placeholder ? `"${placeholder}"` : '""',
            color: TEXT_COLORS.light,
            fontStyle: "italic",
          },
        }}
        {...otherProps}
      />
      {endAdornment && (
        <Box
          sx={{
            position: "absolute",
            right: "8px",
            top: "50%",
            transform: "translateY(-50%)",
            display: "flex",
            alignItems: "center",
          }}
        >
          {endAdornment}
        </Box>
      )}
      {helperText && (
        <Typography
          variant="caption"
          sx={{
            color: (theme) => error ? theme.palette.error.main : theme.palette.text.secondary,
            mt: 0.5,
            ml: 1.75,
            fontSize: "0.75rem",
          }}
        >
          {helperText}
        </Typography>
      )}
    </Box>
  );
};

ColoredQueryInput.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  onFocus: PropTypes.func,
  onBlur: PropTypes.func,
  placeholder: PropTypes.string,
  error: PropTypes.bool,
  helperText: PropTypes.string,
  rows: PropTypes.number,
  endAdornment: PropTypes.node,
};

export default ColoredQueryInput;
