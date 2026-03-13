import PropTypes from "prop-types";
import {
  CircularProgress,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import { generateSocialMediaQuery } from "./queryGenerater";
import { getSocialMediaFromTabValue } from "./getSocialMediaFromTabValue";
import axios from "axios";

const getPlaceholder = (tabValue) => {
  switch (tabValue) {
    case 0:
      return "Write a x query...";
    case 1:
      return "Write a youtube query...";
    case 2:
      return "Write a facebook query...";
    case 3:
      return "Write a instagram query...";
    default:
      return "What's new?";
  }
};

const QueryBox = ({ value, setValue, tabValue, fromWhere }) => {
  let loading = true;
  const handleQueryChange = (e) => {
    const currentValue = e.target.value;
    setValue(currentValue);
    const media = getSocialMediaFromTabValue(tabValue);
    const suggestedQuery = generateSocialMediaQuery(media, currentValue);
  };
  // * generate query using gemini
  const getAIQuery = async () => {
    try {
      // const media = getSocialMediaFromTabValue(tabValue);
      const API_KEY = "AIzaSyCHNu1TX8TugXpZZ4UkbveGVgYqXDVNPwY";
      const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`;
      const prompt = `Generate a YouTube social media search query using the company name "BMW India". 
      The query should:
      1. Remove any occurrences of 'LTD,' 'LIMITED,' or 'PVT.'
      2. Include variations of the full company name, handle formats like '@official', and abbreviation (if present in parentheses).
      3. Return only the final query without explanations, code, or functions.

      Example Input: 
      Platform: YouTube, Company Name: 'BMW India (BMW)'

      Expected Output:
      '(BMW India OR BMWIndia OR @official_bmw OR BMWIndia OR BMW BMW)'`;
      const response = await axios.post(GEMINI_API_URL, {
        contents: [{ parts: [{ text: prompt }] }],
      });
      setValue(response.data.candidates[0].content.parts[0].text);
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <TextField
      placeholder={!loading && getPlaceholder(tabValue)}
      value={value}
      onChange={handleQueryChange}
      fullWidth
      multiline
      rows={3}
      InputProps={{
        readOnly: fromWhere === "Add" && loading,
        startAdornment: fromWhere === "Add" && (
          <InputAdornment position="start">
            <Typography
              variant="div"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                fontSize: "0.9em",
              }}
            >
              <CircularProgress size={20} sx={{ animationDuration: "500ms" }} />
              {`Generating ${getSocialMediaFromTabValue(tabValue)} query for
              you...`}
            </Typography>
          </InputAdornment>
        ),
        endAdornment: (
          <InputAdornment position="end">
            <IconButton
              onClick={getAIQuery}
              size="small"
              sx={{
                backgroundColor: "primary.main",
                padding: "3px 6px",
                color: "primary.contrastText",
              }}
            >
              AI
            </IconButton>
          </InputAdornment>
        ),
      }}
    />
  );
};

QueryBox.propTypes = {
  value: PropTypes.string.isRequired,
  setValue: PropTypes.func.isRequired,
  tabValue: PropTypes.number,
  fromWhere: PropTypes.string,
};

export default QueryBox;
