/* eslint-disable react-hooks/exhaustive-deps */
import PropTypes from "prop-types";
import { useEffect } from "react";
import CustomSingleSelect from "../../../../@core/CustomSingleSelect2";
import CustomMultiSelect from "../../../../@core/CustomMultiSelect";
import { Box } from "@mui/material";
import useStore from "../../../../store/store";

const Publication = ({
  publicationGroup,
  publication,
  setPublication,
  width = 250,
  dropdownWidth = 250,
  placement = "bottom-end",
  isMultiple = false,
}) => {
  const {
    fetchPublicationData,
    fetchPublicationPrintData,
    publicationData: publications,
  } = useStore();

  useEffect(() => {
    if (publicationGroup) {
      fetchPublicationData(publicationGroup);
    } else {
      fetchPublicationPrintData();
    }
  }, [publicationGroup]);

  return (
    <Box width={width}>
      {isMultiple ? (
        <CustomMultiSelect
          dropdownToggleWidth={width}
          dropdownWidth={dropdownWidth}
          keyId="publicationId"
          keyName="publicationName"
          options={publications || []}
          title="Publication"
          selectedItems={publication}
          setSelectedItems={setPublication}
          height={35}
        />
      ) : (
        <CustomSingleSelect
          dropdownToggleWidth={width}
          dropdownWidth={dropdownWidth}
          keyId="publicationId"
          keyName="publicationName"
          options={publications || []}
          title="Publication"
          selectedItem={publication}
          setSelectedItem={setPublication}
          height={35}
          placement={placement}
        />
      )}
    </Box>
  );
};
Publication.propTypes = {
  publicationGroup: PropTypes.string,
  publication: PropTypes.oneOfType([PropTypes.string, PropTypes.array])
    .isRequired,
  setPublication: PropTypes.func.isRequired,
  width: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  dropdownWidth: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  placement: PropTypes.string,
  isMultiple: PropTypes.bool,
};
export default Publication;
