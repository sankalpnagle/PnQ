import {
  Typography,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Grid,
  Button,
  CircularProgress,
} from "@mui/material";

import { useEffect, useState } from "react";

// ** third-party imports
import PropTypes from "prop-types";
import toast from "react-hot-toast";
import axiosInstance from "../../../../axiosConfig";

const Details = ({ socialFeedId }) => {
  const [selectedRow, setSelectedRow] = useState(null);
  const [formData, setFormData] = useState({
    rootURl: "",
    headline: "",
    journalist: "",
    summary: "",
    qc1By: "",
    hasImage: false,
    hasVideo: false,
  });
  const [updateLoading, setUpdateLoading] = useState(false);

  const fetchHeader = async () => {
    try {
      const response = await axiosInstance.get(
        `/qc2OnlineHeader?socialFeedId=${socialFeedId}`
      );
      if (response.data.responseData.statusCode === 1) {
        const localData = response.data.responseData.data;
        setSelectedRow({ ...localData });
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (socialFeedId) {
      fetchHeader();
    }
  }, [socialFeedId]);

  useEffect(() => {
    if (selectedRow) {
      setFormData({
        headline: selectedRow?.headline,
        journalist: selectedRow?.author,
        summary: selectedRow?.summary,
        hasImage: selectedRow?.hasImage,
        hasVideo: selectedRow?.video,
        qc1By: selectedRow.qc1By,
        rootURl: selectedRow.link,
      });
    }
  }, [selectedRow]);

  const handleImageChange = (event, newAlignment) => {
    setFormData((prev) => ({ ...prev, hasImage: newAlignment }));
  };

  const handleVideoChange = (event, newAlignment) => {
    setFormData((prev) => ({ ...prev, hasVideo: newAlignment }));
  };

  const handleInputChange = (e, name) => {
    const { value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleHeaderUpdate = async (e) => {
    e.preventDefault();
    try {
      setUpdateLoading(true);
      const requestData = {
        data: [
          {
            updateType: "U",
            socialFeedId,
            headline: formData.headline,
            summary: formData.summary,
            author: formData.journalist,
            hasImage: formData.hasImage ? "Y" : "N",
            hasVideo: formData.hasVideo ? "Y" : "N",
          },
        ],
        qcType: "QC2",
      };
      const response = await axiosInstance.post(
        `/updateSocialFeedHeader`,
        requestData
      );
      if (response.data.processStatus.statusCode === 1) {
        toast.success(
          response.data.processStatus.log.result.success[0]?.updateStatus
        );
        fetchHeader();
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setUpdateLoading(false);
    }
  };

  const formTextfield = [
    { label: "RootUrl", name: "rootURl", value: formData.rootURl },
    { label: "Headline", name: "headline", value: formData.headline },
    { label: "Journalist", name: "journalist", value: formData.journalist },
    { label: "QC1 By", name: "qc1By", value: formData.qc1By },
    { label: "Summary", name: "summary", value: formData.summary },
  ];

  return (
    <form onSubmit={handleHeaderUpdate}>
      <Grid container spacing={1}>
        {formTextfield.map((item, index) => (
          <Grid
            item
            key={index}
            xs={12}
            sm={item.label === "Journalist" || item.label === "QC1 By" ? 6 : 12}
          >
            <TextField
              fullWidth
              type="text"
              label={item.label}
              name={item.name}
              value={item.value}
              onChange={(e) => handleInputChange(e, item.name)}
              size="small"
              InputLabelProps={{ style: { fontSize: "0.9em" }, shrink: true }}
              InputProps={{
                style: { fontSize: "0.9em" },
                readOnly: item.label === "RootUrl" || item.label === "QC1 By",
              }}
              multiline={item.label === "Summary"}
            />
          </Grid>
        ))}

        {/* Toggle Button for Image */}
        <Grid item xs={12} sm={6}>
          <Typography variant="body2">Has Image?</Typography>
          <ToggleButtonGroup
            value={formData.hasImage}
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
            value={formData.hasVideo}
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

        {/* Submit Button */}
        <Grid item xs={12}>
          <Button
            size="small"
            type="submit"
            fullWidth
            variant={updateLoading ? "outlined" : "contained"}
            sx={{ display: "flex", alignItems: "center", gap: 1 }}
            disabled={updateLoading}
          >
            {updateLoading && <CircularProgress size="1em" />}Update
          </Button>
        </Grid>
      </Grid>
    </form>
  );
};

Details.propTypes = {
  selectedRow: PropTypes.shape({
    link: PropTypes.string,
    headline: PropTypes.string,
    author: PropTypes.string,
    summary: PropTypes.string,
    qc1By: PropTypes.string,
    hasImage: PropTypes.bool,
    hasVideo: PropTypes.bool,
    socialFeedId: PropTypes.number,
  }),
  socialFeedId: PropTypes.number,
};

export default Details;
