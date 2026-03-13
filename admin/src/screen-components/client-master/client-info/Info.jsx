import { Box } from "@mui/material";
import { useState, useMemo, useCallback } from "react";
import YesOrNo from "../../../@core/YesOrNo";
import PropTypes from "prop-types";
import { snack } from "../../../@core/providers/SnackProvider";
import ComponentsHeader from "../ComponentsHeader";
import { useApiQuery } from "../../../hooks/useApiQuery";
import { useApiMutation } from "../../../hooks/useApiMutation";
import {
  getClientPermissions,
  updateClientSettings,
} from "../../../api/clientmaster/clientPermissions";

// Grouped fields by category
const clientInfoFields = [
  {
    placeholder: "Active",
    key: "active",
    mapValue: [
      { id: "Y", name: "Yes" },
      { id: "N", name: "No" },
    ],
  },
];

const mailerInfoFields = [
  {
    placeholder: "Bulk Mailer",
    key: "bulkMailer",
    mapValue: [
      { id: "Y", name: "Yes" },
      { id: "N", name: "No" },
    ],
  },
  {
    placeholder: "Summary",
    key: "summary",
    mapValue: [
      { id: "H", name: "Normal" },
      { id: "C", name: "CompanyWise" },
      { id: "N", name: "No" },
    ],
  },
  {
    placeholder: "Allow Tagging",
    key: "allowTagging",
    mapValue: [
      { id: "Y", name: "Yes" },
      { id: "N", name: "No" },
    ],
  },
  {
    placeholder: "Allow Tonality",
    key: "allowTonality",
    mapValue: [
      { id: "Y", name: "Yes" },
      { id: "N", name: "No" },
    ],
  },
  {
    placeholder: "Online Refresh",
    key: "onlineRefresh",
    mapValue: [
      { id: "Y", name: "Yes" },
      { id: "N", name: "No" },
    ],
  },
  {
    placeholder: "All Permission Online",
    key: "allPermissionOnline",
    mapValue: [
      { id: "Y", name: "Yes" },
      { id: "N", name: "No" },
    ],
  },
  {
    placeholder: "Mailer Missing Alert",
    key: "mailerMissingAlert",
    mapValue: [
      { id: "Y", name: "Yes" },
      { id: "N", name: "No" },
    ],
  },
  {
    placeholder: "Allow Searchable PDF",
    key: "AllowSearchablePDF",
    mapValue: [
      { id: "Y", name: "Yes" },
      { id: "N", name: "No" },
    ],
  },
  {
    placeholder: "Allow Media Links",
    key: "allowSocialMediLink",
    mapValue: [
      { id: "Y", name: "Yes" },
      { id: "N", name: "No" },
    ],
  },
  {
    placeholder: "Excel Export",
    key: "excelExport",
    mapValue: [
      { id: "D", name: "Default" },
      { id: "N", name: "No Access" },
      { id: "F", name: "Full Access" },
    ],
  },
  {
    placeholder: "Whatsapp Format Type",
    key: "whatsappFormatType",
    mapValue: [
      { id: "BOLD", name: "Bold" },
      { id: "PLAIN", name: "Plain" },
    ],
  },
];

const publicationRestrictionFields = [
  {
    placeholder: "Print Publication Restriction",
    key: "isPrintRestrict",
    mapValue: [
      { id: true, name: "Yes" },
      { id: false, name: "No" },
    ],
  },
  {
    placeholder: "Online Publication Restriction",
    key: "isOnlineRestrict",
    mapValue: [
      { id: true, name: "Yes" },
      { id: false, name: "No" },
    ],
  },
  {
    placeholder: "Social Media Publication Restriction",
    key: "isSocialMediaRestrict",
    mapValue: [
      { id: true, name: "Yes" },
      { id: false, name: "No" },
    ],
  },
];

