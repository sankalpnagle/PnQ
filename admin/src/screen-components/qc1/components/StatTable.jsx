import PropTypes from "prop-types";
import { useMemo } from "react";
import BaseSlideModal from "../../../@core/MUI-Core/BaseSlideModal";
import { Chip } from "@mui/material";
import BaseTable from "../../../@core/MUI-Core/BaseTable";
import { ROW_HIGHLIGHT_COLORS, BACKGROUND_COLORS } from "../../../constants/colors";

const StatTable = ({ open, onClose, data = [] }) => {
  const rows = useMemo(() => data || [], [data]);

  const columns = useMemo(() => {
    if (rows.length === 0) return [];

    return Object.keys(rows[0]).map((key) => ({
      id: key,
      label: key,
      render:
        key === "status"
          ? (value, row) => (
            <Chip
              label={value}
              color={row.type === "error" ? "error" : "success"}
              variant="outlined"
              size="small"
              sx={{ fontWeight: 500 }}
            />
          )
          : (value) => value,
    }));
  }, [rows]);

  return (
    <BaseSlideModal
      open={open}
      onClose={onClose}
      showCloseIcon
      title="Article Stats"
    >
      <BaseTable
        columns={columns}
        rows={rows}
        rowProps={(row, idx) => ({
          backgroundColor:
            row.type === "error" ? ROW_HIGHLIGHT_COLORS.warning : idx % 2 ? BACKGROUND_COLORS.offWhite : "inherit",
        })}
      />
    </BaseSlideModal>
  );
};

StatTable.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  data: PropTypes.arrayOf(
    PropTypes.shape({
      status: PropTypes.string,
      type: PropTypes.string,
      [PropTypes.string]: PropTypes.any,
    })
  ),
};
export default StatTable;
