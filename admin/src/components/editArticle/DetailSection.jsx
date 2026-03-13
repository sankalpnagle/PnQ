import {
  Box,
  Typography,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Grid,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import toast from "react-hot-toast";
import { ResizableBox } from "react-resizable";
import "react-resizable/css/styles.css";
import axiosInstance from "../../../axiosConfig";
import { classifications } from "../../constants/dataArray";

const Details = ({ selectedRow }) => {
  const socialFeedId = selectedRow?.socialFeedId;

  const [headerData, setHeaderData] = useState(null);
  const [updateLoading, setUpdateLoading] = useState(false);

  const [formFields, setFormFields] = useState({
    headline: "",
    journalist: "",
    summary: "",
    iAlignment: "",
    vAlignment: "",
    classification: "",
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormFields((prevFields) => ({
      ...prevFields,
      [name]: value,
    }));
  };

  const handleImageChange = (event, newAlignment) => {
    setFormFields((prevFields) => ({
      ...prevFields,
      iAlignment: newAlignment,
    }));
  };

  const handleVideoChange = (event, newAlignment) => {
    setFormFields((prevFields) => ({
      ...prevFields,
      vAlignment: newAlignment,
    }));
  };

  // * fetching header data
  const fetchSocialFeedHeader = async () => {
    try {
      const response = await axiosInstance.get(
        `/qc2OnlineHeader?socialFeedId=${socialFeedId}`
      );

      if (response.data.responseData.statusCode === 1) {
        const data = response.data.responseData.data;

        setHeaderData(data);
        setFormFields({
          headline: data.headline || "",
          journalist: data.author || "",
          summary: data.summary || "",
          iAlignment: data.hasImage,
          vAlignment: data.video,
          classification: data.classification,
        });
      }
    } catch (error) {
      toast.error("Error while fetching header data");
    }
  };

  useEffect(() => {
    if (socialFeedId) {
      fetchSocialFeedHeader();
    }
  }, [socialFeedId]);

  const handleHeaderUpdate = async (e) => {
    e.preventDefault();
    try {
      setUpdateLoading(true);

      const request_data = {
        socialFeedId: selectedRow?.socialFeedId,
      };

      if (formFields.headline !== headerData.headline) {
        request_data.headline = formFields.headline;
      }
      if (formFields.summary !== headerData.headSummary) {
        request_data.summary = formFields.summary;
      }
      if (formFields.journalist !== headerData.authorName) {
        request_data.author = formFields.journalist;
      }
      if (formFields.iAlignment !== headerData.asImage) {
        request_data.hasImage = formFields.iAlignment ? "Y" : "N";
      }
      if (formFields.vAlignment !== headerData.hasVideo) {
        request_data.hasVideo = formFields.vAlignment ? "Y" : "N";
      }
      if (formFields.classification !== headerData.classification) {
        request_data.classification = formFields.classification;
      }

      const updatesExist = Object.keys(request_data).length > 1;

      if (!updatesExist) {
        setUpdateLoading(false);
        toast.error("No changes to update.");
        return;
      }

      const data = { data: [request_data], qcType: "QC2" };
      const response = await axiosInstance.post(
        `/updateSocialFeedHeader`,
        data
      );

      if (response.data.processStatus.statusCode === 1) {
        setUpdateLoading(false);
        fetchSocialFeedHeader();
        toast.success(
          response.data.processStatus.log.result.success[0]?.updateStatus
        );
      } else {
        toast.error("Something went wrong.");
      }
    } catch (error) {
      setUpdateLoading(false);
      toast.error(error.message);
    }
  };

  const headers = [
    { label: "Root Url", value: selectedRow.link, name: "rootUrl" },
    { label: "Headline", value: formFields.headline, name: "headline" },
    // { label: "Journalist", value: formFields.journalist, name: "journalist" },
    // { label: "Qc1 By", value: selectedRow.qc1By, name: "qc1By" },
    { label: "Summary", value: formFields.summary, name: "summary" },
  ];

  return (
    <ResizableBox
      width={Infinity}
      height={380}
      minConstraints={[Infinity, 200]}
      maxConstraints={[Infinity, 820]}
      resizeHandles={["s"]}
      style={{ overflow: "hidden" }}
    >
      <Box sx={{ width: "100%", mt: 1 }}>
        <form onSubmit={handleHeaderUpdate}>
          <Grid container spacing={1}>
            {headers.map((field) => (
              <Grid item xs={12} key={field.label}>
                <TextField
                  fullWidth
                  size="small"
                  label={field.label}
                  value={field.value}
                  name={field.name}
                  onChange={handleInputChange}
                  multiline
                  InputProps={{
                    readOnly:
                      field.label === "Qc1By" || field.label === "Root Url",
                    style: {
                      fontSize: "0.9em",
                    },
                  }}
                  InputLabelProps={{
                    style: { fontSize: "0.9em" },
                  }}
                  maxRows={2}
                />
              </Grid>
            ))}

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                label={"Journalist"}
                value={formFields.journalist}
                name={"journalist"}
                onChange={handleInputChange}
                InputProps={{
                  style: {
                    fontSize: "0.9em",
                  },
                }}
                InputLabelProps={{
                  style: { fontSize: "0.9em" },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                size="small"
                label={"Qc1 By"}
                value={selectedRow.qc1By}
                name="qc1By"
                onChange={handleInputChange}
                InputProps={{
                  readOnly: true,
                  style: {
                    fontSize: "0.9em",
                  },
                }}
                InputLabelProps={{
                  style: { fontSize: "0.9em" },
                }}
              />
            </Grid>

            {/* Toggle Button for Image */}
            <Grid item xs={12} sm={6}>
              <Typography variant="body2">Has Image?</Typography>
              <ToggleButtonGroup
                value={formFields.iAlignment}
                exclusive
                onChange={handleImageChange}
                size="small"
              >
                <ToggleButton value={true} color="success">
                  Yes
                </ToggleButton>
                <ToggleButton value={false} color="error">
                  No
                </ToggleButton>
              </ToggleButtonGroup>
            </Grid>

            {/* Toggle Button for Video */}
            <Grid item xs={12} sm={6}>
              <Typography variant="body2">Has Video?</Typography>
              <ToggleButtonGroup
                value={formFields.vAlignment}
                exclusive
                onChange={handleVideoChange}
                size="small"
              >
                <ToggleButton value={true} color="success">
                  Yes
                </ToggleButton>
                <ToggleButton value={false} color="error">
                  No
                </ToggleButton>
              </ToggleButtonGroup>
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth size="small">
                <InputLabel id="classification" sx={{ fontSize: "0.9em" }}>
                  Classification
                </InputLabel>
                <Select
                  size="small"
                  fullWidth
                  label={"classification"}
                  labelId="classification"
                  name={"classification"}
                  value={formFields.classification}
                  onChange={handleInputChange}
                  sx={{ fontSize: "0.9em" }}
                >
                  {classifications.map((classification) => (
                    <MenuItem
                      key={classification}
                      value={classification}
                      sx={{ fontSize: "0.9em" }}
                    >
                      {classification}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12}>
              <Button
                fullWidth
                size="small"
                variant={updateLoading ? "outlined" : "contained"}
                type="submit"
                sx={{ display: "flex", alignItems: "center", gap: 1 }}
              >
                {updateLoading && <CircularProgress size={"1em"} />}
                Update
              </Button>
            </Grid>
          </Grid>
        </form>
      </Box>
    </ResizableBox>
  );
};

Details.propTypes = {
  selectedRow: PropTypes.shape({
    link: PropTypes.shape({
      props: PropTypes.shape({
        href: PropTypes.string,
      }),
    }),
    headline: PropTypes.string,
    authorName: PropTypes.string,
    headSummary: PropTypes.string,
    qc1By: PropTypes.string,
    hasImage: PropTypes.string,
    hasVideo: PropTypes.string,
    socialFeedId: PropTypes.string,
  }),
};

export default Details;
