import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import riderApi from "../../api/riderApi";

/*
|--------------------------------------------------------------------------
| DASHBOARD
|--------------------------------------------------------------------------
*/

export const fetchRiderDashboard = createAsyncThunk(
  "riderOrder/fetchDashboard",

  async (_, { rejectWithValue }) => {
    try {
      const data = await riderApi.getDashboard();

      if (!data.success) {
        return rejectWithValue(data.message || "Failed to load dashboard");
      }

      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to load dashboard",
      );
    }
  },
);

/*
|--------------------------------------------------------------------------
| ORDERS
|--------------------------------------------------------------------------
*/

export const fetchRiderOrders = createAsyncThunk(
  "riderOrder/fetchOrders",

  async (_, { rejectWithValue }) => {
    try {
      const data = await riderApi.getOrders();

      if (!data.success) {
        return rejectWithValue(data.message || "Failed to load orders");
      }

      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to load orders",
      );
    }
  },
);

/*
|--------------------------------------------------------------------------
| SINGLE ORDER
|--------------------------------------------------------------------------
*/

export const fetchRiderOrder = createAsyncThunk(
  "riderOrder/fetchOrder",

  async (orderId, { rejectWithValue }) => {
    try {
      const data = await riderApi.getOrder(orderId);

      if (!data.success) {
        return rejectWithValue(data.message || "Failed to load order");
      }

      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to load order",
      );
    }
  },
);

/*
|--------------------------------------------------------------------------
| UPDATE STATUS
|--------------------------------------------------------------------------
*/

export const updateRiderOrderStatus = createAsyncThunk(
  "riderOrder/updateStatus",

  async ({ orderId, status }, { rejectWithValue }) => {
    try {
      const data = await riderApi.updateOrderStatus(orderId, status);

      if (!data.success) {
        return rejectWithValue(
          data.message || "Failed to update delivery status",
        );
      }

      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to update delivery status",
      );
    }
  },
);

/*
|--------------------------------------------------------------------------
| HISTORY
|--------------------------------------------------------------------------
*/

export const fetchRiderHistory = createAsyncThunk(
  "riderOrder/fetchHistory",

  async (_, { rejectWithValue }) => {
    try {
      const data = await riderApi.getHistory();

      if (!data.success) {
        return rejectWithValue(data.message || "Failed to load history");
      }

      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Failed to load history",
      );
    }
  },
);

/*
|--------------------------------------------------------------------------
| INITIAL STATE
|--------------------------------------------------------------------------
*/

const initialState = {
  dashboard: null,

  orders: [],

  selectedOrder: null,

  history: [],

  dashboardLoading: false,
  ordersLoading: false,
  orderLoading: false,
  statusUpdating: false,
  historyLoading: false,

  dashboardError: null,
  ordersError: null,
  orderError: null,
  statusError: null,
  historyError: null,

  statusSuccess: false,
};

/*
|--------------------------------------------------------------------------
| SLICE
|--------------------------------------------------------------------------
*/

const riderOrderSlice = createSlice({
  name: "riderOrder",

  initialState,

  reducers: {
    clearSelectedOrder: (state) => {
      state.selectedOrder = null;
      state.orderError = null;
    },

    clearStatusState: (state) => {
      state.statusError = null;
      state.statusSuccess = false;
    },
  },

  extraReducers: (builder) => {
    /*
    |--------------------------------------------------------------------------
    | DASHBOARD
    |--------------------------------------------------------------------------
    */

    builder
      .addCase(fetchRiderDashboard.pending, (state) => {
        state.dashboardLoading = true;
        state.dashboardError = null;
      })

      .addCase(fetchRiderDashboard.fulfilled, (state, action) => {
        state.dashboardLoading = false;
        state.dashboard = action.payload.dashboard;
      })

      .addCase(fetchRiderDashboard.rejected, (state, action) => {
        state.dashboardLoading = false;
        state.dashboardError = action.payload || "Failed to load dashboard";
      });

    /*
    |--------------------------------------------------------------------------
    | ORDERS
    |--------------------------------------------------------------------------
    */

    builder
      .addCase(fetchRiderOrders.pending, (state) => {
        state.ordersLoading = true;
        state.ordersError = null;
      })

      .addCase(fetchRiderOrders.fulfilled, (state, action) => {
        state.ordersLoading = false;
        state.orders = action.payload.orders || [];
      })

      .addCase(fetchRiderOrders.rejected, (state, action) => {
        state.ordersLoading = false;
        state.ordersError = action.payload || "Failed to load orders";
      });

    /*
    |--------------------------------------------------------------------------
    | SINGLE ORDER
    |--------------------------------------------------------------------------
    */

    builder
      .addCase(fetchRiderOrder.pending, (state) => {
        state.orderLoading = true;
        state.orderError = null;
      })

      .addCase(fetchRiderOrder.fulfilled, (state, action) => {
        state.orderLoading = false;
        state.selectedOrder = action.payload.order;
      })

      .addCase(fetchRiderOrder.rejected, (state, action) => {
        state.orderLoading = false;
        state.orderError = action.payload || "Failed to load order";
      });

    /*
    |--------------------------------------------------------------------------
    | UPDATE STATUS
    |--------------------------------------------------------------------------
    */

    builder
      .addCase(updateRiderOrderStatus.pending, (state) => {
        state.statusUpdating = true;
        state.statusError = null;
        state.statusSuccess = false;
      })

      .addCase(updateRiderOrderStatus.fulfilled, (state, action) => {
        state.statusUpdating = false;
        state.statusSuccess = true;

        const updatedDelivery = action.payload.delivery;

        /*
         * Update selected order
         */

        if (state.selectedOrder && updatedDelivery) {
          state.selectedOrder.delivery_status = updatedDelivery.status;

          state.selectedOrder.assigned_at = updatedDelivery.assigned_at;

          state.selectedOrder.picked_up_at = updatedDelivery.picked_up_at;

          state.selectedOrder.delivered_at = updatedDelivery.delivered_at;
        }

        /*
         * Update order in list
         */

        const index = state.orders.findIndex(
          (order) =>
            Number(order.order_id) === Number(updatedDelivery?.order_id),
        );

        if (index !== -1) {
          state.orders[index].delivery_status = updatedDelivery.status;

          state.orders[index].picked_up_at = updatedDelivery.picked_up_at;

          state.orders[index].delivered_at = updatedDelivery.delivered_at;
        }
      })

      .addCase(updateRiderOrderStatus.rejected, (state, action) => {
        state.statusUpdating = false;
        state.statusError = action.payload || "Failed to update status";
      });

    /*
    |--------------------------------------------------------------------------
    | HISTORY
    |--------------------------------------------------------------------------
    */

    builder
      .addCase(fetchRiderHistory.pending, (state) => {
        state.historyLoading = true;
        state.historyError = null;
      })

      .addCase(fetchRiderHistory.fulfilled, (state, action) => {
        state.historyLoading = false;
        state.history = action.payload.orders || [];
      })

      .addCase(fetchRiderHistory.rejected, (state, action) => {
        state.historyLoading = false;
        state.historyError = action.payload || "Failed to load history";
      });
  },
});

export const { clearSelectedOrder, clearStatusState } = riderOrderSlice.actions;

export default riderOrderSlice.reducer;
