export const generateUserData = async (user) => {
  const { createdAt, updatedAt, password, ...userData } = user.toObject
    ? user.toObject()
    : user;
  return userData;
};
