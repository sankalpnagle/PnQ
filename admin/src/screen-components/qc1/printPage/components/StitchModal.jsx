import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Typography,
} from "@mui/material";
import { CloseOutlined } from "@mui/icons-material";
import RemoveIcon from "@mui/icons-material/Remove";
import { useEffect, useState } from "react";
import { format } from "date-fns";

// * third party imports
import PropTypes from "prop-types";

// * constants
import toast from "react-hot-toast";
import ArticleView from "../ArticleView";
import { saveTableSettings } from "../../../../constants/saveTableSetting";
import useUserSettings from "../../../../hooks/useUserSettings";
import axiosInstance from "../../../../../axiosConfig";
import LinearIndeterminate from "../../../../@core/LinearProgressBar";
import BaseDataGrid from "../../../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../../../@core/MUI-Core/BaseToolBar";
import { Merge as MergeIcon } from "@mui/icons-material";
import BaseSlideModal from "../../../../@core/MUI-Core/BaseSlideModal";
// Styles

const StitchModal = ({
  open,
  setOpen,
  articleId,
  articleDate,
  isStitch,
  isUnStitch,
  pageNumber,
  setPageNumber,
  fetchTagDetails,
  isMinimized,
  setIsMinimized,
  parentPageNumber,
}) => {
  // * user settings
  const userColumnSettings = useUserSettings("print", "StitchMain");
  //* fetch stitched articles
  const [articles, setArticles] = useState([]);
  const [stitchedArticles, setStitchedArticles] = useState([]);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectionModal, setSelectionModal] = useState([]);
  const [filteredArticles, setFilteredArticles] = useState([]);
  const [openArticleView, setOpenArticleView] = useState(false);
  const [idForView, setIdForView] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleOpenArticleView = (id) => {
    setIdForView(id);
    setOpenArticleView(true);
  };

  const handleCloseArticleView = () => {
    setIdForView(null);
    setOpenArticleView(false);
  };

  useEffect(() => {
    if (!pageNumber || isUnStitch) {
      setFilteredArticles([...articles]);
    } else {
      const data = articles.filter((i) => i.pageNumber === pageNumber);
      setFilteredArticles(data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageNumber, articles]);

  const fetchStitchedArticles = async () => {
    try {
      setFetchLoading(true);
      const params = {
        articleId,
      };
      const endpoint =
        (isStitch && "articlesToStitch") || (isUnStitch && "stitchedArticles");

      const response = await axiosInstance.get(endpoint, {
        params,
      });
      if (response.data.responseData.statusCode === 1) {
        const localData = response.data.responseData.data.result;

        if (isStitch) {
          setStitchedArticles(localData.unstitchedArticles);
          setArticles(localData.unstitchedArticles || []);
        } else {
          setStitchedArticles(localData || []);
          setArticles(localData || []);
        }
      }
    } catch (error) {
      console.log(error.message);
    } finally {
      setFetchLoading(false);
    }
  };

  useEffect(() => {
    if (open && !isMinimized) {
      fetchStitchedArticles();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isMinimized]);

  const handleClose = (isMinimize) => {
    if (!isMinimize) {
      setArticles([]);
      setOpen(false);
      setIsMinimized(false);
    } else {
      setOpen(false);
      setIsMinimized(false);
    }
  };

  const handleSelectionChange = (newSelection) => {
    setSelectedRows(newSelection);
    setSelectionModal(newSelection);
  };

  const handleSave = async () => {
    try {
      setLoading(true);

      const request_data = {
        parentId: articleId,
        childIds: selectedRows.join(","),
      };
      const data = {
        parentId: articleId,
        pageNumber: parentPageNumber,
        childIds: [],
      };
      if (isStitch) {
        const selectedRowsWithPage = selectedRows.flatMap((o) =>
          filteredArticles
            .filter((f) => f.articleId === o)
            .map((r) => ({
              articleId: r.articleId,
              pageNumber: r.pageNumber,
            }))
        );
        data.childIds = selectedRowsWithPage;
      }
      if (isUnStitch)
        request_data.parentArticleDate = format(articleDate, "yyyy-MM-dd");
      const endpoint =
        (isStitch && "stitchArticle") || (isUnStitch && "/unstitchArticles");
      const method = isStitch ? "post" : "delete";
      const response = await axiosInstance[method](
        endpoint,
        isStitch ? data : { params: request_data }
      );
      if (response.data.processStatus.statusCode === 1) {
        toast.success(
          response.data.processStatus[isStitch ? "logData" : "log"].success[0]
            ?.status
        );
        fetchStitchedArticles();
        setSelectedRows([]);
        setSelectionModal([]);
        fetchTagDetails();
        handleClose();
      }
    } catch (error) {
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const getRowClassName = (params) => {
    return stitchedArticles.includes(params.row.id) ? "highlight-row" : "";
  };

  // * page dropdown
  const pageNumbers = articles?.map((i) => i.pageNumber);
  const uniqueNumbers = [...new Set(pageNumbers)].sort((a, b) => a - b);

  // * rows and columns for grid
  const columns = [
    {
      field: "upload_id",
      headerName: "Article ID",
      width: userColumnSettings?.upload_id || 270,
      renderCell: (params) => (
        <Typography
          component={"button"}
          className="underline text-[0.7em]"
          onClick={() => handleOpenArticleView(params.row.link)}
          fontSize={"1em"}
        >
          {params.value}
        </Typography>
      ),
    },
    {
      field: "article_date",
      headerName: "Article Date",
      width: userColumnSettings?.article_date || 150,
      renderCell: (params) => (
        <>{format(params.value, "yyyy-mm-dd hh:mm:ss")}</>
      ),
    },
    {
      field: "publication_name",
      headerName: "Publication Name",
      width: userColumnSettings?.publication_name || 160,
    },
    {
      field: "headlines",
      headerName: "Headline",
      width: userColumnSettings?.headlines || 300,
    },
    {
      field: "page_number",
      headerName: "Page No",
      width: userColumnSettings?.page_number || 100,
    },
    {
      field: "reporting_subject",
      headerName: "Reporting Subject",
      width: userColumnSettings?.reporting_subject || 200,
    },
  ];
  const rows = filteredArticles.map((item) => ({
    id: item.articleId,
    upload_id: item.uploadId,
    article_date: item.articleDate,
    publication_name: item.publicationName,
    headlines: item.headlines,
    page_number: item.pageNumber,
    reporting_subject: item.reportingSubject,
    link: item.link,
  }));

  // * column resize
  const handleColumnResize = (params) => {
    let field = params.colDef.field;
    let width = params.width;
    saveTableSettings("print", "StitchMain", field, width);
  };

  const PageFilter = () => {
    return (
      <Box sx={{ minWidth: 120 }}>
        <FormControl fullWidth>
          <InputLabel id="demo-simple-select-label" sx={{ mt: -1 }}>
            Page
          </InputLabel>
          <Select
            labelId="demo-simple-select-label"
            id="demo-simple-select"
            value={pageNumber}
            label="Page"
            size="small"
            onChange={(e) => setPageNumber(e.target.value)}
            sx={{ width: 90 }}
            MenuProps={{
              PaperProps: {
                style: {
                  maxHeight: 200,
                  fontSize: "0.8em",
                },
              },
            }}
          >
            <MenuItem onClick={() => setPageNumber(null)}>
              {" "}
              <button>Clear</button>
            </MenuItem>
            {uniqueNumbers.map((i) => (
              <MenuItem value={i} key={i}>
                {i}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>
    );
  };

  const extraActions = [
    {
      label: "Search Page",
      tooltip: "Search Page",
      icon: <PageFilter />,
      onClick: () => { },
      condition: isStitch,
    },
    {
      label: isStitch ? "Stitch" : "unStitch",
      tooltip: isStitch ? "Stitch" : "unStitch",
      icon: <MergeIcon fontSize="small" />,
      onClick: handleSave,
    },
  ];

  return (
    <>
      <BaseSlideModal
        open={open}
        onClose={handleClose}
        size="xl"
        height={"85vh"}
      >
        <Box sx={{ display: isMinimized ? "" : "" }}>
          <Card>
            <CardHeader
              title={
                <Typography component={"span"}>
                  {isStitch ? "Stitch Articles" : "UnStitch Articles"}
                </Typography>
              }
              action={
                <>
                  <IconButton
                    onClick={() => {
                      setIsMinimized(true);
                      setOpen(false);
                    }}
                  >
                    <RemoveIcon />
                  </IconButton>
                  <IconButton onClick={() => handleClose(false)}>
                    <CloseOutlined />
                  </IconButton>
                </>
              }
            />
            <CardContent>
              <Box display="flex" justifyContent={"flex-end"} my={1}>
                <Typography component={"div"}>
                  <Button
                    onClick={handleSave}
                    sx={{ display: "flex", alignItems: "center", gap: 1 }}
                    variant={loading ? "outlined" : "contained"}
                    size="small"
                  >
                    {loading && <CircularProgress size={"1em"} />}
                    {isStitch ? "Stitch" : "unStitch"}
                  </Button>
                </Typography>
              </Box>
              {loading && <LinearIndeterminate />}
              <Box sx={{ height: 400, width: "100%" }}>
                <BaseDataGrid
                  rows={rows}
                  columns={columns}
                  checkboxSelection
                  onColumnResize={handleColumnResize}
                  loading={fetchLoading && <CircularProgress />}
                  rowSelectionModel={selectionModal}
                  onRowSelectionModelChange={(ids) => {
                    handleSelectionChange(ids);
                  }}
                  slots={{ toolbar: BaseToolbar }}
                  slotProps={{
                    toolbar: {
                      extraActions,
                    },
                  }}
                  density="compact"
                  getRowClassName={getRowClassName}
                  initialState={{
                    pagination: { paginationModel: { pageSize: 100, page: 0 } },
                    sorting: {
                      sortModel: [{ field: "page_number", sort: "asc" }],
                    },
                  }}
                />
              </Box>
            </CardContent>
          </Card>
        </Box>
      </BaseSlideModal>
      <ArticleView
        open={openArticleView}
        setOpen={setOpenArticleView}
        handleClose={handleCloseArticleView}
        id={idForView}
      />
    </>
  );
};

StitchModal.propTypes = {
  open: PropTypes.bool.isRequired,
  setOpen: PropTypes.func.isRequired,
  articleId: PropTypes.number,
  isStitch: PropTypes.bool,
  isUnStitch: PropTypes.bool,
  pageNumber: PropTypes.any,
  setPageNumber: PropTypes.func,
  fetchTagDetails: PropTypes.func,
  isMinimized: PropTypes.bool,
  setIsMinimized: PropTypes.func,
  articleDate: PropTypes.string,
  parentPageNumber: PropTypes.any,
};
export default StitchModal;
