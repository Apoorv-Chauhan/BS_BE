import Customer from "../../models/Customer.js";

const getCustomerByDate = async (req, res) => {
    const {startDate,endDate}=req.body
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json("User not found");
    }
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end= new Date(endDate);
    end.setHours(23, 59, 59, 999);
    const customers = await Customer.find({
        createdAt:{$gte:start,$lte:end}
    });
    const totalCustomers = customers.length;
    console.log(totalCustomers);

    return res
      .status(200)
      .json({
        message: "Customers total fetched successfully",
        totalCustomers,
      });
  } catch (error) {
    console.error(error);
    return res.status(500).json("Internal Server Error");
  }
};
export default getCustomerByDate;
