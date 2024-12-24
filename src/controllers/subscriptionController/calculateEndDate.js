export const calculateEndDate = (duration) => {
    const currentDate = new Date();
    let endDate = new Date(currentDate);
  
    if (duration === "yearly") {
      endDate.setFullYear(currentDate.getFullYear() + 1);
    } else if (duration === "half-yearly") {
      endDate.setMonth(currentDate.getMonth() + 6);
    } else if (duration === "quarterly") {
      endDate.setMonth(currentDate.getMonth() + 3);
    }
    return endDate;
  };
  