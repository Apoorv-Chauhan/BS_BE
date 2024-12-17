import Razorpay from "razorpay";
import crypto from "crypto";
import dotenv from "dotenv";
import Payment from '../../models/Payment.js';

dotenv.config();

if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
  throw new Error("Razorpay API keys are missing in environment variables");
}

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});


export const createOrder = async (req, res) => {
  try {
    const { amount, currency, notes, payment_capture = 1 } = req.body;

    if (!amount || !currency) {
      return res.status(400).send("Missing required fields: amount or currency");
    }

    const options = {
      amount: amount * 100, 
      currency,
      receipt: `receipt_${Date.now()}`, 
      notes, 
      payment_capture, 
    };

    const order = await razorpay.orders.create(options);

    if (!order) {
      console.error("Error creating Razorpay order", options);
      return res.status(500).send("Error creating Razorpay order");
    }

    res.status(200).json(order);
  } catch (err) {
    console.error("Error processing payment order:", err.message);
    res.status(500).send("Error processing payment order");
  }
};

//Validate Payment Signature
export const validateOrder = async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  try {
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).send("Missing required fields for validation");
    }
    const order = await razorpay.orders.fetch(razorpay_order_id);
    if (!order) {
      return res.status(400).send("Order not found");
    }

    const { amount: orderAmount } = order; 

    // Generate HMAC
    const sha = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET);
    sha.update(`${razorpay_order_id}|${razorpay_payment_id}`);
    const digest = sha.digest("hex");

    // Compare Digests
    if (digest !== razorpay_signature) {
      return res.status(400).json({ msg: "Transaction is not legitimate!" });
    }

    const payment = new Payment({
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      amount: orderAmount / 100, 
      currency: "INR", 
      status: "success", 
    });

    await payment.save(); 

   // console.log("Payment saved successfully:", payment);
    res.status(200).json({
      msg: "Payment verification successful",
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
    });
  } catch (err) {
    console.error("Error validating payment:", err.message);
    res.status(500).send("Error validating payment");
  }
};
