export const istToUtcISO = (h, m) => {
  const d = new Date();
  d.setUTCHours(h - 5, m - 30, 0, 0);
  return d.toISOString();
};

// Get start and end of today in IST converted to UTC ISO
export const getDailyDateRange = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const day = today.getDate();
  
  // Start of day: IST 00:00:00
  const startOfDay = new Date(Date.UTC(year, month, day));
  startOfDay.setUTCHours(0 - 5, 0 - 30, 0, 0);
  
  // End of day: IST 23:59:00
  const endOfDay = new Date(Date.UTC(year, month, day));
  endOfDay.setUTCHours(23 - 5, 59 - 30, 0, 0);
  
  return {
    startDate: startOfDay.toISOString(),
    endDate: endOfDay.toISOString(),
  };
};

// Get start and end of current month in IST converted to UTC ISO
export const getMonthlyDateRange = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  
  // First day of month at 00:00:00 IST
  const startOfMonth = new Date(Date.UTC(year, month, 1));
  startOfMonth.setUTCHours(0 - 5, 0 - 30, 0, 0);
  
  // Last day of month at 23:59:00 IST
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const endOfMonth = new Date(Date.UTC(year, month, lastDay));
  endOfMonth.setUTCHours(23 - 5, 59 - 30, 0, 0);
  
  return {
    startDate: startOfMonth.toISOString(),
    endDate: endOfMonth.toISOString(),
  };
};

// Get start and end of previous month in IST converted to UTC ISO
export const getPreviousMonthDateRange = () => {
  const now = new Date();
  let year = now.getFullYear();
  let month = now.getMonth() - 1; // Previous month
  
  // Handle year rollover (if current month is January, previous month is December of previous year)
  if (month < 0) {
    month = 11; // December
    year -= 1;
  }
  
  // First day of previous month at 00:00:00 IST
  const startOfMonth = new Date(Date.UTC(year, month, 1));
  startOfMonth.setUTCHours(0 - 5, 0 - 30, 0, 0);
  
  // Last day of previous month at 23:59:00 IST
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const endOfMonth = new Date(Date.UTC(year, month, lastDay));
  endOfMonth.setUTCHours(23 - 5, 59 - 30, 0, 0);
  
  return {
    startDate: startOfMonth.toISOString(),
    endDate: endOfMonth.toISOString(),
  };
};

// Get current date/time (today) in IST converted to UTC ISO - used as max date
export const getTodayMaxDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const day = today.getDate();
  
  // Current date/time at 23:59:00 IST
  const todayMax = new Date(Date.UTC(year, month, day));
  todayMax.setUTCHours(23 - 5, 59 - 30, 0, 0);
  
  return todayMax.toISOString();
};

// Ensure date is not in the future - cap to today if it exceeds
export const capToToday = (dateString) => {
  if (!dateString) return dateString;
  try {
    const date = new Date(dateString);
    const todayMax = new Date(getTodayMaxDate());
    if (date > todayMax) {
      return todayMax.toISOString();
    }
    return dateString;
  } catch (error) {
    return dateString;
  }
};