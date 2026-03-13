import { Box, FormControl, MenuItem, Select, InputLabel } from "@mui/material";
import { qc1ArrayWithPartially } from "../../constants/dataArray";
import { useEffect, useState } from "react";
import ActionHeader from "./ActionHeader";
import toast from "react-hot-toast";

const menu = ["QC1Online", "QC1Print"];

const QCDone = () => {
  const [qcDone, setQcDone] = useState({ qc1Online: "", qc1Print: "" });

  // Load from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("qcDone");
    if (stored) {
      setQcDone(JSON.parse(stored));
    } else {
      localStorage.setItem(
        "qcDone",
        JSON.stringify({ qc1Online: "", qc1Print: "" })
      );
    }
  }, []);

  const handleChange = (m, value) => {
    setQcDone((prev) => ({ ...prev, [m.toLowerCase()]: value }));
  };

  const handleSave = () => {
    localStorage.setItem("qcDone", JSON.stringify(qcDone));
    toast.success("Settings saved successfully!");
  };

  const handleClear = () => {
    const cleared = { qc1Online: "", qc1Print: "" };
    setQcDone(cleared);
    localStorage.setItem("qcDone", JSON.stringify(cleared));
  };

  return (
    <Box sx={{ p: 2 }}>
      <ActionHeader
        clearTooltip="Clear all Selection"
        onClear={handleClear}
        saveTooltip="Save my priorities."
        onCheck={handleSave}
      />

      <Box display="flex" gap={2} mt={2}>
        {menu.map((m) => (
          <FormControl key={m} size="small" sx={{ minWidth: 160 }}>
            <InputLabel>{m}</InputLabel>
            <Select
              label={m}
              value={qcDone[m.toLowerCase()] || ""}
              onChange={(e) => handleChange(m, e.target.value)}
            >
              <MenuItem value="">
                <em>Select {m}</em>
              </MenuItem>
              {qc1ArrayWithPartially.map((i) => (
                <MenuItem key={i.value} value={i.value}>
                  {i.option}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        ))}
      </Box>
    </Box>
  );
};

export default QCDone;
