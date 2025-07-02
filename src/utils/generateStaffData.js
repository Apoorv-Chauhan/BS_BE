export const generateempData = async (emp) => {
  const { createdAt, updatedAt, password,refreshToken, ...empData } = emp.toObject
    ? emp.toObject()
    : emp;
  return empData;
};
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.role)) {
      return res.status(403).json({
        error: `Forbidden: Requires one of [${allowedRoles.join(
          ", "
        )}] access.`,
      });
    }
    next();
  };
};