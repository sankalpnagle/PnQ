import { Box, Typography, Button, Paper, Stack } from "@mui/material";
import PropTypes from "prop-types";
import { useEffect, useRef, useState } from "react";
import Settings from "../Settings";
import OnlineStat from "./OnlineStat";
import FloatingToggleButton from "../../../@core/FloatingToggle";
import { useCSVPicker } from "./online/CSVPicker";
import EditNoteIcon from "@mui/icons-material/EditNote";
import AddOnlineArticles from "./online/AddOnlineArticles";
import ComponentSplitter from "../../../@core/ComponentSplitter";
import ArticleGrid from "./online/ArticleGrid";

const PaperWrapper = ({ children }) => (
  <Paper variant="outlined">{children}</Paper>
);
PaperWrapper.propTypes = {
  children: PropTypes.node.isRequired,
};

const Online = () => {
  const [showLinkPreview, setShowLinkPreview] = useState(false);

  const { PickerComponent, data } = useCSVPicker();
  const [showAddModal, setShowAddModal] = useState(false);
  const [tableRows, setTableRows] = useState([]);

  const formRef = useRef(null);
  const tableRef = useRef(null);
  const [atForm, setAtForm] = useState(true);

  useEffect(() => {
    setTableRows([...data]);
  }, [data]);

  const handleToggleScroll = () => {
    if (atForm) {
      tableRef.current?.scrollIntoView({ behavior: "smooth" });
    } else {
      formRef.current?.scrollIntoView({ behavior: "smooth" });
    }
    setAtForm(!atForm);
  };
  return (
    <PaperWrapper sx={{ position: "relative" }}>
      <FloatingToggleButton onClick={handleToggleScroll} />
      <Box
        sx={{ display: "flex", justifyContent: "space-between", p: 0.5 }}
        ref={formRef}
      >
        <Typography variant="h6">Online Article Upload</Typography>
        <Settings
          onPreviewClick={(value) => {
            setShowLinkPreview(value);
          }}
          onTagSuggestionsClick={() => {}}
        />
      </Box>
      {/* second wrapper */}
      <Stack direction="row" spacing={3} alignItems="center" sx={{ px: 1 }}>
        {PickerComponent}
        <Typography>OR</Typography>
        <Button
          variant="outlined"
          size="small"
          startIcon={<EditNoteIcon />}
          onClick={() => setShowAddModal(true)}
        >
          Add Manually
        </Button>
      </Stack>

      <ComponentSplitter title="Article Table" />
      <ArticleGrid rows={tableRows} setRows={setTableRows} />
      <ComponentSplitter title="Online Stats" />
      <Box ref={tableRef}>
        <OnlineStat />
      </Box>
      <AddOnlineArticles
        open={showAddModal}
        setOpen={setShowAddModal}
        setTableRows={setTableRows}
      />
    </PaperWrapper>
  );
};

export default Online;
