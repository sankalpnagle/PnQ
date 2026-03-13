import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Stack,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ClusterHeader from "./ClusterHeader";
import PublicationInfoSection from "./PublicationInfoSection";
import SubDivisionsTable from "./SubDivisionsTable";
import PropTypes from "prop-types";

const ClusterAccordion = ({
  cluster,
  index,
  onEditDivision,
  onEditSubDivision,
}) => {
  const publicationInfo = cluster?.publicationInfo || {};
  const subDivisions = cluster?.subDivisions || [];

  return (
    <Accordion
      key={`${cluster.division}-${index}`}
      disableGutters
      sx={{
        borderRadius: 2,
        boxShadow: 1,
        "&::before": { display: "none" },
        "&:hover": {
          boxShadow: 2,
        },
        mb: 1,
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{
          "& .MuiAccordionSummary-content": {
            width: "100%",
            alignItems: { xs: "flex-start", sm: "center" },
          },
        }}
      >
        <ClusterHeader
          cluster={cluster}
          onEditDivision={() => onEditDivision(cluster)}
        />
      </AccordionSummary>
      <AccordionDetails sx={{ pt: 0 }}>
        <Stack spacing={3}>
          <PublicationInfoSection publicationInfo={publicationInfo} />
          <SubDivisionsTable
            subDivisions={subDivisions}
            onEditSubDivision={(subIdx) => onEditSubDivision(cluster, subIdx)}
          />
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
};

ClusterAccordion.propTypes = {
  cluster: PropTypes.object.isRequired,
  index: PropTypes.number.isRequired,
  onEditDivision: PropTypes.func.isRequired,
  onEditSubDivision: PropTypes.func.isRequired,
};

export default ClusterAccordion;

