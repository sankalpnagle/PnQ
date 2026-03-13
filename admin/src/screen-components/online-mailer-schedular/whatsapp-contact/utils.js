/**
 * READ schema  → boolean isActive (true/false), contactNumber as number
 * WRITE schema → isActive as "Y"/"N" string,   contactNumber as string
 *
 * contacts: [{ contactNumber: string, isActive: "Y"|"N" }]
 * slots:    [{ time: string,          isActive: "Y"|"N" }]
 * companies:[{ companyId: string,     isActive: "Y"|"N" }]
 */

const yn = (bool) => (bool ? "Y" : "N");

/** Returns only the changed slot entries for the PATCH payload */
export const getSlots = (row, selectedUser, selectedSlots) => {
  const cfg = row?.whatsappConfig?.find((i) => i.userId === selectedUser);
  // isActive is boolean in GET response
  const activeSlots =
    cfg?.slots?.filter((i) => i.isActive === true).map((i) => i.time) || [];

  return [
    // newly added
    ...selectedSlots
      .filter((slot) => !activeSlots.includes(slot))
      .map((slot) => ({ time: slot, isActive: "Y" })),
    // newly removed
    ...activeSlots
      .filter((slot) => !selectedSlots.includes(slot))
      .map((slot) => ({ time: slot, isActive: "N" })),
  ];
};

/** Returns only the changed company entries for the PATCH payload */
export const getCompanies = (row, selectedUser, selectedCompanies) => {
  const cfg = row?.whatsappConfig?.find((i) => i.userId === selectedUser);
  const activeCompanyIds =
    cfg?.companies?.filter((i) => i.isActive === true).map((i) => i.companyId) || [];

  return [
    // newly added
    ...selectedCompanies
      .filter((id) => !activeCompanyIds.includes(id))
      .map((id) => ({ companyId: id, isActive: "Y" })),
    // newly removed
    ...activeCompanyIds
      .filter((id) => !selectedCompanies.includes(id))
      .map((id) => ({ companyId: id, isActive: "N" })),
  ];
};

/** Returns only the changed contact entries for the PATCH payload */
export const getContacts = (row, selectedUser, selectedContacts) => {
  const cfg = row?.whatsappConfig?.find((i) => i.userId === selectedUser);
  // contactNumber comes as number from GET → stringify for comparison
  const activeContacts =
    cfg?.contacts
      ?.filter((i) => i.isActive === true)
      .map((i) => String(i.contactNumber)) || [];

  const selectedStr = selectedContacts.map(String);

  return [
    // newly added
    ...selectedStr
      .filter((c) => !activeContacts.includes(c))
      .map((c) => ({ contactNumber: c, isActive: "Y" })),  // string as expected by API
    // newly removed
    ...activeContacts
      .filter((c) => !selectedStr.includes(c))
      .map((c) => ({ contactNumber: c, isActive: "N" })),  // string as expected by API
  ];
};
