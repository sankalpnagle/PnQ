import { useState, useLayoutEffect, useCallback } from "react";
import { useGridApiContext } from "@mui/x-data-grid";
import InputBase from "@mui/material/InputBase";
import Popper from "@mui/material/Popper";
import Paper from "@mui/material/Paper";

function EditTextarea(props) {
  const { id, field, value, colDef, hasFocus } = props;
  const [valueState, setValueState] = useState(value);
  const [anchorEl, setAnchorEl] = useState(null);
  const [inputRef, setInputRef] = useState(null);
  const apiRef = useGridApiContext();

  useLayoutEffect(() => {
    const timeout = setTimeout(() => {
      if (hasFocus && inputRef) {
        inputRef.focus();
      }
    }, 0);
    return () => clearTimeout(timeout);
  }, [hasFocus, inputRef]);

  const handleRef = useCallback((el) => {
    setAnchorEl(el);
  }, []);

  const handleChange = useCallback(
    (event) => {
      const newValue = event.target.value;
      setValueState(newValue);
      apiRef.current.setEditCellValue(
        { id, field, value: newValue, debounceMs: 200 },
        event
      );
    },
    [apiRef, field, id]
  );

  return (
    <div style={{ position: "relative", alignSelf: "flex-start" }}>
      <div
        ref={handleRef}
        style={{
          height: 1,
          width: colDef.computedWidth,
          display: "block",
          position: "absolute",
          top: 0,
        }}
      />
      {anchorEl && (
        <Popper open anchorEl={anchorEl} placement="bottom-start">
          <Paper sx={{ p: 1, minWidth: colDef.computedWidth }}>
            <InputBase
              multiline
              rows={field === "text" ? 15 : 4}
              value={valueState}
              sx={{
                textarea: { resize: "both" },
                width: "100%",
                border: (theme) => `1px solid ${theme.palette.primary.main}`,
                borderRadius: 1,
                p: 1,
              }}
              onChange={handleChange}
              inputRef={(ref) => setInputRef(ref)}
            />
          </Paper>
        </Popper>
      )}
    </div>
  );
}

export default EditTextarea;
