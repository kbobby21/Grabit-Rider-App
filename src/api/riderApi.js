import riderAxios from "./axios";

/*
|--------------------------------------------------------------------------
| RIDER DASHBOARD
|--------------------------------------------------------------------------
*/

const getDashboard = async () => {
  const response = await riderAxios.get("/rider/dashboard");

  return response.data;
};

/*
|--------------------------------------------------------------------------
| RIDER ORDERS
|--------------------------------------------------------------------------
*/

const getOrders = async () => {
  const response = await riderAxios.get("/rider/orders");

  return response.data;
};

/*
|--------------------------------------------------------------------------
| SINGLE ORDER
|--------------------------------------------------------------------------
*/

const getOrder = async (orderId) => {
  const response = await riderAxios.get(`/rider/orders/${orderId}`);

  return response.data;
};

/*
|--------------------------------------------------------------------------
| UPDATE DELIVERY STATUS
|--------------------------------------------------------------------------
*/

const updateOrderStatus = async (orderId, status) => {
  const response = await riderAxios.patch(`/rider/orders/${orderId}/status`, {
    status,
  });

  return response.data;
};

/*
|--------------------------------------------------------------------------
| UPDATE PAYMENT STATUS
|--------------------------------------------------------------------------
|
| Used mainly for COD orders.
|
| Example:
|
| PATCH /rider/orders/123/payment
|
| {
|   payment_status: "paid"
| }
|
|--------------------------------------------------------------------------
*/

const updatePaymentStatus = async (orderId, paymentStatus) => {
  const response = await riderAxios.patch(`/rider/orders/${orderId}/payment`, {
    payment_status: paymentStatus,
  });

  return response.data;
};

/*
|--------------------------------------------------------------------------
| DELIVERY HISTORY
|--------------------------------------------------------------------------
*/

const getHistory = async () => {
  const response = await riderAxios.get("/rider/history");

  return response.data;
};

/*
|--------------------------------------------------------------------------
| RIDER API
|--------------------------------------------------------------------------
*/

const riderApi = {
  getDashboard,
  getOrders,
  getOrder,
  updateOrderStatus,
  updatePaymentStatus,
  getHistory,
};

export default riderApi;
