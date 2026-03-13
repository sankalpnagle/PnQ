import { Stack } from "@mui/material";
import useDropdowns from "../../../../hooks/useDropdowns";
import CustomMultiSelect from "../../../../@core/CustomMultiSelect";
import { useState } from "react";

const Others = ({ data }) => {
  const { clientsArray, cityArray } = useDropdowns();

  //   state variables
  const [selectedClients, setSelectedClients] = useState([]);
  const [selectedCities, setSelectedCities] = useState([]);
  return (
    <Stack direction={"column"} gap={1} mx={1}>
      <CustomMultiSelect
        title="Client"
        selectedItems={selectedClients}
        setSelectedItems={setSelectedClients}
        keyId="clientId"
        keyName="clientName"
        options={clientsArray}
        dropdownToggleWidth={"100%"}
        height={35}
      />
      <CustomMultiSelect
        title="Cities"
        selectedItems={selectedCities}
        setSelectedItems={setSelectedCities}
        keyId="cityId"
        keyName="cityName"
        options={cityArray}
        dropdownToggleWidth={"100%"}
        height={35}
      />
    </Stack>
  );
};

export default Others;
