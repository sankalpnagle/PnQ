import toast from "react-hot-toast";
import axiosInstance from "../../../../../axiosConfig";

export const handleUnGroup = async (
  selectedItems,
  setUnGroupLoading,
  setSelectedItems,
  setSelectionModal,
  fetchTableData
) => {
  if (selectedItems.length !== 1) {
    return toast.error("Please select exactly one item");
  }
  const parent_id = selectedItems[0]?.socialFeedId;
  try {
    setUnGroupLoading(true);
    const params = {
      parentId: parent_id,
    };
    const response = await axiosInstance.delete("/ungroupSocialFeeds", {
      params,
    });
    if (response.data.processStatus.statusCode === 1) {
      toast.success(response.data.processStatus.message);
      setSelectedItems([]);
      setSelectionModal([]);
      fetchTableData();
    }
  } catch (error) {
    toast.error("Something went wrong.");
  } finally {
    setUnGroupLoading(false);
  }
};
