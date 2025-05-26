import Purchase from "../../../models/Purchase.js";

const getPurchaseByBill = async (req, res) => {
  const { billNo } = req.body;

  try {
    const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, message: "Unauthorized: User not found" });
        }
      const bill = await Purchase.findOne({ bill_no:billNo });

      if (!bill) {
        return res.status(404).json({ error: 'Bill not found' });
      }

      return res.status(200).json(bill);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bills' });
  }
};

export default getPurchaseByBill;
