import Razorpay from "razorpay";


export const createOrder = async (req, res) => {
  
  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
  const options={
    amount:req.body.amount,
    currency:req.body.currency,
    receipt:"receipt#1",
    payment_capture:1
  }

  try {
    const order=await razorpay.orders.create(options)

    // res.json({
    //   order_id:response.id,
    //   currency:response.currency,
    //   amount:response.amount
    // })
    res.json(order)


    // const { amount, customer_name, customer_email, customer_contact, bill_no } =
    //   req.body;

    // if (!amount || isNaN(amount) || amount <= 0) {
    //   return res.status(400).json({ success: false, error: "Invalid amount" });
    // }

    // const razorpayAmount = Math.round(amount * 100);
    // console.log("sending amount to Razorpay(paise):", razorpayAmount);

    // const response = await razorpay.paymentLink.create({
    //   amount: razorpayAmount, // Convert to paise
    //   currency: "INR",
    //   customer: {
    //     name: customer_name,
    //     contact: customer_contact,
    //     email: customer_email,
    //   },
    //   notify: {
    //     sms: true,
    //     email: true,
    //   },
    //   notes: {
    //     bill_no: bill_no, // Attach bill number
    //   },
    // });

    // res
    //   .status(200)
    //   .json({
    //     success: true,
    //     payment_link: response.short_url,
    //     link_id: response.id,
    //   });
  } catch (error) {
    console.error("Error creating Razorpay order link:", error);
    res.status(500).json({ success: false, error: error.message });
  }
};

export const validatePayment= async (req,res)=>{
  const {razorpay_order_id,razorpay_payment_id,razorpay_signature}=req.body;

  try {
    const sha=crypto.createHmac
  } catch (error) {
    console.error("Error creating Razorpay payment link:", error);
    res.status(500).json({ success: false, error: error.message });
  }

}
export const fetchPayment= async (req,res)=>{
  const {paymentId}=req.params;
  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
  try {
    const payment=await razorpay.payments.fetch(paymentId)
    if(!payment){
      return res.json(5).json("Error at razorpay fetching")
    }
    res.json({
      status:payment.status,
      method:payment.method,
      amount:payment.amount,
      currency:payment.currency
    })
  } catch (error) {
    console.error("Error creating Razorpay payment link:", error);
    res.status(500).json({ success: false, error: error.message });
  }

}
