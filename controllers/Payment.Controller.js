const axios = require("axios");
const generateAccessToken = require("../config/paypalClient");

const PAYPAL_API = "https://api-m.sandbox.paypal.com"; // use live endpoint for production

const createPaypalPayment = async (totalAmount) => {
  const accessToken = await generateAccessToken();

  const response = await axios.post(
    `${PAYPAL_API}/v2/checkout/orders`,
    {
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: {
            currency_code: "USD",
            value: totalAmount,
          },
        },
      ],
      application_context: {
        return_url: "https://your-site.com/return",
        cancel_url: "https://your-site.com/cancel",
      },
    },
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data.id; // PayPal order ID
};

const capturePaypalPayment = async (orderId) => {
  const accessToken = await generateAccessToken();

  const response = await axios.post(
    `${PAYPAL_API}/v2/checkout/orders/${orderId}/capture`,
    {},
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data; // captured payment details
};

module.exports = {
  createPaypalPayment,
  capturePaypalPayment,
};
