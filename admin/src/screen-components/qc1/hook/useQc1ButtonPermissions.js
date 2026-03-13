import { useMemo } from "react";
import usePermissions from "../../../hooks/usePermissions";
import { permissionYesNoToBool } from "../../../utils/permissionYesNoToBool";

// generic hook to fetch button permissions based on moduleName
const useQc1ButtonPermissions = (moduleName = "QC1-Print") => {
  const { buttonsPermission } = usePermissions(moduleName);
  console.log("buttonsPermission", buttonsPermission);

  const permissions = useMemo(() => {
    if (!buttonsPermission) {
      return {
        savePartialPermission: false,
        savePermission: false,
        deletePermission: false,
        summaryEditPermission: false,
        groupPermission: false,
        unGroupPermission: false,
        addRemoveCompany: false,
        stitch: false,
        unStitch: false,
        tagPermission: false,
        bmwTopNewsPermission: false,
        imageReplacePermission: false,
        markAdvertisement: false,
        unmarkAdvertisement: false,
        cityArticlesPermission: false,
        showClientCompaniesInDetails: false,
      };
    }

    return {
      savePartialPermission: permissionYesNoToBool(buttonsPermission?.save),
      savePermission: permissionYesNoToBool(buttonsPermission?.saveQc),
      deletePermission: permissionYesNoToBool(
        buttonsPermission?.deleteSimilarArticles,
      ),
      summaryEditPermission: permissionYesNoToBool(
        buttonsPermission?.summaryEdit,
      ),
      groupPermission: permissionYesNoToBool(buttonsPermission?.group),
      unGroupPermission: permissionYesNoToBool(buttonsPermission?.unGroup),
      addRemoveCompany: permissionYesNoToBool(
        buttonsPermission?.addRemoveCompany,
      ),
      stitch: permissionYesNoToBool(buttonsPermission?.stitch),
      unStitch: permissionYesNoToBool(buttonsPermission?.unStitch),
      imageReplacePermission: permissionYesNoToBool(
        buttonsPermission?.imageReplace,
      ),
      markAdvertisement: permissionYesNoToBool(
        buttonsPermission?.markAdvertisement,
      ),
      unmarkAdvertisement: permissionYesNoToBool(
        buttonsPermission?.unmarkAdvertisement,
      ),
      showClientCompaniesInDetails: permissionYesNoToBool(
        buttonsPermission?.showClientCompaniesInDetails,
      ),
      cityArticlesPermission: (() => {
        // Handle both array and object formats
        if (Array.isArray(buttonsPermission)) {
          const btn = buttonsPermission.find(
            (b) => b.buttonId === "cityArticles",
          );
          return btn?.permission === true || btn?.permission === "Yes";
        }
        // If it's an object
        return (
          buttonsPermission?.cityArticles === true ||
          buttonsPermission?.cityArticles === "Yes" ||
          permissionYesNoToBool(buttonsPermission?.cityArticles)
        );
      })(),
      tagPermission: (() => {
        // Handle both array and object formats
        if (Array.isArray(buttonsPermission)) {
          const tagButton = buttonsPermission.find(
            (btn) => btn.buttonId === "tagManagement",
          );
          return (
            tagButton?.permission === true || tagButton?.permission === "Yes"
          );
        }
        // If it's an object, check for tagManagement key
        return (
          buttonsPermission?.tagManagement === true ||
          buttonsPermission?.tagManagement === "Yes" ||
          permissionYesNoToBool(buttonsPermission?.tagManagement)
        );
      })(),
      bmwTopNewsPermission: (() => {
        // Handle both array and object formats
        if (Array.isArray(buttonsPermission)) {
          const bmwTopNewsButton = buttonsPermission.find(
            (btn) => btn.buttonId === "bmwTopNews",
          );
          return (
            bmwTopNewsButton?.permission === true ||
            bmwTopNewsButton?.permission === "Yes"
          );
        }
        // If it's an object, check for bmwTopNews key
        return (
          buttonsPermission?.bmwTopNews === true ||
          buttonsPermission?.bmwTopNews === "Yes" ||
          permissionYesNoToBool(buttonsPermission?.bmwTopNews)
        );
      })(),
    };
  }, [buttonsPermission]);

  return permissions;
};

export default useQc1ButtonPermissions;
