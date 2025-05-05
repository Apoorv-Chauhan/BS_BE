export const generateempData = async (emp) => {
  const { createdAt, updatedAt, password,refreshToken, ...empData } = emp.toObject
    ? emp.toObject()
    : emp;
  return empData;
};
