import { Box, Divider, Stack, Typography } from "@mui/material";
import { format, addMinutes } from "date-fns";
import { toTitleCase } from "../../../../utils/functions";
import PropTypes from "prop-types";

const formatKey = "MMM d, yyyy, h:mm:ss a";

// Helper function to safely format dates - converts UTC to IST
const formatDate = (dateValue) => {
  if (!dateValue) return "N/A";

  try {
    // Ensure the date string is treated as UTC by appending 'Z' if missing
    let dateString = dateValue.toString();

    if (
      !dateString.endsWith("Z") &&
      !dateString.includes("+") &&
      !dateString.includes("GMT")
    ) {
      dateString = dateString + "Z";
    }

    const utcDate = new Date(dateString);
    if (isNaN(utcDate.getTime())) return "N/A";

    // IST is UTC+5:30, convert by adding 330 minutes
    const istDate = addMinutes(utcDate, 330);
    return format(istDate, formatKey);
  } catch (error) {
    console.error("Error formatting date:", dateValue, error);
    return "N/A";
  }
};

function AuditInfo(props) {
  const { auditInfo = {} } = props;

  return (
    <Stack>
      <Divider textAlign="left" sx={{ "&:before": { width: "1%" }, mb: 2 }}>
        <Typography
          variant="h6"
          component="h2"
          fontWeight={500}
          color="text.primary"
          textTransform="capitalize"
        >
          Created
        </Typography>
      </Divider>

      <Stack direction="row" spacing={1.5} alignItems="flex-start">
        <Box minWidth={32} textAlign="right">
          <Typography
            variant="h6"
            component="h2"
            fontWeight={500}
            color="text.primary"
          >
            1.
          </Typography>
        </Box>
        <Box flexGrow={1}>
          <Typography
            variant="h6"
            component="h2"
            fontWeight={500}
            color="text.primary"
            textTransform="capitalize"
          >
            {toTitleCase(auditInfo?.created?.name || "")}
          </Typography>

          <Stack direction="row" spacing={1} alignItems="center" mb={0.5}>
            <Typography
              variant="subtitle2"
              fontWeight={500}
              color="text.primary"
            >
              Created By
            </Typography>

            <Typography variant="body2" color="text.secondary">
              {toTitleCase(auditInfo?.created?.name || "")}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center" mb={0.5}>
            <Typography
              variant="subtitle2"
              fontWeight={500}
              color="text.primary"
            >
              Modified on
            </Typography>

            <Typography variant="body2" color="text.secondary">
              {formatDate(auditInfo?.created?.on)}
            </Typography>
          </Stack>
        </Box>
      </Stack>

      <Divider textAlign="left" sx={{ "&:before": { width: "1%" }, my: 2 }}>
        <Typography
          variant="h6"
          component="h2"
          fontWeight={500}
          color="text.primary"
          textTransform="capitalize"
        >
          Modified
        </Typography>
      </Divider>
      {auditInfo?.modified?.map((item, index) => (
        <Stack key={index}>
          <Stack direction="row" spacing={1.5} alignItems="flex-start">
            <Box minWidth={32} textAlign="right">
              <Typography
                variant="h6"
                component="h2"
                fontWeight={500}
                color="text.primary"
              >
                {index + 1}.
              </Typography>
            </Box>
            <Box flexGrow={1}>
              <Typography
                variant="h6"
                component="h2"
                fontWeight={500}
                color="text.primary"
                textTransform="capitalize"
              >
                {toTitleCase(item?.name || "")}
              </Typography>

              <Stack direction="row" spacing={1} alignItems="center" mb={0.5}>
                <Typography
                  variant="subtitle2"
                  fontWeight={500}
                  color="text.primary"
                >
                  Modified By
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  {item?.name}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center" mb={0.5}>
                <Typography
                  variant="subtitle2"
                  fontWeight={500}
                  color="text.primary"
                >
                  Modified on
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  {formatDate(item?.on)}
                </Typography>
              </Stack>
            </Box>
          </Stack>

          {index !== auditInfo?.modified?.length - 1 && (
            <Divider sx={{ my: 2 }} variant="middle" />
          )}
        </Stack>
      ))}
    </Stack>
  );
}

export default AuditInfo;

AuditInfo.propTypes = {
  auditInfo: PropTypes.object.isRequired,
};
