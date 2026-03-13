import PropTypes from "prop-types";
import {
  Box,
  Modal,
  Button,
  Typography,
  CircularProgress,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
} from "@mui/material";
import { useEffect, useState } from "react";
import { StyledText, StyledWrapper } from "../common";
import CustomTextField from "../../../@core/CutsomTextField";
import YesOrNo from "../../../@core/YesOrNo";
import { countriesWithCode } from "../../../constants/dataArray";
import toast from "react-hot-toast";
import {
  addUpdatePublicationGroup,
  getSinglePubGroupData,
} from "../../../api/masters/publicationGroupMaster";

const PublicationGroupAddEditModal = ({
  open,
  handleClose,
  row,
  fromWhere,
  setFetchAfterSave,
}) => {
  const [publicationGroupId, setPublicationGroupId] = useState("");
  const [publicationGroupName, setPublicationGroupName] = useState("");
  const [qc3, setQc3] = useState("");
  const [copyright, setCopyright] = useState("");
  const [country, setCountry] = useState("");
  const [active, setActive] = useState("");

  const [updateLoading, setUpdateLoading] = useState(false);

  const fetchSinglePubGroupData = async () => {
    try {
      const response = await getSinglePubGroupData(row?.pubGroupId);

      setPublicationGroupName(response?.pubGroupName);
      setQc3(
        (response?.qc3 === "Y" && "Yes") || (response?.qc3 === "N" && "No")
      );
      setCopyright(response?.copyright || "");
      setCountry(String(response?.countryId) || "");
      setActive(
        (response?.isActive === "Y" && "Yes") ||
          (response?.isActive === "N" && "No")
      );
      setPublicationGroupId(response?.pubGroupId);
    } catch (error) {
      toast.error("Something went wrong.");
    }
  };
  useEffect(() => {
    if (open && row && fromWhere === "Edit") {
      fetchSinglePubGroupData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromWhere, row, open]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setUpdateLoading(true);
      const requestData = {
        pubGroupId: publicationGroupId,
      };
      if (fromWhere === "Edit") {
        if (publicationGroupName !== row?.pubGroupName) {
          requestData.pubGroupName = publicationGroupName;
        }
        if ((qc3 === "Yes" ? "Y" : "N") !== row?.qc3) {
          requestData.qc3 = qc3 === "Yes" ? "Y" : "N";
        }
        if (copyright !== row?.copyright) {
          requestData.copyright = copyright;
        }
        if (country !== String(row?.countryId)) {
          requestData.countryId = Number(country);
        }
        if (active !== (row?.isActive === "Y" ? "Yes" : "No")) {
          requestData.isActive = active === "Yes" ? "Y" : "N";
        }
      }

      const data = {
        pubGroupName: publicationGroupName,
        qc3: qc3 === "Yes" ? "Y" : "N",
        copyright: copyright,
        countryId: Number(country),
      };

      if (fromWhere === "Edit" && Object.keys(requestData).length === 1) {
        return;
      }

      if (fromWhere === "Add" && Object.keys(data).length !== 4) {
        return;
      }

      const endpoint =
        fromWhere === "Add"
          ? "/addPublicationGroup"
          : "/updatePublicationGroup";

      const response = await addUpdatePublicationGroup(
        endpoint,
        fromWhere === "Edit" ? requestData : data
      );

      if (response.statusCode === 1) {
        toast.success(response.message);
        setPublicationGroupId("");
        setPublicationGroupName("");
        setQc3("");
        setCopyright("");
        setCountry("");
        setActive("");
        if (fromWhere === "Add") {
          handleClose();
        }
        if (fromWhere === "Edit") {
          fetchSinglePubGroupData();
        }
        setFetchAfterSave(true);
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUpdateLoading(false);
    }
  };
  return (
    <Modal open={open} onClose={handleClose}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 600,
          bgcolor: "background.paper",
          boxShadow: 24,
          p: 1,
          borderRadius: 2,
        }}
      >
        <Typography fontSize={"1em"}>{fromWhere} Publication Group</Typography>

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4,
            p: 1,
            mt: 2,
            border: 1,
            borderRadius: 1,
            boxShadow: 2,
          }}
        >
          {fromWhere === "Add" && (
            <Typography
              sx={{
                textAlign: "end",
                fontSize: "0.7em",
                color: "grey.500",
              }}
            >
              * All fields are required.
            </Typography>
          )}

          {fromWhere === "Edit" && (
            <CustomTextField
              width={"100%"}
              placeholder={"Publication Group ID"}
              type={"text"}
              value={publicationGroupId}
              setValue={setPublicationGroupId}
              isDisabled
              isMediumSize
            />
          )}

          <CustomTextField
            width={"100%"}
            placeholder={"Publication Group Name"}
            type={"text"}
            value={publicationGroupName}
            setValue={setPublicationGroupName}
            isMediumSize
          />

          <YesOrNo
            mapValue={["Yes", "No"]}
            placeholder="QC3"
            // width={"100%"}
            value={qc3}
            setValue={setQc3}
          />

          <CustomTextField
            width={"100%"}
            placeholder={"Copyright"}
            type={"text"}
            value={copyright}
            setValue={setCopyright}
            isMediumSize
          />

          <FormControl fullWidth size="small">
            <InputLabel id="country-label" sx={{ fontSize: "0.9em" }}>
              Country
            </InputLabel>

            <Select
              labelId="country-label"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              label="Country"
              fullWidth
              sx={{ fontSize: "0.9em" }}
              MenuProps={{
                PaperProps: {
                  style: {
                    maxHeight: 250,
                  },
                },
              }}
            >
              {countriesWithCode.map((country) => (
                <MenuItem
                  key={country.id}
                  value={country.id}
                  sx={{ fontSize: "0.9em" }}
                >
                  {country.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {screen === "Edit" && (
            <StyledWrapper>
              <StyledText>Active : </StyledText>
              <YesOrNo
                mapValue={["Yes", "No"]}
                placeholder="Is Active"
                // width={"100%"}
                value={active}
                setValue={setActive}
              />
            </StyledWrapper>
          )}

          <Box
            sx={{
              display: "flex",
              justifyContent: "end",
              gap: 1,

              width: "100%",
            }}
          >
            <Button
              onClick={() => {
                setPublicationGroupId("");
                setPublicationGroupName("");
                setQc3("");
                setCopyright("");
                setCountry("");
                setActive("");
                handleClose();
              }}
              variant="outlined"
              size="small"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant={updateLoading ? "outlined" : "contained"}
              size="small"
              sx={{ display: "flex", alignItems: "center", gap: 1 }}
            >
              {updateLoading && <CircularProgress size={"1em"} />}
              {fromWhere === "Edit" ? "Update" : "Add"}
            </Button>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
};

PublicationGroupAddEditModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  row: PropTypes.object,
  fromWhere: PropTypes.string.isRequired,
  setFetchAfterSave: PropTypes.func,
};

export default PublicationGroupAddEditModal;
