import PropTypes from "prop-types";
import { useState, useMemo } from "react";
import { Box } from "@mui/material";
import { format } from "date-fns";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import toast from "react-hot-toast";
import DeleteConfirmationDialog from "../../@core/DeleteConfirmationDialog";
import BaseDataGrid from "../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../@core/MUI-Core/BaseToolBar";
import ShinyThumbnail from "../qc1/printPage/components/ThumbnailShine";
import { useApiMutation } from "../../hooks/useApiMutation";
import { deletePrintArticles as deletePrintArticlesApi } from "../../api/qc1/print/print";

const columns = [
  {
    field: "thumbnail",
    headerName: "Thumbnail",
    width: 120,
    renderCell: (params) => <ShinyThumbnail src={params.row.thumbnail} />,
  },
  {
    field: "article_id",
    headerName: "Upload ID",
    width: 250,
  },
  {
    field: "article_date",
    headerName: "Article Date",
    width: 150,
  },
  {
    field: "uploadTime",
    headerName: "Upload Date",
    width: 150,
  },
  {
    field: "publication_name",
    headerName: "Publication",
    width: 200,
  },
  {
    field: "page_number",
    headerName: "Page Number",
    width: 150,
  },
];

const DeleteGrid = ({ data = [], setData, loading }) => {
  const [selectionModal, setSelectionModal] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { mutate: deletePrintArticles, isPending: deleteLoading } =
    useApiMutation(deletePrintArticlesApi, {
      onSuccess: (response, variables) => {
        toast.success(response?.message || "Articles deleted successfully");
        const articleIds = variables;
        const filteredData = data.filter(
          (item) => !articleIds.includes(item?.articleId)
        );
        setData(filteredData);
        setSelectedRows([]);
        setSelectionModal([]);
        setDeleteOpen(false);
      },
    });
  const rows = useMemo(
    () =>
      data?.map((item, index) => ({
        id: index,
        articleId: item?.articleId,
        thumbnail: item?.imageUrl,
        article_id: item?.uploadInfo?.uploadId,
        article_date:
          item?.articleInfo?.articleDate &&
          format(item?.articleInfo?.articleDate, "yyyy-MM-dd hh:mm"),
        uploadTime:
          item?.uploadInfo?.uploadDate &&
          format(item?.uploadInfo?.uploadDate, "yyyy-MM-dd hh:mm"),
        publication_name: item?.publicationInfo?.name,
        page_number: item?.articleData?.pageNumber,
      })) || [],
    [data]
  );

  const handleSelectionChange = (newSelectionModel) => {
    setSelectionModal(newSelectionModel);
    const selectedData = rows.filter((row) =>
      newSelectionModel.includes(row.id)
    );
    setSelectedRows(selectedData);
  };

  const onDelete = () => {
    const articleIds = selectedRows.map((row) => row.articleId);
    deletePrintArticles(articleIds);
  };

  const handleDeleteOpen = () => {
    if (!selectedRows.length) {
      toast.error("No rows to delete.");
      return;
    }
    setDeleteOpen((prev) => !prev);
  };

  const extraActions = [
    {
      label: "Delete",
      tooltip: "Delete selected Articles",
      icon: <DeleteOutlineIcon fontSize="small" />,
      onClick: handleDeleteOpen,
    },
  ];

  return (
    <Box>
      <Box sx={{ height: "80vh", width: "100%" }}>
        <BaseDataGrid
          rows={rows}
          columns={columns}
          density="compact"
          checkboxSelection
          loading={loading}
          slots={{
            toolbar: BaseToolbar,
          }}
          slotProps={{
            toolbar: {
              extraActions,
            },
          }}
          rowSelectionModel={selectionModal}
          onRowSelectionModelChange={handleSelectionChange}
          getRowHeight={() => "auto"}
        />
      </Box>
      <DeleteConfirmationDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onDelete={onDelete}
        loading={deleteLoading}
      />
    </Box>
  );
};

DeleteGrid.propTypes = {
  data: PropTypes.array.isRequired,
  setData: PropTypes.func.isRequired,
  loading: PropTypes.bool.isRequired,
};

export default DeleteGrid;
