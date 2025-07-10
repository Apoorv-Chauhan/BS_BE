import Razorpay from "razorpay";
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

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
    res.json(order)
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

export const createRazorpayPaymentLink=async (req,res)=>{
  const { customer_name, customer_email, customer_contact, billAmount } = req.body;
  try {
    const razorpayPaymentLink = await razorpay.paymentLink.create(
      {
        amount: billAmount*100,
        currency: "INR",
        description: "For bill payment",
        customer: {
          name: customer_name,
          email: customer_email,
          contact: customer_contact,
        },
        notify: {
          sms: true,
          email: true,
        },
        reminder_enable: true,
      }
    );
    const {
      id: link_id,
      short_url,
      status,
      amount,
      currency,
      customer,
      created_at,
      expire_by,
    } = razorpayPaymentLink
    
    return res
      .status(200)
      .json({
        link_id,
        short_url,
        status,
        amount,
        currency,
        customer_name: customer.name,
        customer_email: customer.email,
        customer_contact: customer.contact,
        created_at,
        expire_by,
      });
  } catch (error) {
    console.log(error);
    return res.status(500).json("Internal Server Error")
    
  }
}

export const fetchRazorpayPaymentLink = async (req, res) => {
  try {
    const fetchPaymentLink =await razorpay.paymentLink.all()
    return res
      .status(200)
      .json(( fetchPaymentLink).payment_links);
  } catch (error) {
    console.log(error);
    return res.status(500).json("Internal Server Error");
  }
};

export const fetchRazorpayPaymentLinkById = async (req, res) => {
  const {razorpayPaymentId}=req.body
  try {
    const fetchPaymentLink = await razorpay.paymentLink.fetch(razorpayPaymentId);
    return res.status(200).json((fetchPaymentLink));
  } catch (error) {
    console.log(error);
    return res.status(500).json("Internal Server Error");
  }
};

export const resendRazorpayPaymentLink = async (req, res) => {
  const { razorpayPaymentId,medium } = req.body;
  try {
    const resend = await razorpay.paymentLink.notifyBy(razorpayPaymentId, medium);
    return res.status(200).json((resend).success)
  } catch (error) {
    console.log(error);
    return res.status(500).json("Internal Server Error");
  }
};

export const cancelRazorpayPaymentLink = async (req, res) => {
  const { razorpayPaymentId} = req.body;
  try {
    const cancelPaymentLink = await razorpay.paymentLink.cancel(razorpayPaymentId);
    return res.status(200).json(cancelPaymentLink);
  } catch (error) {
    console.log(error);
    return res.status(500).json("Internal Server Error");
  }
};

export const createDynamicQRCode = async (req, res) => {
  const { name, description } = req.body;
  try {
    const createDynamicQR = await razorpay.qrCode.create({
      type: "upi_qr",
      name: name,
      usage: "multiple_use",
      fixed_amount: false,
      description: description,
    });
    return res.status(200).json(createDynamicQR);
  } catch (error) {
    console.log(error);
    return res.status(500).json("Internal Server Error");
  }
};

export const createStaticQRCode = async (req, res) => {
  const { name, description, amount, customer_id } = req.body;
  try {
    const createStaticQR = await razorpay.qrCode.create({
      type: "upi_qr",
      name: name,
      usage: "single_use",
      fixed_amount: true,
      payment_amount: amount * 100,
      description: description,
      // customer_id: customer_id,
    });
    return res.status(200).json(createStaticQR);
  } catch (error) {
    console.log(error);
    return res.status(500).json("Internal Server Error");
  }
};

export const fetchAllQRCode = async (req, res) => {
  try {
    const fetchAllQR = await razorpay.qrCode.all();
    return res.status(200).json(fetchAllQR);
  } catch (error) {
    console.log(error);
    return res.status(500).json("Internal Server Error");
  }
};