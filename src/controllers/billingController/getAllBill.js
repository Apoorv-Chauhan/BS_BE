import Bill from '../../models/Bill.js';

const getAllBills = async (req, res) => {
  const { billNo } = req.body;

  try {
      const bill = await Bill.findOne({ bill_no:billNo });

      if (!bill) {
        return res.status(404).json({ error: 'Bill not found' });
      }

      return res.status(200).json(bill);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bills' });
  }
};

export default getAllBills;
