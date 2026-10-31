import React, { useEffect, useMemo } from "react";

import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Stack,
  Typography,
} from "@mui/material";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import PhoneRoundedIcon from "@mui/icons-material/PhoneRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import ShoppingBagRoundedIcon from "@mui/icons-material/ShoppingBagRounded";

import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";

import {
  fetchRiderOrder,
  updateRiderOrderStatus,
  clearStatusState,
} from "../../redux/slices/riderOrderSlice";

/*
|--------------------------------------------------------------------------
| STATUS
|--------------------------------------------------------------------------
*/

const statusSteps = ["Assigned", "Picked Up", "Out for Delivery", "Delivered"];

const getStatusConfig = (status) => {
  switch (status) {
    case "Assigned":
      return {
        color: "#2563EB",
        background: "#DBEAFE",
      };

    case "Picked Up":
      return {
        color: "#D97706",
        background: "#FEF3C7",
      };

    case "Out for Delivery":
      return {
        color: "#7C3AED",
        background: "#EDE9FE",
      };

    case "Delivered":
      return {
        color: "#15803D",
        background: "#DCFCE7",
      };

    case "Cancelled":
      return {
        color: "#DC2626",
        background: "#FEE2E2",
      };

    default:
      return {
        color: "#6B7280",
        background: "#F3F4F6",
      };
  }
};

/*
|--------------------------------------------------------------------------
| DATE FORMAT
|--------------------------------------------------------------------------
*/

const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/*
|--------------------------------------------------------------------------
| NEXT STATUS
|--------------------------------------------------------------------------
*/

const getNextStatus = (status) => {
  const index = statusSteps.indexOf(status);

  if (index === -1 || index === statusSteps.length - 1) {
    return null;
  }

  return statusSteps[index + 1];
};

/*
|--------------------------------------------------------------------------
| TIMELINE ITEM
|--------------------------------------------------------------------------
*/

const TimelineItem = ({ title, date, completed, active, last }) => {
  return (
    <Stack direction="row" spacing={2}>
      <Stack alignItems="center">
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: completed
              ? "#DCFCE7"
              : active
                ? "#FFE4F0"
                : "#F3F4F6",
            color: completed ? "#22C55E" : active ? "#FF4FA3" : "#9CA3AF",
          }}
        >
          {completed ? (
            <CheckCircleRoundedIcon fontSize="small" />
          ) : (
            <AccessTimeRoundedIcon fontSize="small" />
          )}
        </Box>

        {!last && (
          <Box
            sx={{
              width: 2,
              minHeight: 42,
              backgroundColor: completed ? "#BBF7D0" : "#E5E7EB",
              my: 0.5,
            }}
          />
        )}
      </Stack>

      <Box sx={{ pb: last ? 0 : 1.5 }}>
        <Typography
          fontWeight={700}
          sx={{
            color: completed || active ? "text.primary" : "text.secondary",
          }}
        >
          {title}
        </Typography>

        <Typography variant="body2" color="text.secondary">
          {date || "Not completed"}
        </Typography>
      </Box>
    </Stack>
  );
};

/*
|--------------------------------------------------------------------------
| MAIN COMPONENT
|--------------------------------------------------------------------------
*/

