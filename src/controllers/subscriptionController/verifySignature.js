import crypto from "crypto";

export const verifySignature = (paymentId, orderId, signature) => {
  const secret = process.env.RAZORPAY_SECRET_KEY;
  const generatedSignature = crypto
    .createHmac("sha256", secret)
    .update(orderId + "|" + paymentId)
    .digest("hex");
  

  return generatedSignature === signature;
};
