import Bill from '../../models/Bill.js';

const getAllBills = async (req, res) => {
  const { billNo } = req.body;

  try {
      const user = req.user;
     // const user = user1._id;
      console.log(user);
     if (!user) {
        return res.status(401).json({ success: false, message: "Unauthorized: User not found" });
      }
      

    const bill = await Bill.findOne({ bill_no: billNo });

    if (!bill) {
      return res.status(404).json({ error: 'Bill not found' });
    }

    console.log(bill);
    return res.status(200).json(bill);

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch bill' });
  }
};

export default getAllBills;
