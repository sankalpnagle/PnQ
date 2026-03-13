import { useEffect, useState } from "react";
import BulkTable from "./bulk-upload/BulkTable";
import UploadSection from "./bulk-upload/UploadSection";
import UploadControl from "./bulk-upload/UploadControl";
import toast from "react-hot-toast";
import ManualAddPopup from "./bulk-upload/ManualAddPopup";
import axiosInstance from "../../../axiosConfig";
import { Box } from "@mui/material";

function BulkUpload() {
  const [data, setData] = useState([]);
  const [dataForGrid, setDataForGrid] = useState([]);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectionModal, setSelectionModal] = useState([]);
  const [buttonPermission, setButtonPermission] = useState({
    bypassScrap: false,
  });

  useEffect(() => {
    const fetchButtonPermission = async () => {
      try {
        const response = await axiosInstance.get(
          `/buttonsPermissions?screenId=Manual-upload`
        );

        if (response.data.apiStatus.statusCode === 1) {
          const permission = response.data.responseData?.data?.manual_upload;
          if (permission === "Yes") {
            setButtonPermission({ bypassScrap: true });
          }
        }
      } catch (error) {
        console.log(error.message);
      }
    };

    fetchButtonPermission();
  }, []);

  const handleParse = () => {
    if (data) {
      const parsedData = data.map((item) => ({
        ...item,
        status: "Pending Check",
      }));

      setDataForGrid(parsedData);
    } else {
      toast.error("No data found.");
      setDataForGrid([]);
    }
  };

  const handleAdd = () => {
    setIsPopupOpen(true);
  };

  const handlePopupClose = () => {
    setIsPopupOpen(false);
  };

  return (
    <>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 5,
          border: 1,
          borderRadius: 2,
          boxShadow: 2,
        }}
      >
        {/* upload section */}

        <UploadSection setData={setData} setDataForGrid={setDataForGrid} />

        <UploadControl
          onParse={handleParse}
          onAdd={handleAdd}
          selectedRows={selectedRows}
          setSelectedRows={setSelectedRows}
          setSelectionModal={setSelectionModal}
          gridData={dataForGrid}
          setGridData={setDataForGrid}
          buttonPermission={buttonPermission}
        />
      </Box>

      {/* data table */}
      <BulkTable
        data={dataForGrid}
        setSelectedRows={setSelectedRows}
        selectionModal={selectionModal}
        setSelectionModal={setSelectionModal}
      />
      <ManualAddPopup
        open={isPopupOpen}
        onClose={handlePopupClose}
        setData={setDataForGrid}
      />
    </>
  );
}

export default BulkUpload;
