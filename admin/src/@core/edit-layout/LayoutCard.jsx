import { Box, Grid, Typography } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import PropTypes from "prop-types";

const components = {
  header: "Header",
  view: "Article View",
  table: "Detail Table",
};

const LayoutCard = (props) => {
  const { layout, selectedLayout, setSelectedLayout = () => {} } = props;

  const { header, view, table } = layout.comps;

  const getGridSize = (size) => {
    switch (size) {
      case "full":
        return { xs: 12 };
      case "left":
      case "right":
        return { xs: 6 };
      default:
        return { xs: 12 };
    }
  };

  return (
    <Box
      sx={{
        border: "1px solid var(--border)",
        borderRadius: "3px",
        padding: 2,
        position: "relative",
        cursor: "pointer",
        boxShadow: 2,
        transition: "box-shadow 0.3s ease-in-out",
        "&:hover": {
          boxShadow: 6,
        },
      }}
      onClick={() => setSelectedLayout(layout)}
    >
      {JSON.stringify(layout) === JSON.stringify(selectedLayout) && (
        <CheckIcon
          color="success"
          sx={{ position: "absolute", right: 0, top: 0, fontWeight: 800 }}
        />
      )}

      <Typography variant="h6" mb={2} fontSize={"1em"}>
        {layout.name}
      </Typography>

      <Grid container spacing={1}>
        <Grid item {...getGridSize(header)}>
          <Box
            sx={{ border: "1px solid var(--border)", padding: 2, borderRadius: "3px" }}
          >
            {components.header}
          </Box>
        </Grid>
        {selectedLayout.id !== "full" && (
          <Grid item {...getGridSize(view)}>
            <Box
              sx={{ border: "1px solid var(--border)", padding: 2, borderRadius: "3px" }}
            >
              {components.view}
            </Box>
          </Grid>
        )}

        <Grid item {...getGridSize(table)}>
          <Box
            sx={{ border: "1px solid var(--border)", padding: 2, borderRadius: "3px" }}
          >
            {components.table}
          </Box>
        </Grid>
        {selectedLayout.id === "full" && (
          <Grid item {...getGridSize(view)}>
            <Box
              sx={{ border: "1px solid var(--border)", padding: 2, borderRadius: "3px" }}
            >
              {components.view}
            </Box>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

LayoutCard.propTypes = {
  layout: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    comps: PropTypes.shape({
      header: PropTypes.string.isRequired,
      view: PropTypes.string.isRequired,
      table: PropTypes.string.isRequired,
    }).isRequired,
  }).isRequired,
  selectedLayout: PropTypes.string.isRequired,
  setSelectedLayout: PropTypes.func,
};

LayoutCard.defaultProps = {
  setSelectedLayout: () => {},
};
export default LayoutCard;
