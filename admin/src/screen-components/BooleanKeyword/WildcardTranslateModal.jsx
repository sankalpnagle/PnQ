import PropTypes from "prop-types";
import { useState, useEffect } from "react";
import {
    Box,
    Divider,
    Button,
    CircularProgress,
    Stack,
    Chip,
    Typography,
} from "@mui/material";
import { Translate } from "@mui/icons-material";
import BaseSlideModal from "../../@core/MUI-Core/BaseSlideModal";
import BaseDataGrid from "../../@core/MUI-Core/BaseDataGrid";
import BaseToolbar from "../../@core/MUI-Core/BaseToolBar";
import { snack } from "../../@core/providers/SnackProvider";
import { translateBoolean } from "../../api/keywordBoolean/keywordBoolean";
import CustomMultiSelect from "../../@core/CustomMultiSelect";
import useStore from "../../store/store";

const WildcardTranslateModal = ({
    open,
    handleClose,
    wildcards = [],
    setWildcards,
}) => {
    const [selectedLanguages, setSelectedLanguages] = useState(["hi"]);
    const selectedMode = "transliterate";
    const [translatedData, setTranslatedData] = useState([]);
    const [translateLoading, setTranslateLoading] = useState(false);
    const [selectionModal, setSelectionModal] = useState([]);
    const [selectedRows, setSelectedRows] = useState([]);
    const [acceptLoading, setAcceptLoading] = useState(false);

    const { languageData, fetchLanguageData } = useStore();
    const languages = languageData || [];

    useEffect(() => {
        if (open && !languageData?.length) fetchLanguageData();
    }, [open, languageData, fetchLanguageData]);

    // Reset state when modal closes
    useEffect(() => {
        if (!open) {
            setTranslatedData([]);
            setSelectionModal([]);
            setSelectedRows([]);
        }
    }, [open]);

    const columns = [
        { field: "wildcard", headerName: "Original", width: 150 },
        { field: "language", headerName: "Language", width: 120 },
        { field: "translated", headerName: "Translated Term", flex: 1, minWidth: 200 },
    ];

    const rows = translatedData.map((item, index) => ({
        id: index + 1,
        wildcard: item.original,
        language: item.langName,
        translated: item.translatedWord,
        ...item,
    }));

    const handleSelectChange = (newSelectionModel) => {
        setSelectionModal(newSelectionModel);
        const selectedData = rows.filter((item) =>
            newSelectionModel.includes(item.id)
        );
        setSelectedRows(selectedData);
    };

    const handleTranslate = async () => {
        if (!wildcards.length) {
            snack.error("No wildcards to translate.");
            return;
        }
        if (!selectedLanguages.length) {
            snack.error("Please select at least one language.");
            return;
        }

        try {
            setTranslateLoading(true);
            setTranslatedData([]);
            setSelectionModal([]);

            // Translate each wildcard as a simple keyword (not a boolean query)
            const results = [];
            for (const word of wildcards) {
                const requestData = {
                    languages: selectedLanguages,
                    mode: selectedMode,
                    keywordType: "wildcard",
                    includeQuery: word,
                };

                const response = await translateBoolean(requestData);

                if (response?.result) {
                    response.result
                        .filter((langData) => langData.query && langData.query !== "")
                        .forEach((langData) => {
                            results.push({
                                original: word,
                                langId: langData.langId,
                                langName: langData.langName,
                                translatedWord: langData.query,
                            });
                        });
                }
            }

            if (results.length > 0) {
                setTranslatedData(results);
                snack.success("Translation completed successfully.");
            } else {
                snack.error("No translation results returned.");
            }
        } catch (error) {
            snack.error("Something went wrong during translation.");
        } finally {
            setTranslateLoading(false);
        }
    };

    const handleAccept = async () => {
        if (!selectedRows.length) {
            snack.error("Please select at least one translated term.");
            return;
        }

        try {
            setAcceptLoading(true);
            const newWords = selectedRows
                .map((r) => r.translated)
                .filter(Boolean);

            setWildcards((prev) => {
                const merged = [...prev];
                newWords.forEach((w) => {
                    if (!merged.includes(w)) merged.push(w);
                });
                return merged;
            });

            snack.success(`${newWords.length} wildcard(s) added successfully.`);
            setSelectionModal([]);
            setSelectedRows([]);
        } catch {
            snack.error("Failed to add wildcards.");
        } finally {
            setAcceptLoading(false);
        }
    };

    return (
        <BaseSlideModal
            open={open}
            onClose={handleClose}
            showCloseIcon
            title="Translate Wildcards"
            extraHeaderContent={
                <Stack direction="row" gap={1} my={1} flexWrap="wrap">
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mb: 1 }}>
                        {wildcards.map((w) => (
                            <Chip
                                key={w}
                                label={w}
                                size="small"
                                variant="outlined"
                                color="warning"
                                sx={{ fontSize: "0.72rem", fontWeight: 600 }}
                            />
                        ))}
                    </Box>
                    <Stack direction="row" gap={1} width="100%">
                        <CustomMultiSelect
                            keyId="id"
                            keyName="name"
                            options={languages}
                            title="Languages"
                            selectedItems={selectedLanguages}
                            setSelectedItems={setSelectedLanguages}
                            dropdownWidth={250}
                            dropdownToggleWidth="100%"
                            height={35}
                        />
                        <Button
                            sx={{ minWidth: 150 }}
                            variant="contained"
                            size="small"
                            onClick={handleTranslate}
                            disabled={translateLoading || wildcards.length === 0}
                            startIcon={
                                translateLoading ? (
                                    <CircularProgress size={14} color="inherit" />
                                ) : (
                                    <Translate />
                                )
                            }
                        >
                            {translateLoading ? "Transliterating..." : "Transliterate"}
                        </Button>
                    </Stack>
                </Stack>
            }
        >
            <Box sx={{ height: 400, width: "100%" }}>
                {translatedData.length === 0 && !translateLoading ? (
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            height: "100%",
                            color: "text.disabled",
                        }}
                    >
                        <Typography variant="body2">
                            Select languages and click Translate to see results.
                        </Typography>
                    </Box>
                ) : (
                    <BaseDataGrid
                        rows={rows}
                        columns={columns}
                        loading={translateLoading}
                        density="compact"
                        checkboxSelection
                        rowSelectionModel={selectionModal}
                        onRowSelectionModelChange={handleSelectChange}
                        slots={{ toolbar: BaseToolbar }}
                    />
                )}
            </Box>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
                <Button variant="outlined" size="small" onClick={handleClose}>
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    size="small"
                    onClick={handleAccept}
                    disabled={acceptLoading || selectedRows.length === 0}
                    sx={{ display: "flex", alignItems: "center", gap: 1 }}
                >
                    {acceptLoading && <CircularProgress size="1em" />}
                    Accept ({selectedRows.length})
                </Button>
            </Box>
        </BaseSlideModal>
    );
};

WildcardTranslateModal.propTypes = {
    open: PropTypes.bool.isRequired,
    handleClose: PropTypes.func.isRequired,
    wildcards: PropTypes.arrayOf(PropTypes.string),
    setWildcards: PropTypes.func.isRequired,
    row: PropTypes.object,
    selectedFullClient: PropTypes.object,
};

export default WildcardTranslateModal;
