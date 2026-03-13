import {
  Box,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Tooltip,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditNoteIcon from "@mui/icons-material/EditNote";
import { styled } from "@mui/system";
import PropTypes from "prop-types";

const StyledListItem = styled(ListItem)(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: "5px",
  margin: "8px 0",
  fontSize: "0.9em",
  padding: "10px 15px",
  transition: "background-color 0.3s ease",
  "&:hover": {
    // backgroundColor: "#f0f0f0",
    cursor: "pointer",
  },
}));

const QueryCard = ({ query, setQuery }) => {
  const queries = [];

  const handleClick = (query) => {
    setQuery(query);
  };

  return (
    <Box sx={{ width: "100%", p: 2, borderRadius: 2 }}>
      <List>
        {queries.map((query, index) => (
          <StyledListItem key={index}>
            <IconButton size="small">
              <DeleteIcon />
            </IconButton>
            <IconButton
              size="small"
              color="primary"
              onClick={() => handleClick(query)}
            >
              <EditNoteIcon />
            </IconButton>
            <Tooltip key={index} title={query}>
              <ListItemText
                primary={query}
                sx={{
                  display: " -webkit-box",
                  overflow: "hidden",
                  WebkitBoxOrient: "vertical",
                  WebkitLineClamp: 2,
                  textOverflow: "ellipsis",
                }}
              />
            </Tooltip>
          </StyledListItem>
        ))}
      </List>
    </Box>
  );
};

QueryCard.propTypes = {
  query: PropTypes.object.isRequired,
  setQuery: PropTypes.func.isRequired,
};
export default QueryCard;
