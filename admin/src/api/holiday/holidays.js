import axiosInstance from "../../../axiosConfig";

// 1. Fetch holidays for a specific year (GET)
export const fetchHolidays = async ({ year }) => {
  const response = await axiosInstance.get("/fetchHolidays", {
    params: { year },
  });
  return (
    response?.data?.responseData?.data ||
    response?.data?.data ||
    response?.data ||
    {}
  );
};

// 2. Create holidays for a specific year (POST)
// 2. Create holidays for a specific year (POST)
export const createHolidays = async ({ year, holidays }) => {
  try {
    const response = await axiosInstance.post("/createHolidays", {
      year,
      holidays,
    });

    const res = response?.data || {};

    return {
      processStatus: res.processStatus || {
        statusCode: 1,
        message: res.message || "Holidays created successfully",
      },
      data: res,
    };
  } catch (error) {
    console.error("Create holidays error:", error?.response?.data || error);
    throw error;
  }
};


// 3. Update holidays (POST) - Handles both Update ('U') and Insert ('I')
export const updateHolidays = async ({
  id = "",
  updateType = "",
  targetDate = "",
  holidayName = "",
  date = "",
  holidays = [],
}) => {
  // Always send the full structure, defaulting missing fields to empty strings or arrays
  const response = await axiosInstance.post("/updateHolidays", {
    id,
    updateType,
    targetDate,
    holidayName,
    date,
    holidays,
  });
  return response?.data;
};
