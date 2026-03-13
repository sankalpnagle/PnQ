import { Divider } from "@mui/material";
import SearchFiltersOnline from "./SearchFiltersOnline";
import { useState } from "react";
import OnlinePublicationGrid from "./OnlinePublicationGrid";

const PublicationMasterOnline = () => {
  const [fetchLoading, setFetchLoading] = useState(false);
  const [publicationData, setPublicationData] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [selectionModal, setSelectionModal] = useState([]);

  return (
    <>
      <SearchFiltersOnline
        fetchLoading={fetchLoading}
        setFetchLoading={setFetchLoading}
        selectedItems={selectedItems}
        setSelectedItems={setSelectedItems}
        setPublicationData={setPublicationData}
        setSelectionModal={setSelectionModal}
      />

      <Divider sx={{ my: 1 }} />

      <OnlinePublicationGrid
        fetchLoading={fetchLoading}
        selectionModal={selectionModal}
        setSelectedItems={setSelectedItems}
        setSelectionModal={setSelectionModal}
        publicationData={publicationData}
      />
    </>
  );
};

export default PublicationMasterOnline;
