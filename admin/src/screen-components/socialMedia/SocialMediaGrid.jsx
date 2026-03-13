import PropTypes from "prop-types";
import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import EditNoteIcon from "@mui/icons-material/EditNote";
import DeleteIcon from "@mui/icons-material/Delete";
import FacebookIcon from "@mui/icons-material/Facebook";
import InstagramIcon from "@mui/icons-material/Instagram";
import YouTubeIcon from "@mui/icons-material/YouTube";
import XIcon from "@mui/icons-material/X";
import { Fragment, useState } from "react";
import SocialMediaEditModal from "./SocialMediaEditModal";
import DeleteConfirmationDialog from "../../@core/DeleteConfirmationDialog";
import toast from "react-hot-toast";
import axiosInstance from "../../../axiosConfig";
import { SOCIAL_MEDIA_COLORS } from "../../constants/colors";

const SocialMediaGrid = ({ mediaData = [] }) => {
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const handleEditOpen = (row) => {
    setOpenEdit(true);
    setSelectedRow(row);
  };
  const handleEditClose = () => {
    setOpenEdit(false);
    setSelectedRow(null);
  };

  const rows = mediaData.map((item, index) => ({
    id: index,
    ...item,
  }));
  const handleDeleteOpen = (row) => {
    setSelectedRow(row);
    setDeleteOpen(true);
  };
  const handleDeleteClose = () => {
    setSelectedRow(null);
    setDeleteOpen(false);
  };

  const deleteClient = async () => {
    try {
      const response = await axiosInstance.delete(
        `/deleteQueriesForClient?clientId=${selectedRow?.clientId}`
      );
      console.log(response.data);
    } catch (error) {
      toast.error("Error while removing client");
    }
  };

  const columns = [
    {
      field: "edit",
      headerName: "Edit",
      width: 50,
      renderCell: (params) => (
        <IconButton color="primary" onClick={() => handleEditOpen(params.row)}>
          <EditNoteIcon style={{ cursor: "pointer" }} />
        </IconButton>
      ),
    },
    {
      field: "action",
      headerName: "Action",
      width: 50,
      renderCell: (params) => (
        <IconButton onClick={() => handleDeleteOpen(params.row)}>
          <DeleteIcon style={{ cursor: "pointer", color: "GrayText" }} />
        </IconButton>
      ),
    },

    { field: "clientName", headerName: "Client Name", width: 400 },
    {
      field: "query",
      headerName: "Queries",
      width: 300,
      renderCell: (params) => (
        <Box sx={{ display: "flex", gap: 1 }}>
          <Tooltip
            title={
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {params.row.query
                  .filter((i) => i.Type === "facebook")
                  .map((i) => (
                    <Box key={i.companyId}>
                      <Typography sx={{ fontSize: "1em" }}>
                        Company Name: {i.companyName}
                      </Typography>
                      <Typography sx={{ fontSize: "1em" }}>
                        {" "}
                        Query : {i.query}
                      </Typography>
                    </Box>
                  ))}
              </Box>
            }
          >
            <FacebookIcon style={{ color: SOCIAL_MEDIA_COLORS.facebook }} />
          </Tooltip>
          <Tooltip
            title={
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {params.row.query
                  .filter((i) => i.Type === "instagram")
                  .map((i) => (
                    <Box key={i.companyId}>
                      <Typography sx={{ fontSize: "1em" }}>
                        Company Name: {i.companyName}
                      </Typography>
                      <Typography sx={{ fontSize: "1em" }}>
                        {" "}
                        Query : {i.query}
                      </Typography>
                    </Box>
                  ))}
              </Box>
            }
          >
            <InstagramIcon
              style={{
                color: SOCIAL_MEDIA_COLORS.instagram,
              }}
            />
          </Tooltip>
          <Tooltip
            title={
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {params.row.query
                  .filter((i) => i.Type === "xfeed")
                  .map((i) => (
                    <Box key={i.companyId}>
                      <Typography sx={{ fontSize: "1em" }}>
                        Company Name: {i.companyName}
                      </Typography>
                      <Typography sx={{ fontSize: "1em" }}>
                        {" "}
                        Query : {i.query}
                      </Typography>
                    </Box>
                  ))}
              </Box>
            }
          >
            <XIcon
              style={{
                color: SOCIAL_MEDIA_COLORS.twitter,
              }}
            />
          </Tooltip>
          <Tooltip
            title={
              <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                {params.row.query
                  .filter((i) => i.Type === "youtube")
                  .map((i) => (
                    <Box key={i.companyId}>
                      <Typography sx={{ fontSize: "1em" }}>
                        Company Name: {i.companyName}
                      </Typography>
                      <Typography sx={{ fontSize: "1em" }}>
                        {" "}
                        Query : {i.query}
                      </Typography>
                    </Box>
                  ))}
              </Box>
            }
          >
            <YouTubeIcon style={{ color: SOCIAL_MEDIA_COLORS.youtube }} />
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <Fragment>
      <Box sx={{ height: "80vh", width: "100%" }}>
        <DataGrid
          rows={rows}
          columns={columns}
          pageSize={5}
          density="compact"
          disableRowSelectionOnClick
        />
      </Box>
      <SocialMediaEditModal
        open={openEdit}
        handleClose={handleEditClose}
        selectedRow={selectedRow}
        fromWhere="Edit"
      />
      <DeleteConfirmationDialog
        open={deleteOpen}
        onClose={handleDeleteClose}
        onDelete={deleteClient}
      />
    </Fragment>
  );
};

SocialMediaGrid.propTypes = {
  mediaData: PropTypes.arrayOf(PropTypes.object).isRequired,
};
export default SocialMediaGrid;
