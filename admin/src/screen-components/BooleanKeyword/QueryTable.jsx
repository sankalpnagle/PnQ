import PropTypes from "prop-types";
import { List, ListItem, IconButton, Box, Tooltip } from "@mui/material";
import { styled } from "@mui/system";
import DeleteIcon from "@mui/icons-material/Delete";
import EditNoteIcon from "@mui/icons-material/EditNote";
import TranslateIcon from "@mui/icons-material/Translate";
import axiosInstance from "../../../axiosConfig";
import { Fragment, useEffect, useState } from "react";
import toast from "react-hot-toast";
import DeleteConfirmationDialog from "../../@core/DeleteConfirmationDialog";
import LanguageQueryModal from "./languageQueryModal";
import { snack } from "../../@core/providers/SnackProvider";
import { transformToElasticFormat } from "./utils";
import { uploadBoolean } from "../../api/keywordBoolean/elasticBoolean";
import { BACKGROUND_COLORS, TEXT_COLORS, BORDER_COLORS, ROW_HIGHLIGHT_COLORS } from "../../constants/colors";

// Styled Components
const StyledList = styled(List)({
  borderRadius: "8px",
  boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
  backgroundColor: BACKGROUND_COLORS.white,
  width: "100%",
});

const StyledListItem = styled(ListItem)({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: 1,
  border: `1px solid ${BORDER_COLORS.light}`,
  borderRadius: "8px",
  marginBottom: "8px",
  backgroundColor: BACKGROUND_COLORS.white,
  transition: "transform 0.6s, box-shadow 0.2s, background-color 0.2s",

  "&:hover": {
    backgroundColor: BACKGROUND_COLORS.paper,
    boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
    transform: "scale(1.01)",
  },

  "&:active": {
    backgroundColor: BORDER_COLORS.light,
    transform: "scale(1)",
  },

  "&:last-child": {
    borderBottom: "none",
  },
});

const QueryBox = styled(Box)({
  flexGrow: 1,
  overflow: "hidden",
  whiteSpace: "normal", // Allows text to wrap onto multiple lines
  textOverflow: "ellipsis", // Ensures ellipsis appears if text overflows
  display: "-webkit-box", // Enables multi-line ellipsis support
  WebkitBoxOrient: "vertical",
  WebkitLineClamp: 2,
  lineHeight: "1.4",
  fontWeight: 500,
  color: TEXT_COLORS.lightModeMenu,
  marginLeft: 2,
  fontSize: "0.9em",
});

const QueryList = ({
  type,
  setQuery,
  // setIsEdit,
  data = [],
  queryId,
  setQueryId,
  companyId,
  row,
  selectedFullClient,
}) => {
  const [localQueryId, setLocalQueryId] = useState("");
  const [openDeleteQueryOpen, setOpenDeleteQueryOpen] = useState(false);
  const [filteredQueries, setFilteredQueries] = useState(data);

  useEffect(() => {
    setFilteredQueries(data || []);
  }, [data]);

  const handleClick = (localQuery, queryId) => {
    setQuery(localQuery);
    // setIsEdit(true);
    setQueryId(queryId);
    setLocalQueryId(queryId);
  };

  const handleDeleteQueryOpen = (localQuery) => {
    setLocalQueryId(localQuery.queryId);
    setOpenDeleteQueryOpen((prev) => !prev);
  };

  // * delete query
  const handleDeleteQuery = async () => {
    try {
      const queryKey =
        type === "Exclude Query" ? "excludeQuery" : "includeQuery";
      const params = {
        companyId: companyId || selectedFullClient?.companyid,
        queryId: localQueryId,
        queryType: queryKey,
      };
      const response = await axiosInstance.delete("/deleteBooleanQuery", {
        params,
      });
      if (response.data.processStatus.statusCode === 1) {
        toast.success(response.data.processStatus.message);
        try {
          const doc = response.data;
          const elasticData = transformToElasticFormat(doc);
          await uploadBoolean(elasticData);
        } catch (elasticError) {
          snack.error("Saved to MongoDB but failed to sync with Elastic");
        }
        setOpenDeleteQueryOpen(false);
        setLocalQueryId(false);
        setFilteredQueries(
          data.filter((item) => item.queryId !== localQueryId)
        );
      }
    } catch (error) {
      toast.error("Something went wrong.");
    }
  };
  const handleCloseDelete = () => {
    setOpenDeleteQueryOpen(false);
    setLocalQueryId("");
  };

  // * translate
  const [openTranslateModal, setOpenTranslateModal] = useState(false);
  const [selectedQuery, setSelectedQuery] = useState("");

  const handleTranslate = (localQuery) => {
    setSelectedQuery(localQuery);
    setOpenTranslateModal(true);
  };

  const handleCloseTranslateModal = () => {
    setOpenTranslateModal(false);
    setSelectedQuery("");
  };

  return (
    <Fragment>
      <StyledList>
        {filteredQueries.map((row) => (
          <StyledListItem
            key={row.queryId}
            sx={{
              backgroundColor: queryId === row.queryId ? ROW_HIGHLIGHT_COLORS.success : "",
            }}
          >
            {/* Action Buttons */}
            <Tooltip title="Delete">
              <IconButton
                size="small"
                onClick={() => handleDeleteQueryOpen(row)}
              >
                <DeleteIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Edit">
              <IconButton
                color="primary"
                size="small"
                onClick={() => handleClick(row.query, row.queryId)}
              >
                <EditNoteIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Translate">
              <IconButton
                color="primary"
                size="small"
                onClick={() => handleTranslate(row.query)}
              >
                <TranslateIcon />
              </IconButton>
            </Tooltip>

            {/* Query Text */}
            <Tooltip title={row.query}>
              <QueryBox>{row.query}</QueryBox>
            </Tooltip>
          </StyledListItem>
        ))}
      </StyledList>
      <DeleteConfirmationDialog
        onDelete={handleDeleteQuery}
        onClose={handleCloseDelete}
        open={openDeleteQueryOpen}
      />
      <LanguageQueryModal
        handleClose={handleCloseTranslateModal}
        open={openTranslateModal}
        query={selectedQuery}
        row={row}
        type={type}
        selectedFullClient={selectedFullClient}
      />
    </Fragment>
  );
};

QueryList.propTypes = {
  query: PropTypes.string,
  type: PropTypes.string,
  setQuery: PropTypes.func.isRequired,
  setIsEdit: PropTypes.func.isRequired,
  data: PropTypes.arrayOf(
    PropTypes.shape({
      queryId: PropTypes.string.isRequired,
      query: PropTypes.string.isRequired,
    })
  ).isRequired,
  queryId: PropTypes.string,
  setQueryId: PropTypes.func.isRequired,
  companyId: PropTypes.string,
  row: PropTypes.object,
  selectedFullClient: PropTypes.object,
};
export default QueryList;
