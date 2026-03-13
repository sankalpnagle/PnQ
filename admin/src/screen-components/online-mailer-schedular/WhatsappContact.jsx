import { Box, Button, Divider, Typography } from "@mui/material";
import { useState } from "react";
import WhatsappGrid from "./whatsapp-contact/WhatsAppGrid";
import { Add, Refresh } from "@mui/icons-material";
import { getWhatsAppSchedule } from "../../api/whatsappSchedule/whatsappSchedule";
import AddEditModal from "./whatsapp-contact/AddEditModal";
import { useApiQuery } from "../../hooks/useApiQuery";

const WhatsappContact = () => {
  const [open, setOpen] = useState(false);

  const {
    data: whatsAppData = [],
    isLoading,
    isError,
    refetch,
  } = useApiQuery({
    key: "whatsappScheduler",
    apiFn: getWhatsAppSchedule,
  });

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mt: 1,
        }}
      >
        <Typography component="h1">Online Mail Schedule Details</Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            variant="outlined"
            size="small"
            onClick={refetch}
            startIcon={<Refresh />}
          >
            Refresh
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={() => setOpen(true)}
            startIcon={<Add />}
          >
            ADD
          </Button>
        </Box>
      </Box>

      <Divider sx={{ my: 1 }} />

      <WhatsappGrid
        whatsAppData={whatsAppData}
        loading={isLoading}
        refetch={refetch}
      />

      <AddEditModal
        open={open}
        handleClose={() => setOpen(false)}
        fromWhere="Add"
        row={null}
        fetchMainData={refetch}
      />
    </Box>
  );
};

export default WhatsappContact;
