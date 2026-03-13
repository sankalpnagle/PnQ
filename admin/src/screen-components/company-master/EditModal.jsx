import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Modal,
  Box,
  Button,
  Typography,
  FormControl,
  Divider,
  CircularProgress,
  Select,
  MenuItem,
  TextField,
  InputLabel,
} from "@mui/material";
import CustomTextField from "../../@core/CutsomTextField";
import { makeStyles } from "@mui/styles";
import YesOrNo from "../../@core/YesOrNo";
import { snack } from "../../@core/providers/SnackProvider";
import {
  companyDetail,
  updateCompanyMaster,
  getCompanyMasterDDL,
} from "../../api/masters/companyMaster";
import { useApiQuery } from "../../hooks/useApiQuery";
import { useApiMutation } from "../../hooks/useApiMutation";
import useStore from "../../store/store";

const useStyle = makeStyles(() => ({
  dropDowns: {
    height: 25,
    fontSize: "0.8em",
  },
}));

const CompanyFormModal = ({
  open,
  handleClose,
  rowId,
  isEdit,
  fetchMainData = () => { },
}) => {
  const classes = useStyle();
  const [companyId, setCompanyId] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [parentCompany, setParentCompany] = useState("");
  const [industry, setIndustry] = useState("");
  const [shortCompany, setShortCompany] = useState("");
  const [subcategory, setSubcategory] = useState("");
  const [qc3, setQc3] = useState("");
  const [country, setCountry] = useState("");
  const [active, setActive] = useState("");

  // * boolean fields
  const [keywordDetails, setKeywordDetails] = useState({
    ceo: "",
    product: "",
    keyPeople: "",
    companyKeyword: "",
    industryKeyword: "",
  });
  const keywordFields = [
    { key: "ceo", label: "CEO" },
    { key: "product", label: "Products" },
    { key: "keyPeople", label: "Key People" },
    { key: "companyKeyword", label: "Company Keywords" },
    { key: "industryKeyword", label: "Industry Keywords" },
  ];

  // * state to compare the previous and current data
  const [initialState, setInitialState] = useState({});

  const { fetchAllCompanyData } = useStore();

  // TanStack Query for dropdown data
  const { data: industryData = [] } = useApiQuery({
    key: ["companyMasterDDL", "industry"],
    apiFn: getCompanyMasterDDL,
    params: "industry",
  });

  const { data: countryData = [] } = useApiQuery({
    key: ["companyMasterDDL", "country"],
    apiFn: getCompanyMasterDDL,
    params: "country",
  });

  // TanStack Query mutation for updating company
  const { mutate: updateCompany, isLoading: loading } = useApiMutation({
    mutationFn: updateCompanyMaster,
    onSuccess: (response) => {
      snack.success(response);
      if (isEdit) {
        fetchInitialData();
      } else {
        fetchMainData();
        fetchAllCompanyData(true);
      }
      handleClose();
    },
    onError: () => {
      snack.error("Something went wrong");
    },
  });

  // * fetch initial data

  const fetchInitialData = async () => {
    try {
      const response = await companyDetail(rowId?.companyId);
      if (response.statusCode === 1) {
        const data = response.data;
        setInitialState(data);
        let initialState = data;
        setCompanyId(initialState?.companyInfo?.companyId || "");
        setCompanyName(initialState?.companyInfo?.companyName || "");
        setParentCompany(initialState?.companyInfo?.parentCompany || "");
        setIndustry(initialState?.companyInfo?.industry || "");
        setShortCompany(initialState?.companyInfo?.shortCompany || "");
        setSubcategory(initialState?.companyInfo?.hasSubcategory || "");
        setQc3(initialState?.companyInfo?.qc3 || "");
        setCountry(initialState?.companyInfo?.countryID || "");
        setActive(initialState?.companyInfo?.isActive || "");
        setKeywordDetails({
          ceo: initialState?.keywordInfo?.ceo || "",
          product: initialState?.keywordInfo?.product || "",
          keyPeople: initialState?.keywordInfo?.keyPeople || "",
          companyKeyword: initialState?.keywordInfo?.companyKeyword || "",
          industryKeyword: initialState?.keywordInfo?.industryKeyword || "",
        });
      } else {
        snack.error(response.message);
      }
    } catch (error) {
      snack.error("Something went wrong");
    }
  };
  useEffect(() => {
    if (open && isEdit) {
      fetchInitialData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rowId, open, isEdit]);

  const industryDataArray =
    industryData?.map((i) => i.distinctIndustries)?.flat() || [];
  const countryDataArray = countryData || [];

  const handleSubmit = async (event) => {
    event.preventDefault();

    const requiredFields = [
      { value: companyName, name: "Company Name" },
      { value: parentCompany, name: "Parent Company" },
      { value: industry, name: "Industry" },
      { value: shortCompany, name: "Short Company" },
      { value: subcategory, name: "Subcategory" },
      { value: qc3, name: "QC3" },
      { value: country, name: "Country" },
    ];

    if (!isEdit) {
      const missingField = requiredFields.find((field) => !field.value);
      if (missingField) {
        snack.error(`${missingField.name} is required.`);
        return;
      }
    }

    const updateType = isEdit ? "U" : "I";

    const requestData = {
      companyName,
      parentCompany,
      industry,
      shortCompany,
      hasSubcategory: subcategory,
      qc3,
      countryID: String(country),
      isActive: "Y",
    };

    const generateChangedFields = (fields, initial) => {
      return Object.entries(fields).reduce((acc, [key, value]) => {
        if (value !== "" && value !== String(initial?.[key] ?? "")) {
          acc[key] = value;
        }
        return acc;
      }, {});
    };

    const requestData2 = generateChangedFields(
      {
        companyName,
        parentCompany,
        industry,
        shortCompany,
        hasSubcategory: subcategory,
        qc3,
        countryID: String(country),
        isActive: active,
      },
      initialState?.companyInfo
    );

    const keywordInfo = generateChangedFields(
      keywordDetails,
      initialState?.keywordInfo
    );

    if (isEdit) requestData2.companyId = companyId;

    const data = {
      companyInfo: isEdit ? requestData2 : requestData,
      keywordInfo,
      updateType,
    };

    updateCompany(data);
  };

  const handleCloseAll = () => {
    setCompanyId("");
    setCompanyName("");
    setParentCompany("");
    setIndustry("");
    setShortCompany("");
    setSubcategory("");
    setQc3("");
    setCountry("");
    setActive("");
    setKeywordDetails({
      ceo: "",
      product: "",
      keyPeople: "",
      companyKeyword: "",
      industryKeyword: "",
    });
    setInitialState(null);
    handleClose();
  };

  return (
    <Modal open={open} onClose={handleCloseAll}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 500,
          bgcolor: "background.paper",
          border: (theme) => `1px solid ${theme.palette.divider}`,
          boxShadow: 24,
          p: 1.5,
          height: 530,
          overflow: "scroll",
        }}
      >
        <Typography variant="h6" fontSize={"1em"} mb={1} px={1}>
          Add/Edit Company Master
        </Typography>
        <form onSubmit={handleSubmit}>
          <Box
            sx={{
              border: (theme) => `1px solid ${theme.palette.divider}`,
              padding: 1,
              borderRadius: "3px",
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            {isEdit && (
              <CustomTextField
                value={companyId}
                setValue={setCompanyId}
                placeholder={"Company ID"}
                type={"text"}
                isDisabled
                isMediumSize
              />
            )}
            <CustomTextField
              value={companyName}
              setValue={setCompanyName}
              placeholder={"Company Name"}
              type={"text"}
              isMediumSize
              isRequired
            />
            <CustomTextField
              value={parentCompany}
              setValue={setParentCompany}
              placeholder={"Parent Company"}
              type={"text"}
              isMediumSize
              isRequired
            />
            <CustomTextField
              value={shortCompany}
              setValue={setShortCompany}
              placeholder={"Search Text"}
              type={"text"}
              isMediumSize
              isRequired
            />

            <FormControl variant="outlined" fullWidth size="small" required>
              <InputLabel id="industry">Industry</InputLabel>
              <Select
                required
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                displayEmpty
                size="small"
                sx={{
                  fontSize: "0.8em",
                }}
                MenuProps={{
                  PaperProps: {
                    style: {
                      maxHeight: 250,
                    },
                  },
                }}
                labelId="industry"
                label="Industry"
                inputProps={{ "aria-label": "Without label" }}
              >
                {industryDataArray.map((item) => (
                  <MenuItem key={item} value={item} sx={{ fontSize: "0.8em" }}>
                    {item}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <YesOrNo
              classes={classes}
              value={subcategory}
              setValue={setSubcategory}
              placeholder="Sub Category"
              mapValue={[
                { id: "Y", name: "YES" },
                { id: "N", name: "NO" },
              ]}
              isYN
              keyId={"id"}
              keyName={"name"}
              required
            />

            <YesOrNo
              classes={classes}
              value={qc3}
              setValue={setQc3}
              placeholder="QC3"
              mapValue={[
                { id: "Y", name: "YES" },
                { id: "N", name: "NO" },
              ]}
              isYN
              keyId={"id"}
              keyName={"name"}
              required
            />

            <FormControl variant="outlined" fullWidth size="small" required>
              <InputLabel id="Country">Country </InputLabel>
              <Select
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                displayEmpty
                sx={{
                  fontSize: "0.8em",
                }}
                labelId="Country"
                label="Country"
                inputProps={{ "aria-label": "Without label" }}
              >
                {countryDataArray.map((item) => (
                  <MenuItem
                    key={item.id}
                    value={item.id}
                    sx={{ fontSize: "0.8em" }}
                  >
                    {item.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {isEdit && (
              <YesOrNo
                classes={classes}
                value={active}
                setValue={setActive}
                placeholder="IsActive"
                mapValue={[
                  { id: "Y", name: "YES" },
                  { id: "N", name: "NO" },
                ]}
                isYN
                keyId={"id"}
                keyName={"name"}
              />
            )}
            {keywordFields.map(({ key, label }) => (
              <TextField
                key={key}
                multiline
                fullWidth
                label={label}
                value={keywordDetails[key]}
                onChange={(e) =>
                  setKeywordDetails((prev) => ({
                    ...prev,
                    [key]: e.target.value,
                  }))
                }
                InputProps={{ style: { fontSize: "0.9em" } }}
                InputLabelProps={{ style: { fontSize: "0.9em" } }}
              />
            ))}
          </Box>
          <Divider sx={{ mt: 1 }} />
          <Box
            sx={{
              display: "flex",
              justifyContent: "end",
              mt: 1,
              gap: 1,
              position: "static",
              bottom: 0,
            }}
          >
            <Button
              variant="outlined"
              onClick={handleCloseAll}
              sx={{ ml: 2 }}
              size={"small"}
            >
              Cancel
            </Button>
            <Button
              variant={!loading && "contained"}
              type="submit"
              size="small"
            >
              {loading && <CircularProgress size={"1em"} />}{" "}
              {isEdit ? "Update" : "Insert"}
            </Button>
          </Box>
        </form>
      </Box>
    </Modal>
  );
};

CompanyFormModal.propTypes = {
  open: PropTypes.bool.isRequired,
  handleClose: PropTypes.func.isRequired,
  rowId: PropTypes.any,
  isEdit: PropTypes.bool,
  fetchMainData: PropTypes.func,
};

export default CompanyFormModal;
