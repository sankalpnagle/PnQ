import {
  Box,
  TextField,
  IconButton,
  InputAdornment,
  useTheme,
} from "@mui/material";
import { Search } from "@mui/icons-material";
import { useState } from "react";
import PropTypes from "prop-types";
import { BACKGROUND_COLORS } from "../../constants/colors";

const ArticleSearchBar = ({ onSearch }) => {
  const theme = useTheme();
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearch = () => {
    onSearch(searchTerm.trim());
  };

  return (
    <Box
      p={0}
      border={`1px solid ${theme.palette.primary.main}`}
      borderRadius={2}
      boxShadow={`0 2px 6px ${theme.palette.primary.light}`}
      sx={{
        backgroundColor: theme.palette.background.paper,
        width: "100%",
      }}
    >
      <TextField
        fullWidth
        variant="outlined"
        size="small"
        placeholder="Search by headline..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={handleSearch}
                sx={{
                  backgroundColor: theme.palette.primary.main,
                  color: BACKGROUND_COLORS.white,
                  "&:hover": {
                    backgroundColor: theme.palette.primary.dark,
                  },
                }}
              >
                <Search />
              </IconButton>
            </InputAdornment>
          ),
        }}
      />
    </Box>
  );
};

ArticleSearchBar.propTypes = {
  onSearch: PropTypes.func.isRequired,
};
export default ArticleSearchBar;