const RiderOrderDetails = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { orderId } = useParams();

  const {
    selectedOrder,
    orderLoading,
    orderError,
    statusUpdating,
    statusError,
    statusSuccess,
  } = useSelector((state) => state.riderOrder || {});

  /*
  |--------------------------------------------------------------------------
  | FETCH ORDER
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (orderId) {
      dispatch(fetchRiderOrder(orderId));
    }

    return () => {
      dispatch(clearStatusState());
    };
  }, [dispatch, orderId]);

  /*
  |--------------------------------------------------------------------------
  | ORDER DATA
  |--------------------------------------------------------------------------
  */

  const order = selectedOrder;

  const deliveryStatus = order?.delivery_status || "Assigned";

  const statusConfig = getStatusConfig(deliveryStatus);

  const nextStatus = useMemo(
    () => getNextStatus(deliveryStatus),
    [deliveryStatus],
  );

  /*
  |--------------------------------------------------------------------------
  | STATUS UPDATE
  |--------------------------------------------------------------------------
  */

  const handleUpdateStatus = () => {
    if (!nextStatus || !orderId) {
      return;
    }

    dispatch(
      updateRiderOrderStatus({
        orderId,
        status: nextStatus,
      }),
    );
  };

  /*
  |--------------------------------------------------------------------------
  | LOADING
  |--------------------------------------------------------------------------
  */

  if (orderLoading) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          background: "#FAFAFC",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Stack alignItems="center" spacing={2}>
          <CircularProgress
            sx={{
              color: "#FF4FA3",
            }}
          />

          <Typography color="text.secondary">
            Loading order details...
          </Typography>
        </Stack>
      </Box>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | ERROR
  |--------------------------------------------------------------------------
  */

  if (orderError || !order) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          background: "#FAFAFC",
          px: 2,
          py: 5,
        }}
      >
        <Box
          sx={{
            maxWidth: 900,
            mx: "auto",
          }}
        >
          <Button
            startIcon={<ArrowBackRoundedIcon />}
            onClick={() => navigate("/rider/orders")}
            sx={{
              color: "text.secondary",
              textTransform: "none",
              fontWeight: 700,
              mb: 3,
            }}
          >
            Back to My Deliveries
          </Button>

          <Alert severity="error">
            {orderError || "Order details not found"}
          </Alert>
        </Box>
      </Box>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | ITEMS
  |--------------------------------------------------------------------------
  */

  const items = order.items || order.order_items || [];

  /*
  |--------------------------------------------------------------------------
  | RENDER
  |--------------------------------------------------------------------------
  */

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "#FAFAFC",
      }}
    >
      <Box
        sx={{
          maxWidth: 1250,
          mx: "auto",
          px: {
            xs: 2,
            sm: 3,
            md: 4,
          },
          py: {
            xs: 3,
            md: 5,
          },
        }}
      >
        {/* =====================================================
            BACK
        ===================================================== */}

        <Button
          startIcon={<ArrowBackRoundedIcon />}
          onClick={() => navigate("/rider/orders")}
          sx={{
            px: 0.5,
            color: "text.secondary",
            textTransform: "none",
            fontWeight: 700,
            mb: 3,
            "&:hover": {
              color: "#FF4FA3",
              backgroundColor: "rgba(255,79,163,0.06)",
            },
          }}
        >
          Back to My Deliveries
        </Button>

        {/* =====================================================
            HEADER
        ===================================================== */}

        <Stack
          direction={{
            xs: "column",
            sm: "row",
          }}
          justifyContent="space-between"
          alignItems={{
            xs: "flex-start",
            sm: "center",
          }}
          spacing={2}
          sx={{ mb: 3 }}
        >
          <Box>
            <Typography
              variant="h4"
              fontWeight={800}
              sx={{
                letterSpacing: "-1px",
              }}
            >
              Order #{order.order_id}
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              Delivery details and order information
            </Typography>
          </Box>

          <Chip
            label={deliveryStatus}
            sx={{
              fontWeight: 700,
              color: statusConfig.color,
              backgroundColor: statusConfig.background,
              borderRadius: 1,
            }}
          />
        </Stack>

        {/* =====================================================
            SUCCESS / ERROR
        ===================================================== */}

        {statusSuccess && (
          <Alert
            severity="success"
            icon={<CheckCircleRoundedIcon />}
            sx={{
              mb: 3,
              borderRadius: 1.5,
            }}
          >
            Delivery status updated successfully.
          </Alert>
        )}

        {statusError && (
          <Alert
            severity="error"
            sx={{
              mb: 3,
              borderRadius: 1.5,
            }}
          >
            {statusError}
          </Alert>
        )}

        {/* =====================================================
            MAIN GRID
        ===================================================== */}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "2fr 1fr",
            },
            gap: 2.5,
          }}
        >
          {/* ===================================================
              LEFT
          =================================================== */}

          <Stack spacing={2.5}>
            {/* CUSTOMER */}

            <Card
              elevation={0}
              sx={{
                borderRadius: 2,
                border: "1px solid rgba(0,0,0,0.06)",
                boxShadow: "0 8px 30px rgba(0,0,0,0.04)",
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={800} sx={{ mb: 2.5 }}>
                  Customer Details
                </Typography>

                <Stack direction="row" spacing={2} alignItems="center">
                  <Avatar
                    sx={{
                      width: 56,
                      height: 56,
                      background: "linear-gradient(135deg, #FF4FA3, #ff75b8)",
                      fontWeight: 700,
                    }}
                  >
                    {(order.customer_name || "C").charAt(0).toUpperCase()}
                  </Avatar>

                  <Box>
                    <Typography fontWeight={800}>
                      {order.customer_name || "Customer"}
                    </Typography>

                    <Stack
                      direction="row"
                      spacing={0.7}
                      alignItems="center"
                      sx={{ mt: 0.4 }}
                    >
                      <PhoneRoundedIcon
                        sx={{
                          fontSize: 17,
                          color: "text.secondary",
                        }}
                      />

                      <Typography variant="body2" color="text.secondary">
                        {order.customer_phone || "-"}
                      </Typography>
                    </Stack>
                  </Box>
                </Stack>
              </CardContent>
            </Card>

            {/* ADDRESS */}

            <Card
              elevation={0}
              sx={{
                borderRadius: 2,
                border: "1px solid rgba(0,0,0,0.06)",
                boxShadow: "0 8px 30px rgba(0,0,0,0.04)",
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={800} sx={{ mb: 2.5 }}>
                  Delivery Address
                </Typography>

                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    backgroundColor: "#FFF9FC",
                    border: "1px solid rgba(255,79,163,0.15)",
                  }}
                >
                  <Stack direction="row" spacing={1.5} alignItems="flex-start">
                    <LocationOnRoundedIcon
                      sx={{
                        color: "#FF4FA3",
                        mt: 0.2,
                      }}
                    />

                    <Box>
                      <Typography fontWeight={700}>
                        Delivery Location
                      </Typography>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          mt: 0.5,
                          lineHeight: 1.6,
                        }}
                      >
                        {order.address || "-"}
                        <br />
                        {order.city || "-"}, {order.state || "-"} -{" "}
                        {order.pincode || "-"}
                      </Typography>
                    </Box>
                  </Stack>
                </Box>

                {order.latitude && order.longitude && (
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<LocationOnRoundedIcon />}
                    sx={{
                      mt: 2,
                      borderRadius: 1,
                      textTransform: "none",
                      fontWeight: 700,
                    }}
                    onClick={() =>
                      window.open(
                        `https://www.google.com/maps/search/?api=1&query=${order.latitude},${order.longitude}`,
                        "_blank",
                      )
                    }
                  >
                    Open in Maps
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* ORDER ITEMS */}

            <Card
              elevation={0}
              sx={{
                borderRadius: 2,
                border: "1px solid rgba(0,0,0,0.06)",
                boxShadow: "0 8px 30px rgba(0,0,0,0.04)",
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1}
                  sx={{ mb: 2.5 }}
                >
                  <ShoppingBagRoundedIcon
                    sx={{
                      color: "#FF4FA3",
                    }}
                  />

                  <Typography variant="h6" fontWeight={800}>
                    Order Items
                  </Typography>
                </Stack>

                {items.length === 0 ? (
                  <Typography color="text.secondary">
                    No item details available.
                  </Typography>
                ) : (
                  <Stack spacing={1.5}>
                    {items.map((item, index) => (
                      <Box
                        key={item.id || item.product_id || index}
                        sx={{
                          p: 1.8,
                          borderRadius: 1.5,
                          backgroundColor: "#FAFAFC",
                        }}
                      >
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          spacing={2}
                        >
                          <Box>
                            <Typography fontWeight={700}>
                              {item.product_name ||
                                item.name ||
                                `Item ${index + 1}`}
                            </Typography>

                            <Typography variant="body2" color="text.secondary">
                              Qty: {item.quantity || 1}
                            </Typography>
                          </Box>

                          <Typography fontWeight={700}>
                            ₹
                            {Number(
                              item.total || item.subtotal || item.price || 0,
                            ).toFixed(2)}
                          </Typography>
                        </Stack>
                      </Box>
                    ))}
                  </Stack>
                )}
              </CardContent>
            </Card>
          </Stack>

          {/* ===================================================
              RIGHT
          =================================================== */}

          <Stack spacing={2.5}>
            {/* STATUS ACTION */}

            <Card
              elevation={0}
              sx={{
                borderRadius: 2,
                border: "1px solid rgba(255,79,163,0.15)",
                boxShadow: "0 8px 30px rgba(0,0,0,0.04)",
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={800} sx={{ mb: 1 }}>
                  Delivery Status
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 2.5 }}
                >
                  Update the delivery as you complete each step.
                </Typography>

                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    backgroundColor: statusConfig.background,
                    mb: 2,
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{
                      color: statusConfig.color,
                    }}
                  >
                    CURRENT STATUS
                  </Typography>

                  <Typography
                    fontWeight={800}
                    sx={{
                      color: statusConfig.color,
                      mt: 0.3,
                    }}
                  >
                    {deliveryStatus}
                  </Typography>
                </Box>

                {nextStatus ? (
                  <Button
                    fullWidth
                    variant="contained"
                    endIcon={
                      statusUpdating ? (
                        <CircularProgress
                          size={18}
                          sx={{
                            color: "#fff",
                          }}
                        />
                      ) : (
                        <ArrowForwardRoundedIcon />
                      )
                    }
                    disabled={statusUpdating}
                    onClick={handleUpdateStatus}
                    sx={{
                      minHeight: 48,
                      borderRadius: 1,
                      textTransform: "none",
                      fontWeight: 800,
                      backgroundColor: "#FF4FA3",
                      "&:hover": {
                        backgroundColor: "#E6328B",
                      },
                    }}
                  >
                    {statusUpdating ? "Updating..." : `Mark as ${nextStatus}`}
                  </Button>
                ) : (
                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 1.5,
                      backgroundColor: "#DCFCE7",
                      color: "#15803D",
                      textAlign: "center",
                    }}
                  >
                    <CheckCircleRoundedIcon />

                    <Typography fontWeight={800}>Delivery Completed</Typography>
                  </Box>
                )}
              </CardContent>
            </Card>

            {/* TIMELINE */}

            <Card
              elevation={0}
              sx={{
                borderRadius: 2,
                border: "1px solid rgba(0,0,0,0.06)",
                boxShadow: "0 8px 30px rgba(0,0,0,0.04)",
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={800} sx={{ mb: 2.5 }}>
                  Delivery Timeline
                </Typography>

                <TimelineItem
                  title="Order Assigned"
                  date={formatDate(order.assigned_at)}
                  completed={Boolean(order.assigned_at)}
                  active={deliveryStatus === "Assigned"}
                  last={false}
                />

                <TimelineItem
                  title="Picked Up"
                  date={formatDate(order.picked_up_at)}
                  completed={Boolean(order.picked_up_at)}
                  active={deliveryStatus === "Picked Up"}
                  last={false}
                />

                <TimelineItem
                  title="Out for Delivery"
                  date={formatDate(
                    order.out_for_delivery_at || order.out_for_delivery,
                  )}
                  completed={Boolean(
                    order.out_for_delivery_at || order.out_for_delivery,
                  )}
                  active={deliveryStatus === "Out for Delivery"}
                  last={false}
                />

                <TimelineItem
                  title="Delivered"
                  date={formatDate(order.delivered_at)}
                  completed={Boolean(order.delivered_at)}
                  active={deliveryStatus === "Delivered"}
                  last
                />
              </CardContent>
            </Card>

            {/* PAYMENT */}

            <Card
              elevation={0}
              sx={{
                borderRadius: 2,
                border: "1px solid rgba(0,0,0,0.06)",
                boxShadow: "0 8px 30px rgba(0,0,0,0.04)",
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  sx={{ mb: 2 }}
                >
                  <PaymentsRoundedIcon
                    sx={{
                      color: "#FF4FA3",
                    }}
                  />

                  <Typography variant="h6" fontWeight={800}>
                    Payment
                  </Typography>
                </Stack>

                <Stack spacing={1.5}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary">
                      Payment Method
                    </Typography>

                    <Typography fontWeight={700}>
                      {order.payment_method || "COD"}
                    </Typography>
                  </Stack>

                  <Divider />

                  <Stack direction="row" justifyContent="space-between">
                    <Typography color="text.secondary">Order Total</Typography>

                    <Typography
                      variant="h6"
                      fontWeight={800}
                      sx={{
                        color: "#FF4FA3",
                      }}
                    >
                      ₹{Number(order.total || 0).toFixed(2)}
                    </Typography>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
};

export default RiderOrderDetails;
