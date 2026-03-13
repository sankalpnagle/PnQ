import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  TextField,
  Divider,
  CircularProgress,
  Grid,
} from "@mui/material";
import CustomSingleSelect from "../../@core/CustomSingleSelect2";
import axiosInstance from "../../../axiosConfig";
import useDropdowns from "../../hooks/useDropdowns";
import BaseSlideModal from "../../@core/MUI-Core/BaseSlideModal";
import { snack } from "../../@core/providers/SnackProvider";

const OnlineAddModal = ({ open, handleClose }) => {
  const [formData, setFormData] = useState({
    publicationName: "",
    shortPublication: "",
    actualPublication: "",
  });

  const [city, setCity] = useState("");
  const [insertLoading, setInsertLoading] = useState(false);
  const [isAllSatisfied, setIsAllSatisfied] = useState(false);

  const { cityArray: cities } = useDropdowns();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  useEffect(() => {
    const isAllFieldsFilled =
      formData.publicationName &&
      formData.shortPublication &&
      formData.actualPublication &&
      city;

    setIsAllSatisfied(isAllFieldsFilled);
  }, [
    formData.publicationName,
    formData.shortPublication,
    formData.actualPublication,
    city,
  ]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAllSatisfied) {
      snack.error("Please fill all the fields.");
      return;
    }
    try {
      setInsertLoading(true);
      const requestData = {
        pubName: formData.publicationName,
        actualPub: formData.actualPublication,
        shortPub: formData.shortPublication,
        cityId: city,
      };

      const response = await axiosInstance.post(
        "/addOnlinePublication",
        requestData
      );

      if (response.data.processStatus.statusCode === 1) {
        snack.success(response.data.processStatus.message);
        setFormData({
          publicationName: "",
          actualPublication: "",
          shortPublication: "",
        });
        setCity("");
        handleClose();
      } else {
        snack.error(response.data.processStatus.message);
      }
    } catch (error) {
      snack.error("Something went wrong");
    } finally {
      setInsertLoading(false);
    }
  };

  const textFields = [
    {
      label: "Publication Name",
      name: "publicationName",
      value: formData.publicationName,
    },
    {
      label: "Short Publication",
      name: "shortPublication",
      value: formData.shortPublication,
    },
    {
      label: "Actual Publication",
      name: "actualPublication",
      value: formData.actualPublication,
    },
  ];

  return (
    <BaseSlideModal
      open={open}
      onClose={handleClose}
      title={"Add Online Publication"}
      showCloseIcon
    >
      <Box
        component={"form"}
        onSubmit={handleSubmit}
        sx={{ display: "flex", flexDirection: "column", gap: 1 }}
      >
        <Grid container spacing={2}>
          {textFields.map((item, index) => (
            <Grid item xs={12} md={6} key={index}>
              <TextField
                label={item.label}
                name={item.name}
                value={item.value}
                onChange={handleChange}
                fullWidth
                size="small"
                required
              />
            </Grid>
          ))}

          <Grid item xs={12} md={6}>
            <CustomSingleSelect
              dropdownWidth={378}
              keyId="cityId"
              keyName="cityName"
              options={cities}
              dropdownToggleWidth={"100%"}
              title="City"
              selectedItem={city}
              setSelectedItem={setCity}
              height={40}
              isRequired
            />
          </Grid>
        </Grid>

        <Divider sx={{ my: 1 }} />
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 1,
          }}
        >
          <Button onClick={handleClose} variant="outlined" size="small">
            Cancel
          </Button>
          <Button
            type="submit"
            variant={insertLoading ? "outlined" : "contained"}
            size="small"
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
          >
            {insertLoading && <CircularProgress size={"1em"} />}
            Add
          </Button>
        </Box>
      </Box>
    </BaseSlideModal>
  );
};

OnlineAddModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
};

export default OnlineAddModal;
