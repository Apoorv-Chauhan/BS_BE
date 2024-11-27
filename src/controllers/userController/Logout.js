  const logout = (req, res) => {
    try {
      // Clear the authToken cookie
      res.clearCookie("authToken", {
        httpOnly: true, // Matches the same properties as the authToken cookie
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      });
  
      // Respond with a success message
      return res.status(200).json({ message: "Logout successful." });
     } catch (error) {
      console.error("Error in logout:", error);
      return res.status(500).json({ message: "Logout failed. Try again later." });
    }
  };
  
  export default logout;
  