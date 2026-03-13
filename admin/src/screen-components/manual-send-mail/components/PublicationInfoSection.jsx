import { Box, Chip, Stack, Typography } from "@mui/material";
import LanguageIcon from "@mui/icons-material/Language";
import PrintIcon from "@mui/icons-material/Print";
import PropTypes from "prop-types";

const PublicationInfoSection = ({ publicationInfo }) => {
  const onlineLanguages = publicationInfo?.online?.language?.join(", ") || "—";
  const printLanguages = publicationInfo?.print?.language?.join(", ") || "—";
  const editionTypes = publicationInfo?.print?.editionType?.join(", ") || "—";
  const pubTypes = publicationInfo?.print?.pubType?.join(", ") || "—";
  const pubCategories = publicationInfo?.print?.pubCategory?.join(", ") || "—";

  return (
    <Stack direction={{ xs: "column", md: "row" }} spacing={3}>
      <Box flex={1}>
        <Typography
          variant="subtitle2"
          color="text.secondary"
          gutterBottom
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.5,
          }}
        >
          <LanguageIcon fontSize="small" />
          Online publication
        </Typography>
        <Stack direction="row" flexWrap="wrap" spacing={1}>
          <Chip
            size="small"
            label={`Languages: ${onlineLanguages}`}
            color="primary"
            variant="outlined"
            icon={<LanguageIcon />}
          />
        </Stack>
      </Box>
      <Box flex={1}>
        <Typography
          variant="subtitle2"
          color="text.secondary"
          gutterBottom
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.5,
          }}
        >
          <PrintIcon fontSize="small" />
          Print publication
        </Typography>
        <Stack direction="row" flexWrap="wrap" spacing={1}>
          <Chip
            size="small"
            label={`Languages: ${printLanguages}`}
            color="primary"
            variant="outlined"
          />
          <Chip
            size="small"
            label={`Edition: ${editionTypes}`}
            color="secondary"
            variant="outlined"
          />
          <Chip
            size="small"
            label={`Types: ${pubTypes}`}
            color="info"
            variant="outlined"
          />
          <Chip
            size="small"
            label={`Categories: ${pubCategories}`}
            color="warning"
            variant="outlined"
          />
        </Stack>
      </Box>
    </Stack>
  );
};

PublicationInfoSection.propTypes = {
  publicationInfo: PropTypes.object,
};

export default PublicationInfoSection;
