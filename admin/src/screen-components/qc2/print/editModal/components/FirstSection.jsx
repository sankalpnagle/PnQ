/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import PropTypes from "prop-types";
import {
  Button,
  CircularProgress,
  Grid,
  TextField,
  Typography,
} from "@mui/material";
import axiosInstance from "../../../../../../axiosConfig";
import YesOrNo from "../../../../../@core/YesOrNo";
import { yesOrNo } from "../../../../../constants/dataArray";
import CustomSingleSelect from "../../../../../@core/CustomSingleSelect2";

const FirstSection = (props) => {
  const { classes, selectedArticle, selectedLayout, isNonTag } = props;

  const articleId = selectedArticle?.articleId;
  const [updateLoading, setUpdateLoading] = useState(false);

  const [articleHeaderData, setArticleHeaderData] = useState(null);
  const [publication, setPublication] = useState({
    publicationId: "",
    publicationName: "",
  });
  const [box, setBox] = useState("");
  const [photo, setPhoto] = useState("");
  const [formFields, setFormFields] = useState({
    headline: "",
    journalist: "",
    summary: "",
    box: "",
    photo: "",
    pageNumber: "",
    pageValue: "",
    space: "",
    qc1By: "",
    qc2By: "",
  });

  const [publications, setPublications] = useState([]);

  useEffect(() => {
    const fetchPublications = async () => {
      try {
        const response = await axiosInstance.get(
          `/common/publicationPrintList`
        );
        setPublications(response.data.responseData.data.result || []);
      } catch (e) {
        console.error(e.message);
      }
    };
    if (!publications.length) {
      fetchPublications();
    }
  }, [publications.length]);

  const YesOrNoModifier = (item) => {
    let result = (item === "Y" && "Yes") || (item == "N" && "No");
    return result;
  };

  const fetchArticleHeader = async () => {
    try {
      const response = await axiosInstance.get(
        `qc2PrintHeader?articleId=${articleId}`
      );

      if (response.data.responseData.statusCode === 1) {
        const fetchedArticle = response.data.responseData.data.result;
        let boxV = YesOrNoModifier(fetchedArticle.box);
        let photoV = YesOrNoModifier(fetchedArticle.photo);
        setArticleHeaderData(fetchedArticle);
        setFormFields({
          headline: fetchedArticle.headline,
          journalist: fetchedArticle.journalist,
          summary: fetchedArticle.summary,
          pageNumber: fetchedArticle.pageNumber,
          pageValue: fetchedArticle.pageValue,
          space: fetchedArticle.space,
          qc1By: fetchedArticle.qc1By.name,
          qc2By: fetchedArticle.qc2By.name,
        });
        setPublication(fetchedArticle.publicationId);
        setBox(boxV);
        setPhoto(photoV);
      }
    } catch (error) {
      toast.error("Error while fetching header.");
    }
  };

  useEffect(() => {
    fetchArticleHeader();
  }, [articleId]);

  const updateData = async (e) => {
    e.preventDefault();
    try {
      setUpdateLoading(true);

      const data = {
        articleId: articleId,
      };
      const fullPublication = publications.find(
        (i) => i.publicationId === publication
      );
      const updates = {
        headline:
          formFields.headline !== articleHeaderData?.headline
            ? formFields.headline
            : null,
        journalist:
          formFields.journalist !== articleHeaderData?.author
            ? formFields.journalist
            : null,
        box:
          (box === "Yes" ? "Y" : "N") !== articleHeaderData?.box ? box : null,
        photo:
          (photo === "Yes" ? "Y" : "N") !== articleHeaderData?.photo
            ? photo
            : null,
        pageNumber:
          formFields.pageNumber !== articleHeaderData?.pageNumber
            ? Number(formFields.pageNumber)
            : null,
        pageValue:
          formFields.pageValue !== articleHeaderData?.pageValue
            ? Number(formFields.pageValue)
            : null,
        publicationName:
          publication !== articleHeaderData?.publicationId
            ? fullPublication.publicationName
            : null,
        publicationId:
          publication !== articleHeaderData?.publicationId
            ? fullPublication.publicationId
            : null,
        space:
          formFields.space !== articleHeaderData?.space
            ? Number(formFields.space)
            : null,
        headSummary:
          formFields.summary !== articleHeaderData?.headSummary
            ? formFields.summary
            : null,
        qc1By:
          formFields.qc1By !== articleHeaderData?.qc1By.name
            ? formFields.qc1By
            : null,
        qc2By:
          formFields.qc2By !== articleHeaderData?.qc2By.name
            ? formFields.qc2By
            : null,
      };

      Object.keys(updates).forEach((key) => {
        if (updates[key] !== null) {
          data[key] = updates[key];
        }
      });

      if (Object.keys(data).length === 1) {
        toast.error("No data to save.");
        setUpdateLoading(false);
        return;
      }

      const requestData = {
        data: [data],
        qcType: "qc2",
      };

      const response = await axiosInstance.post(
        `/updateArticleHeader`,
        requestData
      );

      if (response.data.processStatus.statusCode === 1) {
        fetchArticleHeader();
        toast.success(response.data.processStatus.log.success[0]?.updateStatus);
      }
    } catch (error) {
      toast.error("Error while updating.");
    } finally {
      setUpdateLoading(false);
    }
  };

  const textFields = [
    { label: "Headline", name: "headline", value: formFields.headline },
    { label: "Summary", name: "summary", value: formFields.summary },
    { label: "Journalist", name: "journalist", value: formFields.journalist },
    { label: "Page Number", name: "pageNumber", value: formFields.pageNumber },
    { label: "Page Value", name: "pageValue", value: formFields.pageValue },
    { label: "Space", name: "space", value: formFields.space },
    { label: "Qc1 By", name: "qc1By", value: formFields.qc1By },
    { label: "Qc2 By", name: "qc2By", value: formFields.qc2By },
  ];

  return (
    <form onSubmit={updateData}>
      <Grid container spacing={1}>
        {textFields.map((field, index) => (
          <Grid
            item
            xs={12}
            sm={
              field.label !== "Headline" && field.label !== "Summary"
                ? 2
                : undefined
            }
            key={index}
          >
            <TextField
              fullWidth
              size="small"
              type={
                field.name === "Space" ||
                field.name === "Page Number" ||
                field.name === "Page Value"
                  ? "number"
                  : "text"
              }
              label={field.label}
              name={field.name}
              value={field.value}
              onChange={(e) =>
                setFormFields({ ...formFields, [field.name]: e.target.value })
              }
              InputProps={{
                style: { fontSize: "0.9em" },
                readOnly: field.name === "qc1By" || field.name === "qc2By",
              }}
              InputLabelProps={{ style: { fontSize: "0.9em" } }}
            />
          </Grid>
        ))}
        <Grid item sm={2}>
          <YesOrNo
            classes={classes}
            placeholder="Box"
            mapValue={yesOrNo}
            value={box}
            setValue={setBox}
          />
        </Grid>
        <Grid item sm={2}>
          <YesOrNo
            classes={classes}
            placeholder="Photo"
            mapValue={yesOrNo}
            value={photo}
            setValue={setPhoto}
          />
        </Grid>
        <Grid item sm={2}>
          <Typography component={"div"} width={230}>
            <CustomSingleSelect
              dropdownWidth={230}
              dropdownToggleWidth={235}
              keyId="publicationId"
              keyName="publicationName"
              options={publications || []}
              title="Publication"
              height={35}
              selectedItem={publication}
              setSelectedItem={setPublication}
            />
          </Typography>
        </Grid>
        <Grid item sm={2}>
          <Button
            size="small"
            type="submit"
            fullWidth
            variant={updateLoading ? "outlined" : "contained"}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              ml:
                (selectedLayout?.id !== "full" && !isNonTag && 8.5) ||
                (isNonTag && selectedLayout?.id !== "full" && 14) ||
                0,
            }}
          >
            {updateLoading && <CircularProgress size={"1em"} />}
            Update
          </Button>
        </Grid>
      </Grid>
    </form>
  );
};

FirstSection.propTypes = {
  classes: PropTypes.object.isRequired,
  selectedArticle: PropTypes.object,
  selectedLayout: PropTypes.object,
  isNonTag: PropTypes.bool,
};

export default FirstSection;
