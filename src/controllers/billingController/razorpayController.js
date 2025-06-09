import Razorpay from 'razorpay';

const razorpay = new Razorpay({
  key_id:process.env.RAZORPAY_KEY_ID,
  key_secret:process.env.RAZORPAY_KEY_SECRET,
});

export const createPaymentLink = async (req, res) => {
  try {
    const { amount, customer_name, customer_email, customer_contact, bill_no } = req.body;

if (!amount || isNaN(amount) || amount <= 0) {
      return res.status(400).json({ success: false, error: "Invalid amount" });
    }


   const razorpayAmount =Math.round( amount* 100 ); 
   console.log("sending amount to Razorpay(paise):", razorpayAmount)
    
   const response = await razorpay.paymentLink.create({
      amount: razorpayAmount, // Convert to paise
      currency: 'INR',
      customer: {
        name: customer_name,
        contact: customer_contact,
        email: customer_email,
      },
      notify: {
        sms: true,
        email: true,
      },
      notes: {
        bill_no: bill_no, // Attach bill number
      },
      
    });

    res.status(200).json({ success: true, payment_link: response.short_url,link_id: response.id });

  } catch (error) {
    console.error("Error creating Razorpay payment link:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};