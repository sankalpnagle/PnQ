import { IconButton, Typography } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import BaseTable from "../../../../@core/MUI-Core/BaseTable";

const AddedOnlineArticlesTable = ({ articles = [], setArticles }) => {
  // remove row by index
  const handleDelete = (id) => {
    setArticles((prev) => prev.filter((item) => item.id !== id));
  };

  const columns = [
    {
      id: "actions",
      label: "",
      render: (_, row) => (
        <IconButton
          size="small"
          color="error"
          onClick={() => handleDelete(row.id)}
        >
          <DeleteIcon fontSize="small" />
        </IconButton>
      ),
    },
    { id: "headline", label: "Headline" },
    { id: "company", label: "Company" },
    { id: "summary", label: "Summary" },
    { id: "publication", label: "Publication" },
  ];

  return (
    <>
      {articles.length === 0 ? (
        <Typography color="text.secondary" variant="body2" sx={{ mt: 2 }}>
          No articles added yet
        </Typography>
      ) : (
        <BaseTable columns={columns} rows={articles} />
      )}
    </>
  );
};

export default AddedOnlineArticlesTable;
