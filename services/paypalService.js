const paypal = require("@paypal/checkout-server-sdk");
const paypalClient = require("../config/paypalClient");

const createPaypalPayment = async (totalAmount) => {
  const request = new paypal.orders.OrdersCreateRequest();
  request.requestBody({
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
  });

  const order = await paypalClient.client().execute(request);
  return order.result.id;
};

const capturePaypalPayment = async (paymentId) => {
  const request = new paypal.orders.OrdersCaptureRequest(paymentId);
  request.requestBody({});
  const capture = await paypalClient.client().execute(request);
  return capture.result;
};

module.exports = {
  createPaypalPayment,
  capturePaypalPayment,
};
