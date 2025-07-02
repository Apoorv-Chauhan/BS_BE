import Customer from '../../../models/Customer.js';

const customerDueDashboard = async (req, res) => {
  try {
    const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, message: 'Unauthorized: User not found' });
        }
    const customers = await Customer.find();

    let customerDue = 0;
    let dueToCustomer = 0;

    customers.forEach(customer => {
      customerDue += customer.Outstanding_Payable || 0;
      dueToCustomer += customer.Outstanding_Receivable || 0;
    });

    const totalOutstanding = customerDue + dueToCustomer;

    const customerDuePercentage = totalOutstanding ? ((customerDue / totalOutstanding) * 100).toFixed(2) : 0;
    const dueToCustomerPercentage = totalOutstanding ? ((dueToCustomer / totalOutstanding) * 100).toFixed(2) : 0;

    res.status(200).json({
      customerDue,
      dueToCustomer,
      totalOutstanding,
      percentages: {
        customerDue: `${customerDuePercentage}%`,
        dueToCustomer: `${dueToCustomerPercentage}%`
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Error fetching outstanding payments', error });
  }
};

export default customerDueDashboard;