const Info = ({ classes, clientId, setGlobalTabValue }) => {
  const [settings, setSettings] = useState({
    // Client Info
    active: "",
    // Mailer Info
    bulkMailer: "",
    summary: "",
    allowTagging: "",
    allowTonality: "",
    onlineRefresh: "",
    allPermissionOnline: "",
    mailerMissingAlert: "",
    AllowSearchablePDF: "",
    allowSocialMediLink: "",
    excelExport: "",
    whatsappFormatType: "",
    // Publication Restrictions
    isPrintRestrict: false,
    isOnlineRestrict: false,
    isSocialMediaRestrict: false,
  });

  // Fetch client permissions using TanStack Query
  const { data: permissionsData, refetch: refetchPermissions } = useApiQuery({
    key: ["clientPermissions", clientId],
    apiFn: getClientPermissions,
    params: clientId,
    enabled: !!clientId,
  });

  // Update settings when permissions data changes
  useMemo(() => {
    if (permissionsData) {
      const { clientInfo, mailerInfo, publicationInfo } = permissionsData;
      setSettings({
        // Client Info
        active: clientInfo?.isActive || "",
        // Mailer Info
        bulkMailer: mailerInfo?.bulkMailer || "",
        summary: mailerInfo?.hasSummary || "",
        allowTagging: mailerInfo?.allowTags || "",
        allowTonality: mailerInfo?.allowTonality || "",
        onlineRefresh: mailerInfo?.allowRefresh || "",
        allPermissionOnline: mailerInfo?.allPermissionOnline || "",
        mailerMissingAlert: mailerInfo?.mailerMissingAlert || "",
        AllowSearchablePDF: mailerInfo?.searchablePdf || "",
        allowSocialMediLink: mailerInfo?.allowMediaLinks || "",
        excelExport: mailerInfo?.allowExport || "",
        whatsappFormatType: mailerInfo?.whatsappFormatType || "",
        // Publication Restrictions
        isPrintRestrict: publicationInfo?.isPrintRestrict ?? false,
        isOnlineRestrict: publicationInfo?.isOnlineRestrict ?? false,
        isSocialMediaRestrict: publicationInfo?.isSocialMediaRestrict ?? false,
      });
    }
  }, [permissionsData]);

  // Build diff utility function
  const buildDiff = useCallback(
    (current, updated, map = {}) =>
      Object.entries(updated).reduce((diff, [key, value]) => {
        const targetKey = map[key] || key;
        if (current?.[key] !== value) {
          diff[targetKey] = value;
        }
        return diff;
      }, {}),
    []
  );

  // Update mutation using TanStack Query
  const { mutate: updateSettings, isLoading: updateLoading } = useApiMutation({
    mutationFn: updateClientSettings,
    onSuccess: (response) => {
      snack.success(response.data.processStatus.message);
      setGlobalTabValue(1);
      refetchPermissions();
    },
    onError: () => {
      snack.error("Something went wrong.");
    },
  });

  const handleUpdate = useCallback(() => {
    if (!permissionsData) return;

    const { clientInfo, mailerInfo, publicationInfo } = permissionsData;
    const requestData = { clientId };

    const clientInfoLocal = buildDiff(clientInfo, {
      isActive: settings.active,
    });

    const mailerInfoLocal = buildDiff(
      mailerInfo,
      {
        allowTags: settings.allowTagging,
        bulkMailer: settings.bulkMailer,
        hasSummary: settings.summary,
        allowRefresh: settings.onlineRefresh,
        allPermissionOnline: settings.allPermissionOnline,
        mailerMissingAlert: settings.mailerMissingAlert,
        searchablePdf: settings.AllowSearchablePDF,
        allowExport: settings.excelExport,
        allowSocialMediLink: settings.allowSocialMediLink,
        allowTonality: settings.allowTonality,
      },
      { allowSocialMediLink: "allowMediaLinks" }
    );

    const publicationInfoLocal = buildDiff(publicationInfo, {
      isPrintRestrict: settings.isPrintRestrict,
      isOnlineRestrict: settings.isOnlineRestrict,
      isSocialMediaRestrict: settings.isSocialMediaRestrict,
    });

    if (Object.keys(clientInfoLocal).length)
      requestData.clientInfo = clientInfoLocal;
    if (Object.keys(mailerInfoLocal).length)
      requestData.mailerInfo = mailerInfoLocal;
    if (Object.keys(publicationInfoLocal).length)
      requestData.publicationInfo = publicationInfoLocal;

    if (
      requestData.clientInfo ||
      requestData.mailerInfo ||
      requestData.publicationInfo
    ) {
      updateSettings(requestData);
    } else {
      snack.info("No changes to update.");
    }
  }, [permissionsData, settings, clientId, buildDiff, updateSettings]);

  return (
    <Box
      sx={{
        display: "flex",
        border: "1px solid #ddd",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        width: "100%",
      }}
    >
      <Box sx={{ width: 600 }}>
        <ComponentsHeader
          title="Client Details & Mailer Formats"
          loading={updateLoading}
          onSave={handleUpdate}
        />
      </Box>

      {/* Client Info Section */}
      <Box
        sx={{
          border: "1px solid #DDD",
          width: 600,
          p: 1,
          m: 1,
          borderRadius: 1.5,
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
        }}
      >
        <Box sx={{ fontWeight: "bold", mb: 1, color: "primary.main" }}>
          Client Information
        </Box>
        {clientInfoFields.map((field) => (
          <YesOrNo
            key={field.key}
            classes={classes}
            mapValue={field.mapValue}
            isYN
            keyId="id"
            keyName="name"
            placeholder={field.placeholder}
            value={settings[field.key]}
            setValue={(val) =>
              setSettings((prev) => ({ ...prev, [field.key]: val }))
            }
          />
        ))}
      </Box>

      {/* Mailer Info Section */}
      <Box
        sx={{
          border: "1px solid #DDD",
          width: 600,
          p: 1,
          m: 1,
          borderRadius: 1.5,
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
        }}
      >
        <Box sx={{ fontWeight: "bold", mb: 1, color: "primary.main" }}>
          Mailer Information
        </Box>
        {mailerInfoFields.map((field) => (
          <YesOrNo
            key={field.key}
            classes={classes}
            mapValue={field.mapValue}
            isYN
            keyId="id"
            keyName="name"
            placeholder={field.placeholder}
            value={settings[field.key]}
            setValue={(val) =>
              setSettings((prev) => ({ ...prev, [field.key]: val }))
            }
          />
        ))}
      </Box>

      {/* Publication Restrictions Section */}
      <Box
        sx={{
          border: "1px solid #DDD",
          width: 600,
          p: 1,
          m: 1,
          borderRadius: 1.5,
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
        }}
      >
        <Box sx={{ fontWeight: "bold", mb: 1, color: "primary.main" }}>
          Publication Restrictions
        </Box>
        {publicationRestrictionFields.map((field) => (
          <YesOrNo
            key={field.key}
            classes={classes}
            mapValue={field.mapValue}
            isYN
            keyId="id"
            keyName="name"
            placeholder={field.placeholder}
            value={settings[field.key]}
            setValue={(val) =>
              setSettings((prev) => ({ ...prev, [field.key]: val }))
            }
          />
        ))}
      </Box>
    </Box>
  );
};

Info.propTypes = {
  classes: PropTypes.object.isRequired,
  setGlobalTabValue: PropTypes.func,
  clientId: PropTypes.string,
};
export default Info;
