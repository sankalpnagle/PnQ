import { InputBase, Paper, Popper } from "@mui/material";
import { useGridApiContext } from "@mui/x-data-grid";
import { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";

export function EditTextarea(props) {
  const { id, field, value, hasFocus } = props;
  const [valueState, setValueState] = useState(value || "");
  const inputRef = useRef(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const apiRef = useGridApiContext();

  useEffect(() => {
    const cell = apiRef.current.getCellElement(id, field);
    if (cell) {
      setAnchorEl(cell);
    }
  }, [apiRef, id, field]);

  useEffect(() => {
    if (hasFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [hasFocus]);

  const handleChange = (event) => {
    const newValue = event.target.value;
    setValueState(newValue);
    apiRef.current.setEditCellValue(
      { id, field, value: newValue, debounceMs: 200 },
      event
    );
  };

  if (!anchorEl) return null;

  return (
    <Popper
      open
      anchorEl={anchorEl}
      placement="bottom-start"
      modifiers={[
        { name: "flip", enabled: true },
        { name: "preventOverflow", options: { boundary: "clippingParents" } },
      ]}
      style={{ zIndex: 2000 }}
      container={apiRef.current.rootElement}
    >
      <Paper
        sx={{
          p: 1,
          minWidth: 300,
          boxShadow: 4,
          borderRadius: 2,
          backgroundColor: "background.paper",
        }}
      >
        <InputBase
          multiline
          rows={4}
          fullWidth
          value={valueState}
          onChange={handleChange}
          inputRef={inputRef}
          sx={(theme) => ({
            textarea: { resize: "vertical" },
            border: `1px solid ${theme.palette.primary.main}`,
            borderRadius: "8px",
            padding: "6px 10px",
            fontSize: "0.9rem",
          })}
        />
      </Paper>
    </Popper>
  );
}

EditTextarea.propTypes = {
  id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  field: PropTypes.string.isRequired,
  value: PropTypes.any,
  hasFocus: PropTypes.bool,
};
