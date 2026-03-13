import { Grid, TextField } from "@mui/material";
import PropTypes from "prop-types";

/**
 * Display-only mailer logic and format from client mailerInfo.
 * Options passed from parent to resolve IDs to display names.
 */
const MailerInfoDisplay = ({
  mailerInfo,
  mailerLogicOptions = [],
  mailerFormatOptions = [],
}) => {
  const { mailerLogic, mailerFormat } = mailerInfo || {};

  const logicLabel =
    mailerLogicOptions.find((o) => o.logicId === mailerLogic)?.name ??
    mailerLogic ??
    "";
  const formatLabel =
    mailerFormatOptions.find((o) => o.formatId === mailerFormat)?.name ??
    mailerFormat ??
    "";

  if (!mailerLogic && !mailerFormat) return null;

  return (
    <Grid container spacing={2} sx={{ mt: 1, width: "100%" }}>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Mailer Logic"
          value={logicLabel}
          size="small"
          fullWidth
          InputProps={{ readOnly: true }}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Mailer Format"
          value={formatLabel}
          size="small"
          fullWidth
          InputProps={{ readOnly: true }}
        />
      </Grid>
    </Grid>
  );
};

MailerInfoDisplay.propTypes = {
  mailerInfo: PropTypes.shape({
    mailerLogic: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    mailerFormat: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }),
  mailerLogicOptions: PropTypes.array,
  mailerFormatOptions: PropTypes.array,
};

export default MailerInfoDisplay;
