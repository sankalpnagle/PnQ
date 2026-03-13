import PropTypes from "prop-types";
import { GridActionsCellItem } from "@mui/x-data-grid";
import DeleteIcon from "@mui/icons-material/Delete";
import EditNoteIcon from "@mui/icons-material/EditNote";
import { Fragment, useState } from "react";
import AddEditModal from "./AddEditModal";
import DeleteConfirmationDialog from "../../../@core/DeleteConfirmationDialog";
import BaseDataGrid from "../../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../../@core/MUI-Core/BaseToolBar";
import { useApiMutation } from "../../../hooks/useApiMutation";
import { snack } from "../../../@core/providers/SnackProvider";
import { deleteWhatsAppSchedule } from "../../../api/whatsappSchedule/whatsappSchedule";

export default function WhatsappGrid({ whatsAppData = [], loading, refetch }) {
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const deleteMutation = useApiMutation(deleteWhatsAppSchedule, {
    onSuccess: () => {
      setDeleteOpen(false);
      setSelectedRow(null);
      snack.success("Contact deleted.");
      refetch();
    },
  });

  const handleDeleteOpen = (row) => {
    setDeleteOpen((prev) => !prev);
    setSelectedRow(row);
  };
  const handleDeleteClose = () => {
    setSelectedRow(null);
    setDeleteOpen(false);
  };
  const columns = [
    {
      field: "actions",
      headerName: "Actions",
      type: "actions",
      width: 100,
      getActions: (params) => [
        <GridActionsCellItem
          key={`edit-${params.id}`}
          icon={<EditNoteIcon color="primary" />}
          label="Edit"
          onClick={() => handleEdit(params.row)}
        />,
        <GridActionsCellItem
          key={`delete-${params.id}`}
          icon={<DeleteIcon />}
          label="Delete"
          onClick={() => handleDeleteOpen(params.row)}
        />,
      ],
    },
    {
      field: "isActive",
      headerName: "Active",
      width: 120,
      renderCell: (params) => (
        <span
          style={{
            color: params.value === true ? "green" : "orange",
            fontWeight: "bold",
          }}
        >
          {params.value === true ? "Yes" : "No"}
        </span>
      ),
    },
    {
      field: "clientName",
      headerName: "Client",
      width: 200,
    },
    {
      field: "contacts",
      headerName: "Contacts",
      width: 280,
      renderCell: (params) => {
        const whatsappConfig = params.row?.whatsappConfig || [];

        const activeContacts = whatsappConfig
          .flatMap((config) =>
            (config.contacts || []).filter((contact) => contact.isActive === true)
          )
          .map((contact) => contact.contactNumber)
          .join(", ");

        return (
          <div>
            {activeContacts.length > 0 ? activeContacts : "No active contacts"}
          </div>
        );
      },
    },
    {
      field: "isPrint",
      headerName: "Print",
      width: 90,
      renderCell: (params) => (
        <span style={{ color: params.value ? "green" : "gray" }}>
          {params.value ? "Yes" : "No"}
        </span>
      ),
    },
    {
      field: "isOnline",
      headerName: "Online",
      width: 90,
      renderCell: (params) => (
        <span style={{ color: params.value ? "green" : "gray" }}>
          {params.value ? "Yes" : "No"}
        </span>
      ),
    },
  ];

  const rows = whatsAppData.map((item, index) => ({
    id: index,
    ...item,
  }));

  const handleEdit = (id) => {
    setSelectedRow(id);
    setOpenEdit((prev) => !prev);
  };
  const handleEditClose = () => {
    setOpenEdit(false);
    setSelectedRow(null);
  };

  const handleDelete = () => {
    if (!selectedRow) return;
    deleteMutation.mutate(selectedRow.clientId);
  };

  return (
    <Fragment>
      <div style={{ height: "70vh", width: "100%" }}>
        <BaseDataGrid
          rows={rows}
          columns={columns}
          density="compact"
          loading={loading}
          slots={{ toolbar: BaseToolbar }}
        />
      </div>
      <AddEditModal
        open={openEdit}
        handleClose={handleEditClose}
        row={selectedRow}
        fromWhere={"Edit"}
        fetchMainData={refetch}
      />
      <DeleteConfirmationDialog
        open={deleteOpen}
        onClose={handleDeleteClose}
        onDelete={handleDelete}
      />
    </Fragment>
  );
}

WhatsappGrid.propTypes = {
  whatsAppData: PropTypes.array,
  loading: PropTypes.bool,
  refetch: PropTypes.func,
};
