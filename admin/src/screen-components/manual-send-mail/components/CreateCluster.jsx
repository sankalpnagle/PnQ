import PropTypes from "prop-types";
import { Box } from "@mui/material";

const CreateCluster = (props) => {
  // eslint-disable-next-line no-unused-vars
  const { clientId } = props;

  return <Box>CreateCluster</Box>;
};

CreateCluster.propTypes = {
  clientId: PropTypes.string.isRequired,
};

export default CreateCluster;
