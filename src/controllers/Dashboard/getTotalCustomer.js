import Customer from "../../models/Customer.js";

const getTotalCustomer = async (req, res) => {

  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json("User not found");
    }
    const customers=await Customer.find()
    const totalCustomers=customers.length
    console.log(totalCustomers);
    
    return res
      .status(200)
      .json({ message: "Customers total fetched successfully" ,totalCustomers});
  } catch (error) {
    console.error(error);
    return res.status(500).json("Internal Server Error");
  }
};
export default getTotalCustomer;
