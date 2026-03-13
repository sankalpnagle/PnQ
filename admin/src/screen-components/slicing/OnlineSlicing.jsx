import PropTypes from "prop-types";
import { useState } from "react";
import SlicingDataGrid from "./DataGrid";
import ViewModal from "./ViewModal";
import toast from "react-hot-toast";
import { deleteSlice } from "./actions/deleteSlice";
import { getSingleSlice } from "./actions/getSingleSlice";
import DeleteConfirmationDialog from "../../@core/DeleteConfirmationDialog";
import OnlineViewModal from "./online-comp/OnlineViewModal";

const OnlineSlicing = (props) => {
  const {
    companiesArray,
    languageArray,
    subjectArray,
    gridData = [],
    setGridData,
    loading,
    setFetchAfterSave,
  } = props;
  const [open, setOpen] = useState(false);
  const [openView, setOpenView] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [sliceId, setSliceId] = useState(null);
  const [sliceLoading, setSliceLoading] = useState(false);
  const [sliceData, setSliceData] = useState(null);

  const onEdit = async (_, params) => {
    const response = await getSingleSlice(
      params?.row?.slicingId,
      "online",
      setSliceLoading
    );
    setSliceData(response.responseData.data);
    setOpen(true);
  };

  const onView = async (_, params) => {
    const response = await getSingleSlice(
      params?.row?.slicingId,
      "online",
      setSliceLoading
    );

    setSliceData(response.responseData.data);
    setOpenView(true);
  };
  const onDelete = async (_, params) => {
    setOpenDelete(true);
    setSliceId(params.row?.slicingId);
  };
  const handleDeleteClose = () => {
    setOpenDelete(false);
    setSliceId(null);
  };
  const handleDelete = async () => {
    const response = await deleteSlice(sliceId, setOpenDelete);
    if (response?.processStatus.statusCode === 1) {
      const filterData = gridData.filter((i) => i.slicingId !== sliceId);
      setGridData(filterData);
      handleDeleteClose();
      toast.success(response.processStatus.message);
    }
  };
  return (
    <>
      <SlicingDataGrid
        onDelete={onDelete}
        onEdit={onEdit}
        onView={onView}
        gridData={gridData}
      />
      <OnlineViewModal
        companiesArray={companiesArray}
        languageArray={languageArray}
        subjectArray={subjectArray}
        open={open}
        setOpen={setOpen}
        variant="edit"
        sliceData={sliceData}
        setFetchAfterSave={setFetchAfterSave}
      />
      <ViewModal
        data={sliceData}
        title="Configuration View"
        open={openView}
        onClose={() => setOpenView(false)}
      />
      <DeleteConfirmationDialog
        onClose={handleDeleteClose}
        onDelete={handleDelete}
        open={openDelete}
      />
    </>
  );
};

OnlineSlicing.propTypes = {
  companiesArray: PropTypes.arrayOf(PropTypes.string).isRequired,
  languageArray: PropTypes.arrayOf(PropTypes.string).isRequired,
  subjectArray: PropTypes.arrayOf(PropTypes.string).isRequired,
  gridData: PropTypes.arrayOf(
    PropTypes.shape({
      slicingId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      captionName: PropTypes.string,
      sourceCompanyName: PropTypes.string,
      destCompanyName: PropTypes.string,
      isActive: PropTypes.string,
    })
  ),
  setGridData: PropTypes.func.isRequired,
  loading: PropTypes.bool,
  setFetchAfterSave: PropTypes.func.isRequired,
};
export default OnlineSlicing;
