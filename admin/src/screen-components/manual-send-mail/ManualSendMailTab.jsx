import { Grid } from "@mui/material";
import { useState } from "react";
import SearchBox from "./SearchBox";
import ArticleTable from "./ArticleTable";

import { holidays } from "../../constants/dataArray";

const ManualSendMailTab = () => {
  const isHoliday = (date) => {
    const day = date.getDay();
    if (day === 0) return true; // Sunday

    const dateString = date.toISOString().slice(0, 10);
    return holidays.holidays.some((h) => h.date === dateString);
  };

  const calculateDateCriteria = () => {
    const today = new Date();
    const day = today.getDay();

    // Check for Monday
    if (day === 1) {
      return 48;
    }

    // Check previous two days
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    const dayBeforeYesterday = new Date(today);
    dayBeforeYesterday.setDate(today.getDate() - 2);

    // If both yesterday and day before yesterday are holidays, return 72
    if (isHoliday(yesterday) && isHoliday(dayBeforeYesterday)) {
      return 72;
    }

    // If yesterday is a holiday, return 48
    if (isHoliday(yesterday)) {
      return 48;
    }

    return 24;
  };

  const [clientDetails, setClientDetails] = useState(() => {
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 0, 0);

    return {
      clientId: "",
      clientName: "",
      startDate: startOfDay.toISOString().slice(0, 16),
      endDate: endOfDay.toISOString().slice(0, 16),
      dateCriteria: calculateDateCriteria(),
    };
  });

  return (
    <Grid container spacing={1}>
      <Grid item xs={12}>
        <SearchBox
          clientDetails={clientDetails}
          setClientDetails={setClientDetails}
        />
      </Grid>
      <Grid item xs={12}>
        <ArticleTable clientDetails={clientDetails} />
      </Grid>
    </Grid>
  );
};

export default ManualSendMailTab;
