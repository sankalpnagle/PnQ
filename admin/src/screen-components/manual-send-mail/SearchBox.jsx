import { Box, Button, useTheme } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import PropTypes from "prop-types";
import SelectBox from "./SelectBox";
// import DatePickers from "./DatePickers";
import useClients from "./actions/useClients";
import Process from "./Process";
import EmailViewDialog from "./EmailViewDialog";
import ArticleSorterModal from "./ArticleSorterModal";
import YesOrNo from "../../@core/YesOrNo";

const StyledSearchBox = (props) => {
  const { clientDetails, setClientDetails } = props;
  const theme = useTheme();
  const { data, loading } = useClients();

  return (
    <Box position="relative" my={2}>
      {/* Floating Label Icon */}
      <Box
        position="absolute"
        top={-12}
        left={16}
        px={1}
        display="flex"
        alignItems="center"
        bgcolor={theme.palette.primary.main}
        color={theme.palette.primary.contrastText}
        borderRadius={1.5}
        zIndex={1}
        fontSize={12}
        fontWeight={500}
        height={24}
      >
        <SearchIcon sx={{ fontSize: 16, mr: 0.5 }} />
        Search
      </Box>

      {/* Main Box */}
      <Box
        sx={{
          p: 2,
          border: `1px solid ${theme.palette.primary.main}`,
          borderRadius: 2,
          boxShadow: `0 2px 6px ${theme.palette.primary.light}`,
          backgroundColor: theme.palette.background.paper,
        }}
      >
        <Box component="form">
          <Box display="flex" flexWrap="wrap" alignItems="center" gap={2}>
            <SelectBox
              clientDetails={clientDetails}
              setClientDetails={setClientDetails}
              clientLoading={loading}
              clientData={data || []}
            />
            <YesOrNo
              placeholder="Date Criteria"
              isYN
              keyId="id"
              keyName="name"
              mapValue={[
                { id: 24, name: "1 Day(24hrs)" },
                { id: 48, name: "2 Day(48hrs)" },
                { id: 72, name: "3 Day(72hrs)" },
              ]}
              width={200}
              value={clientDetails?.dateCriteria}
              setValue={(value) =>
                setClientDetails((pre) => ({ ...pre, dateCriteria: value }))
              }
            />
            {/* <DatePickers
              clientDetails={clientDetails}
              setClientDetails={setClientDetails}
            /> */}
            <Button size="small" variant="contained" color="primary">
              Search Articles
            </Button>
            <Process
              clientId={clientDetails?.clientId}
              dateCriteria={clientDetails?.dateCriteria}
            />
            <EmailViewDialog clientDetails={clientDetails} />
            <ArticleSorterModal clientId={clientDetails?.clientId} />
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

StyledSearchBox.propTypes = {
  clientDetails: PropTypes.shape({
    clientId: PropTypes.string,
    clientName: PropTypes.string,
    startDate: PropTypes.string,
    endDate: PropTypes.string,
    dateCriteria: PropTypes.int,
  }),
  setClientDetails: PropTypes.func.isRequired,
};
export default StyledSearchBox;
