import PropTypes from "prop-types";
import {
  Box,
  Checkbox,
  Typography,
  useTheme,
  Button,
  Stack,
} from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import BaseSlideModal from "../../../@core/MUI-Core/BaseSlideModal";
import { useEffect, useState } from "react";
import { CheckCircleOutline, RadioButtonUnchecked } from "@mui/icons-material";
import * as XLSX from "xlsx";
import { onlineColumns, printColumns } from "./data";

const ColumnSelector = ({ open, onClose, rows = [], media }) => {
  const theme = useTheme();
  const defaultColumns =
    media === "online" ? onlineColumns : printColumns || [];
  const [selectedColumns, setSelectedColumns] = useState([]);

  useEffect(() => {
    setSelectedColumns(defaultColumns.map((col) => col.value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [media]);

  const handleToggle = (column) => {
    setSelectedColumns((prev) =>
      prev.includes(column)
        ? prev.filter((c) => c !== column)
        : [...prev, column]
    );
  };

  const handleSelectAll = () => {
    setSelectedColumns(
      selectedColumns.length === defaultColumns.length
        ? []
        : defaultColumns.map((col) => col.value)
    );
  };

  const handleExportCSV = () => {
    const filteredData = rows.map((row) => {
      let newRow = {};
      selectedColumns.forEach((col) => {
        newRow[col] = row[col];
      });
      return newRow;
    });

    const worksheet = XLSX.utils.json_to_sheet(filteredData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data");

    // Get today's date & time
    const now = new Date();
    const formattedDate = now
      .toISOString()
      .replace(/T/, "_")
      .replace(/:/g, "-")
      .split(".")[0];

    const fileName = `${formattedDate}_adhocdumpprint.xlsx`;

    XLSX.writeFile(workbook, fileName);
    onClose();
  };

  return (
    <BaseSlideModal
      open={open}
      height={"86vh"}
      onClose={onClose}
      showCloseIcon
      size="sm"
      title={
        <Typography
          variant="h6"
          sx={{ fontWeight: 600, color: theme.palette.primary.main }}
        >
          Customize Columns
        </Typography>
      }
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          bgcolor: theme.palette.background.default,
        }}
      >
        <Stack
          direction="row"
          justifyContent={"space-between"}
          spacing={2}
          sx={{ p: 2, pb: 1 }}
        >
          <Button
            variant="outlined"
            size="small"
            onClick={handleSelectAll}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              borderColor: theme.palette.primary.light,
              color: theme.palette.primary.main,
              "&:hover": {
                borderColor: theme.palette.primary.main,
              },
            }}
          >
            {selectedColumns.length === defaultColumns.length
              ? "Deselect All"
              : "Select All"}
          </Button>
          <Typography
            variant="caption"
            sx={{
              alignSelf: "center",
              color: theme.palette.text.secondary,
              fontStyle: "italic",
            }}
          >
            {selectedColumns.length} of {defaultColumns.length} selected
          </Typography>
          <Button
            size="small"
            variant="contained"
            onClick={handleExportCSV}
            sx={{
              py: 1.5,
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 500,
              boxShadow: "none",
              "&:hover": {
                boxShadow: theme.shadows[2],
              },
            }}
          >
            Take Dump
          </Button>
        </Stack>

        <Box
          sx={{
            flex: 1,
            overflowY: "auto",
            p: 2,
            pt: 0,
            "&::-webkit-scrollbar": {
              width: "6px",
            },
            "&::-webkit-scrollbar-thumb": {
              backgroundColor: theme.palette.action.disabled,
              borderRadius: "3px",
            },
          }}
        >
          <AnimatePresence>
            {defaultColumns.map((col, index) => (
              <motion.div
                key={col}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ delay: index * 0.03, duration: 0.2 }}
                layout
              >
                <Box
                  onClick={() => handleToggle(col.value)}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    p: 1.5,
                    my: 1,
                    borderRadius: 2,
                    bgcolor: selectedColumns.includes(col.value)
                      ? theme.palette.primary.light + "20"
                      : theme.palette.background.paper,
                    boxShadow: theme.shadows[1],
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    border: `1px solid ${
                      selectedColumns.includes(col.value)
                        ? theme.palette.primary.main + "30"
                        : theme.palette.divider
                    }`,
                    "&:hover": {
                      transform: "translateY(-1px)",
                      boxShadow: theme.shadows[2],
                      bgcolor: selectedColumns.includes(col.value)
                        ? theme.palette.primary.light + "30"
                        : theme.palette.action.hover,
                    },
                  }}
                >
                  <Typography
                    variant="body1"
                    sx={{
                      flexGrow: 1,
                      textAlign: "left",
                      ml: 1,
                      color: selectedColumns.includes(col.value)
                        ? theme.palette.primary.dark
                        : theme.palette.text.primary,
                      fontWeight: selectedColumns.includes(col.value)
                        ? 500
                        : 400,
                    }}
                  >
                    {col.label}
                  </Typography>
                  <Checkbox
                    checked={selectedColumns.includes(col.value)}
                    icon={<RadioButtonUnchecked />}
                    checkedIcon={
                      <CheckCircleOutline
                        sx={{ color: theme.palette.primary.main }}
                      />
                    }
                    sx={{
                      p: 0,
                      "&:hover": {
                        bgcolor: "transparent",
                      },
                    }}
                  />
                </Box>
              </motion.div>
            ))}
          </AnimatePresence>
        </Box>
      </Box>
    </BaseSlideModal>
  );
};

ColumnSelector.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  rows: PropTypes.array,
  media: PropTypes.string,
};
export default ColumnSelector;
