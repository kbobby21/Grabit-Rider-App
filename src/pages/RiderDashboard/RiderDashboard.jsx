import React, { useEffect, useMemo, useRef, useState } from "react";

import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  IconButton,
  Paper,
  Stack,
  Typography,
} from "@mui/material";

import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CurrencyRupeeRoundedIcon from "@mui/icons-material/CurrencyRupeeRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import PhoneRoundedIcon from "@mui/icons-material/PhoneRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import NotificationsRoundedIcon from "@mui/icons-material/NotificationsRounded";

import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { logoutRider } from "../../redux/slices/riderAuthSlice";

import {
  fetchRiderDashboard,
  fetchRiderOrders,
} from "../../redux/slices/riderOrderSlice";

/*
|--------------------------------------------------------------------------
| STAT CARD
|--------------------------------------------------------------------------
*/

const StatCard = ({ icon, title, value, subtitle, onClick }) => {
  return (
    <Card
      elevation={0}
      onClick={onClick}
      sx={{
        height: "100%",
        borderRadius: 1,
        border: "1px solid rgba(0,0,0,0.06)",
        boxShadow: "0 8px 30px rgba(0,0,0,0.04)",
        cursor: onClick ? "pointer" : "default",
        transition: "all 0.2s ease",

        "&:hover": onClick
          ? {
              transform: "translateY(-3px)",
              boxShadow: "0 12px 35px rgba(0,0,0,0.08)",
              borderColor: "rgba(233, 67, 144, 0.79)",
            }
          : {},
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Stack
          direction="row"
          alignItems="flex-start"
          justifyContent="space-between"
          spacing={1}
        >
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              {title}
            </Typography>

            <Typography
              variant="h5"
              fontWeight={800}
              sx={{
                letterSpacing: "-1px",
              }}
            >
              {value}
            </Typography>

            {subtitle && (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                  display: "block",
                  mt: 0.7,
                }}
              >
                {subtitle}
              </Typography>
            )}
          </Box>

          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(255,79,163,0.10)",
              color: "#FF4FA3",
              flexShrink: 0,
            }}
          >
            {icon}
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

/*
|--------------------------------------------------------------------------
| RIDER DASHBOARD
|--------------------------------------------------------------------------
*/

const RiderDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  /*
  |--------------------------------------------------------------------------
  | NOTIFICATION STATE
  |--------------------------------------------------------------------------
  */

  const [orderNotification, setOrderNotification] = useState(null);
  const [notificationOpen, setNotificationOpen] = useState(false);

  const knownOrderIdsRef = useRef(new Set());
  const firstOrderLoadRef = useRef(true);
  const notificationTimerRef = useRef(null);

  /*
  |--------------------------------------------------------------------------
  | AUTH STATE
  |--------------------------------------------------------------------------
  */

  const rider = useSelector((state) => state.riderAuth?.rider);

  /*
  |--------------------------------------------------------------------------
  | RIDER ORDER STATE
  |--------------------------------------------------------------------------
  */

  const {
    dashboard = null,
    orders = [],
    dashboardLoading = false,
    ordersLoading = false,
    dashboardError = null,
    ordersError = null,
  } = useSelector((state) => state.riderOrder || {});

  /*
  |--------------------------------------------------------------------------
  | RIDER DETAILS
  |--------------------------------------------------------------------------
  */

  const riderName = rider?.name || "Rider";

  const riderPhone = rider?.phone || rider?.mobile || "";

  /*
  |--------------------------------------------------------------------------
  | FETCH DASHBOARD
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    dispatch(fetchRiderDashboard());
  }, [dispatch]);

  /*
  |--------------------------------------------------------------------------
  | FETCH ORDERS + POLLING
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    dispatch(fetchRiderOrders());

    const interval = setInterval(() => {
      dispatch(fetchRiderOrders());
    }, 10000);

    return () => {
      clearInterval(interval);
    };
  }, [dispatch]);

  /*
  |--------------------------------------------------------------------------
  | NEW ORDER NOTIFICATION
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (!orders || orders.length === 0) {
      return;
    }

    const currentOrderIds = new Set(
      orders.map((order) => String(order.order_id)),
    );

    /*
    |--------------------------------------------------------------------------
    | FIRST LOAD
    |--------------------------------------------------------------------------
    |
    | Existing orders should not trigger notification.
    |
    */

    if (firstOrderLoadRef.current) {
      knownOrderIdsRef.current = currentOrderIds;
      firstOrderLoadRef.current = false;
      return;
    }

    /*
    |--------------------------------------------------------------------------
    | FIND NEW ORDER
    |--------------------------------------------------------------------------
    */

    const newOrder = orders.find(
      (order) => !knownOrderIdsRef.current.has(String(order.order_id)),
    );

    if (newOrder) {
      setOrderNotification(newOrder);
      setNotificationOpen(true);

      /*
      |--------------------------------------------------------------------------
      | CLEAR PREVIOUS TIMER
      |--------------------------------------------------------------------------
      */

      if (notificationTimerRef.current) {
        clearTimeout(notificationTimerRef.current);
      }

      /*
      |--------------------------------------------------------------------------
      | AUTO HIDE AFTER 10 SECONDS
      |--------------------------------------------------------------------------
      */

      notificationTimerRef.current = setTimeout(() => {
        setNotificationOpen(false);
      }, 10000);
    }

    knownOrderIdsRef.current = currentOrderIds;
  }, [orders]);

  /*
  |--------------------------------------------------------------------------
  | CLEANUP NOTIFICATION TIMER
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    return () => {
      if (notificationTimerRef.current) {
        clearTimeout(notificationTimerRef.current);
      }
    };
  }, []);

  /*
  |--------------------------------------------------------------------------
  | OPEN NOTIFICATION
  |--------------------------------------------------------------------------
  */

  const handleNotificationClick = () => {
    if (!orderNotification) {
      return;
    }

    setNotificationOpen(false);

    navigate(`/rider/orders/${orderNotification.order_id}`);
  };

  /*
  |--------------------------------------------------------------------------
  | LOGOUT
  |--------------------------------------------------------------------------
  */

  const handleLogout = () => {
    dispatch(logoutRider());

    navigate("/rider/login", {
      replace: true,
    });
  };

  /*
  |--------------------------------------------------------------------------
  | ACTIVE STATUSES
  |--------------------------------------------------------------------------
  */

  const activeStatuses = ["Assigned", "Picked Up", "Out for Delivery"];

  /*
  |--------------------------------------------------------------------------
  | PENDING ORDERS
  |--------------------------------------------------------------------------
  */

  const pendingOrders = useMemo(() => {
    return orders.filter((order) =>
      activeStatuses.includes(order.delivery_status),
    );
  }, [orders]);

  /*
  |--------------------------------------------------------------------------
  | TODAY
  |--------------------------------------------------------------------------
  */

  const today = new Date();

  /*
  |--------------------------------------------------------------------------
  | TODAY ORDERS
  |--------------------------------------------------------------------------
  */

  const todayOrders = useMemo(() => {
    return orders.filter((order) => {
      if (!order.assigned_at) {
        return false;
      }

      const date = new Date(order.assigned_at);

      if (Number.isNaN(date.getTime())) {
        return false;
      }

      return (
        date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear()
      );
    });
  }, [orders, today]);

  /*
  |--------------------------------------------------------------------------
  | TODAY COMPLETED
  |--------------------------------------------------------------------------
  */

  const todayCompletedOrders = useMemo(() => {
    return todayOrders.filter((order) => order.delivery_status === "Delivered");
  }, [todayOrders]);

  /*
  |--------------------------------------------------------------------------
  | TODAY EARNINGS
  |--------------------------------------------------------------------------
  */

  const todayEarnings = useMemo(() => {
    return todayCompletedOrders.reduce((total, order) => {
      return total + Number(order.delivery_fee || 0);
    }, 0);
  }, [todayCompletedOrders]);

  /*
  |--------------------------------------------------------------------------
  | ACTIVE ORDER
  |--------------------------------------------------------------------------
  */

  const activeOrder = useMemo(() => {
    return (
      orders.find((order) => activeStatuses.includes(order.delivery_status)) ||
      null
    );
  }, [orders]);

  /*
  |--------------------------------------------------------------------------
  | OPEN GOOGLE MAPS
  |--------------------------------------------------------------------------
  */

  const handleOpenMaps = () => {
    if (!activeOrder) {
      return;
    }

    const address = [
      activeOrder.address,
      activeOrder.city,
      activeOrder.state,
      activeOrder.pincode,
    ]
      .filter(Boolean)
      .join(", ");

    if (!address) {
      return;
    }

    const mapsUrl =
      `https://www.google.com/maps/search/?api=1&query=` +
      encodeURIComponent(address);

    window.open(mapsUrl, "_blank", "noopener,noreferrer");
  };

  /*
  |--------------------------------------------------------------------------
  | CALL CUSTOMER
  |--------------------------------------------------------------------------
  */

  const handleCallCustomer = () => {
    if (!activeOrder?.customer_phone) {
      return;
    }

    window.location.href = `tel:${activeOrder.customer_phone}`;
  };

  /*
  |--------------------------------------------------------------------------
  | LOADING
  |--------------------------------------------------------------------------
  */

  const loading = ordersLoading || dashboardLoading;

  /*
  |--------------------------------------------------------------------------
  | ERROR
  |--------------------------------------------------------------------------
  */

  const error = ordersError || dashboardError;

  /*
  |--------------------------------------------------------------------------
  | DASHBOARD VALUES
  |--------------------------------------------------------------------------
  */

  const dashboardData = dashboard || {};

  const assignedCount =
    dashboardData.assigned_orders ??
    dashboardData.assignedOrders ??
    todayOrders.length;

  const pendingCount =
    dashboardData.pending_orders ??
    dashboardData.pendingOrders ??
    pendingOrders.length;

  const completedCount =
    dashboardData.completed_orders ??
    dashboardData.completedOrders ??
    todayCompletedOrders.length;

  const earnings =
    dashboardData.today_earnings ??
    dashboardData.todayEarnings ??
    todayEarnings;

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
      {/* =====================================================
          NEW ORDER NOTIFICATION
      ===================================================== */}

      {notificationOpen && orderNotification && (
        <Box
          onClick={handleNotificationClick}
          sx={{
            position: "fixed",
            top: 82,
            right: {
              xs: 12,
              sm: 24,
            },
            width: {
              xs: "calc(100% - 24px)",
              sm: 390,
            },
            zIndex: 9999,
            cursor: "pointer",
            animation: "notificationSlideIn 0.35s ease",

            "@keyframes notificationSlideIn": {
              from: {
                opacity: 0,
                transform: "translateY(-15px) scale(0.97)",
              },
              to: {
                opacity: 1,
                transform: "translateY(0) scale(1)",
              },
            },
          }}
        >
          <Paper
            elevation={0}
            sx={{
              p: 2,
              borderRadius: 3,
              background: "linear-gradient(135deg, #ffffff 0%, #fff5fa 100%)",
              border: "1px solid rgba(255,79,163,0.18)",
              boxShadow:
                "0 20px 55px rgba(0,0,0,0.14), 0 5px 20px rgba(255,79,163,0.12)",
            }}
          >
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  color: "#fff",
                  background: "linear-gradient(135deg, #FF4FA3, #FF75B8)",
                  boxShadow: "0 8px 20px rgba(255,79,163,0.25)",
                }}
              >
                <NotificationsRoundedIcon />
              </Box>

              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography
                  variant="caption"
                  sx={{
                    color: "#FF4FA3",
                    fontWeight: 800,
                    textTransform: "uppercase",
                    letterSpacing: "0.6px",
                  }}
                >
                  New Delivery
                </Typography>

                <Typography
                  fontWeight={800}
                  sx={{
                    mt: 0.2,
                    fontSize: "0.98rem",
                  }}
                >
                  New order received
                </Typography>

                <Typography variant="body2" color="text.secondary" noWrap>
                  Order #{orderNotification.order_id} • Tap to view
                </Typography>
              </Box>

              <ArrowForwardRoundedIcon
                sx={{
                  color: "#FF4FA3",
                  flexShrink: 0,
                }}
              />
            </Stack>
          </Paper>
        </Box>
      )}

      {/* =====================================================
          TOP BAR
      ===================================================== */}

      <Paper
        elevation={0}
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          borderRadius: 0,
          borderBottom: "1px solid rgba(0,0,0,0.06)",
          backgroundColor: "rgba(255,255,255,0.94)",
          backdropFilter: "blur(14px)",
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
            py: 1.5,
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
          >
            {/* BRAND */}

            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Box
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "linear-gradient(135deg, #FF4FA3, #ff75b8)",
                  color: "#fff",
                  boxShadow: "0 7px 18px rgba(255,79,163,0.25)",
                }}
              >
                <LocalShippingRoundedIcon />
              </Box>

              <Box>
                <Typography
                  fontWeight={1500}
                  sx={{
                    lineHeight: 1,
                    fontSize: "1.5rem",
                  }}
                >
                  Grabit
                </Typography>

                <Typography variant="caption" color="text.secondary">
                  Rider Panel
                </Typography>
              </Box>
            </Stack>

            {/* RIDER HEADER */}

            <Stack direction="row" alignItems="center" spacing={2}>
              <Box
                sx={{
                  display: {
                    xs: "none",
                    sm: "block",
                  },
                  textAlign: "right",
                }}
              >
                <Typography variant="body2" fontWeight={700}>
                  {riderName}
                </Typography>

                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="flex-end"
                  spacing={1}
                >
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: "50%",
                      backgroundColor: "#22C55E",
                    }}
                  />

                  <Typography variant="caption" color="text.secondary">
                    Online
                  </Typography>
                </Stack>
              </Box>

              {/* NOTIFICATION ICON */}

              <IconButton
                onClick={handleNotificationClick}
                title="New Orders"
                sx={{
                  width: 44,
                  height: 44,
                  color: "#FF4FA3",
                  backgroundColor: "rgba(255,79,163,0.08)",
                  position: "relative",

                  "&:hover": {
                    backgroundColor: "rgba(255,79,163,0.14)",
                  },
                }}
              >
                <NotificationsRoundedIcon />

                {notificationOpen && (
                  <Box
                    sx={{
                      position: "absolute",
                      top: 7,
                      right: 7,
                      width: 9,
                      height: 9,
                      borderRadius: "50%",
                      backgroundColor: "#FF1744",
                      border: "2px solid white",
                    }}
                  />
                )}
              </IconButton>

              {/* PROFILE AVATAR */}

              <Avatar
                onClick={() => navigate("/rider/profile")}
                title="My Profile"
                sx={{
                  width: 42,
                  height: 42,
                  background: "linear-gradient(135deg, #FF4FA3, #ff75b8)",
                  fontWeight: 700,
                  cursor: "pointer",
                  transition: "0.2s",

                  "&:hover": {
                    transform: "scale(1.05)",
                    boxShadow: "0 6px 18px rgba(255,79,163,0.25)",
                  },
                }}
              >
                {riderName.charAt(0).toUpperCase()}
              </Avatar>

              {/* PROFILE */}

              <IconButton
                onClick={() => navigate("/rider/profile")}
                title="My Profile"
                sx={{
                  color: "text.secondary",
                  display: {
                    xs: "none",
                    sm: "flex",
                  },
                }}
              >
                <PersonRoundedIcon />
              </IconButton>

              {/* LOGOUT */}

              <IconButton
                onClick={handleLogout}
                title="Logout"
                sx={{
                  color: "text.secondary",
                }}
              >
                <LogoutRoundedIcon />
              </IconButton>
            </Stack>
          </Stack>
        </Box>
      </Paper>

      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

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
        {/* WELCOME */}

        <Stack
          direction={{
            xs: "column",
            sm: "row",
          }}
          alignItems={{
            xs: "flex-start",
            sm: "center",
          }}
          justifyContent="space-between"
          spacing={2}
          sx={{
            mb: 4,
          }}
        >
          <Box>
            <Typography
              variant="h4"
              fontWeight={800}
              sx={{
                letterSpacing: "-1px",
                mb: 0.5,
              }}
            >
              Good day, {riderName.split(" ")[0]} 👋
            </Typography>

            <Typography color="text.secondary">
              Here's your delivery overview for today.
            </Typography>
          </Box>

          <Chip
            icon={<CheckCircleRoundedIcon />}
            label="You're Online"
            sx={{
              px: 1,
              py: 2.5,
              borderRadius: 1,
              fontWeight: 700,
              color: "#15803D",
              backgroundColor: "#DCFCE7",

              "& .MuiChip-icon": {
                color: "#22C55E",
              },
            }}
          />
        </Stack>

        {/* ERROR */}

        {error && (
          <Box
            sx={{
              mb: 3,
              p: 2,
              borderRadius: 1,
              border: "1px solid #FECACA",
              backgroundColor: "#FEF2F2",
            }}
          >
            <Typography color="error" fontWeight={600}>
              {error}
            </Typography>
          </Box>
        )}

        {/* STATS */}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(4, 1fr)",
            },
            gap: 2,
            mb: 4,
          }}
        >
          <StatCard
            icon={<LocalShippingRoundedIcon />}
            title="Assigned Orders"
            value={loading ? "..." : assignedCount}
            subtitle="Today's assignments"
            onClick={() => navigate("/rider/orders?filter=assigned")}
          />

          <StatCard
            icon={<AccessTimeRoundedIcon />}
            title="Pending"
            value={loading ? "..." : pendingCount}
            subtitle="Waiting for delivery"
            onClick={() => navigate("/rider/orders?filter=pending")}
          />

          <StatCard
            icon={<CheckCircleRoundedIcon />}
            title="Completed"
            value={loading ? "..." : completedCount}
            subtitle="Delivered today"
            onClick={() => navigate("/rider/history")}
          />

          <StatCard
            icon={<CurrencyRupeeRoundedIcon />}
            title="Today's Earnings"
            value={loading ? "..." : `₹${Number(earnings || 0).toFixed(0)}`}
            subtitle="Delivery earnings"
            onClick={() => navigate("/rider/history?filter=today")}
          />
        </Box>

        {/* CURRENT DELIVERY */}

        <Card
          elevation={0}
          sx={{
            borderRadius: 1,
            border: "1px solid rgba(0,0,0,0.06)",
            boxShadow: "0 8px 30px rgba(0,0,0,0.04)",
            mb: 4,
          }}
        >
          <CardContent
            sx={{
              p: {
                xs: 2,
                sm: 3,
              },
            }}
          >
            {/* HEADER */}

            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{
                mb: 2.5,
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    width: 46,
                    height: 46,
                    borderRadius: 1.5,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "rgba(255,79,163,0.10)",
                    color: "#FF4FA3",
                  }}
                >
                  <LocalShippingRoundedIcon />
                </Box>

                <Box>
                  <Typography variant="h6" fontWeight={800}>
                    Current Delivery
                  </Typography>

                  <Typography variant="body2" color="text.secondary">
                    Your active delivery
                  </Typography>
                </Box>
              </Stack>

              <Chip
                icon={<CheckCircleRoundedIcon />}
                label={
                  activeOrder
                    ? activeOrder.delivery_status || "Active"
                    : "No Active Order"
                }
                size="small"
                sx={{
                  fontWeight: 1000,
                  borderRadius: 1,
                  color: activeOrder ? "#15803D" : "text.secondary",
                  backgroundColor: activeOrder ? "#DCFCE7" : "rgba(0,0,0,0.05)",

                  "& .MuiChip-icon": {
                    color: activeOrder ? "#22C55E" : "text.secondary",
                  },
                }}
              />
            </Stack>

            {/* LOADING */}

            {loading ? (
              <Box
                sx={{
                  py: 6,
                  textAlign: "center",
                }}
              >
                <LocalShippingRoundedIcon
                  sx={{
                    fontSize: 40,
                    color: "#FF4FA3",
                    mb: 1,
                  }}
                />

                <Typography fontWeight={700}>Loading deliveries...</Typography>

                <Typography variant="body2" color="text.secondary">
                  Please wait.
                </Typography>
              </Box>
            ) : ordersError ? (
              <Box
                sx={{
                  borderRadius: 1,
                  border: "1px solid #FECACA",
                  backgroundColor: "#FEF2F2",
                  p: 3,
                }}
              >
                <Typography color="error">{ordersError}</Typography>
              </Box>
            ) : activeOrder ? (
              <Box
                sx={{
                  borderRadius: 1.5,
                  border: "1px solid rgba(255,79,163,0.18)",
                  backgroundColor: "#FFF9FC",
                  p: {
                    xs: 2,
                    sm: 2.5,
                  },
                }}
              >
                {/* ORDER + STATUS */}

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
                  spacing={1.5}
                  sx={{
                    mb: 2,
                  }}
                >
                  <Box>
                    <Typography variant="caption" color="text.secondary">
                      Order
                    </Typography>

                    <Typography variant="h6" fontWeight={800}>
                      #{activeOrder.order_id}
                    </Typography>
                  </Box>

                  <Chip
                    icon={<CheckCircleRoundedIcon />}
                    label={activeOrder.delivery_status || "Assigned"}
                    size="small"
                    sx={{
                      fontWeight: 700,
                      color: "#15803D",
                      backgroundColor: "#DCFCE7",

                      "& .MuiChip-icon": {
                        color: "#22c55e",
                      },
                    }}
                  />
                </Stack>

                <Divider sx={{ mb: 2.5 }} />

                {/* CUSTOMER */}

                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  spacing={2}
                  sx={{
                    mb: 2.5,
                  }}
                >
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Avatar
                      sx={{
                        width: 46,
                        height: 46,
                        backgroundColor: "#FFE4F0",
                        color: "#FF4FA3",
                        fontWeight: 700,
                      }}
                    >
                      {(activeOrder.customer_name || "C")
                        .charAt(0)
                        .toUpperCase()}
                    </Avatar>

                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Customer
                      </Typography>

                      <Typography fontWeight={800}>
                        {activeOrder.customer_name || "Customer"}
                      </Typography>

                      <Stack direction="row" alignItems="center" spacing={0.5}>
                        <PhoneRoundedIcon
                          sx={{
                            fontSize: 15,
                            color: "text.secondary",
                          }}
                        />

                        <Typography variant="body2" color="text.secondary">
                          {activeOrder.customer_phone || "-"}
                        </Typography>
                      </Stack>
                    </Box>
                  </Stack>
                </Stack>

                {/* DELIVERY ADDRESS */}

                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    backgroundColor: "#FFFFFF",
                    border: "1px solid rgba(0,0,0,0.05)",
                    mb: 2,
                  }}
                >
                  <Stack direction="row" spacing={1.2} alignItems="flex-start">
                    <LocationOnRoundedIcon
                      sx={{
                        color: "#FF4FA3",
                        mt: 0.2,
                        flexShrink: 0,
                      }}
                    />

                    <Box sx={{ flex: 1 }}>
                      <Typography
                        variant="body2"
                        fontWeight={800}
                        sx={{
                          mb: 0.5,
                        }}
                      >
                        Delivery Address
                      </Typography>

                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          lineHeight: 1.6,
                        }}
                      >
                        {activeOrder.address || "-"}
                      </Typography>

                      <Typography variant="body2" color="text.secondary">
                        {activeOrder.city || "-"}, {activeOrder.state || "-"}
                        {activeOrder.pincode ? ` - ${activeOrder.pincode}` : ""}
                      </Typography>
                    </Box>
                  </Stack>
                </Box>

                {/* ORDER TOTAL */}

                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{
                    p: 1.5,
                    borderRadius: 1,
                    backgroundColor: "#FFFFFF",
                    mb: 2.5,
                  }}
                >
                  <Stack direction="row" spacing={1} alignItems="center">
                    <CurrencyRupeeRoundedIcon
                      sx={{
                        fontSize: 20,
                        color: "#FF4FA3",
                      }}
                    />

                    <Typography variant="body2" color="text.secondary">
                      Order Total
                    </Typography>
                  </Stack>

                  <Typography
                    fontWeight={800}
                    sx={{
                      color: "#FF4FA3",
                    }}
                  >
                    ₹{Number(activeOrder.total || 0).toFixed(2)}
                  </Typography>
                </Stack>

                {/* ACTIONS */}

                <Stack
                  direction={{
                    xs: "column",
                    sm: "row",
                  }}
                  spacing={1.5}
                >
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<PhoneRoundedIcon />}
                    onClick={handleCallCustomer}
                    disabled={!activeOrder.customer_phone}
                    sx={{
                      minHeight: 46,
                      borderRadius: 1,
                      textTransform: "none",
                      fontWeight: 700,
                      color: "#22C55E",
                      borderColor: "#22C55E",

                      "&:hover": {
                        borderColor: "#16A34A",
                        backgroundColor: "rgba(34,197,94,0.05)",
                      },
                    }}
                  >
                    Call Customer
                  </Button>

                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<LocationOnRoundedIcon />}
                    onClick={handleOpenMaps}
                    sx={{
                      minHeight: 46,
                      borderRadius: 1,
                      textTransform: "none",
                      fontWeight: 700,
                      color: "#3B82F6",
                      borderColor: "#3B82F6",

                      "&:hover": {
                        borderColor: "#2563EB",
                        backgroundColor: "rgba(59,130,246,0.05)",
                      },
                    }}
                  >
                    Open Maps
                  </Button>

                  <Button
                    fullWidth
                    variant="contained"
                    endIcon={<ArrowForwardRoundedIcon />}
                    onClick={() =>
                      navigate(`/rider/orders/${activeOrder.order_id}`)
                    }
                    sx={{
                      minHeight: 46,
                      borderRadius: 1,
                      textTransform: "none",
                      fontWeight: 700,
                      backgroundColor: "#FF4FA3",

                      "&:hover": {
                        backgroundColor: "#E6328B",
                      },
                    }}
                  >
                    View Delivery
                  </Button>
                </Stack>
              </Box>
            ) : (
              <Box
                sx={{
                  borderRadius: 1.5,
                  border: "1px dashed rgba(0,0,0,0.12)",
                  p: {
                    xs: 3,
                    sm: 5,
                  },
                  textAlign: "center",
                }}
              >
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    mx: "auto",
                    mb: 2,
                    borderRadius: "20px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "rgba(255,79,163,0.08)",
                    color: "#FF4FA3",
                  }}
                >
                  <LocalShippingRoundedIcon
                    sx={{
                      fontSize: 32,
                    }}
                  />
                </Box>

                <Typography
                  fontWeight={800}
                  sx={{
                    mb: 0.5,
                  }}
                >
                  No Active Delivery
                </Typography>

                <Typography variant="body2" color="text.secondary">
                  New delivery assignments will appear here.
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* QUICK ACTIONS */}

        <Typography
          variant="h6"
          fontWeight={800}
          sx={{
            mb: 2,
          }}
        >
          Quick Actions
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(3, 1fr)",
            },
            gap: 2,
          }}
        >
          {/* MY DELIVERIES */}

          <Paper
            elevation={0}
            onClick={() => navigate("/rider/orders")}
            sx={{
              p: 2.5,
              borderRadius: 1,
              border: "1px solid rgba(0,0,0,0.06)",
              cursor: "pointer",
              transition: "0.2s",

              "&:hover": {
                transform: "translateY(-2px)",
                boxShadow: "0 10px 30px rgba(0,0,0,0.07)",
                borderColor: "rgba(255,79,163,0.25)",
              },
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "rgba(255,79,163,0.09)",
                    color: "#FF4FA3",
                  }}
                >
                  <DashboardRoundedIcon />
                </Box>

                <Box>
                  <Typography fontWeight={700}>My Deliveries</Typography>

                  <Typography variant="caption" color="text.secondary">
                    View assigned orders
                  </Typography>
                </Box>
              </Stack>

              <ArrowForwardRoundedIcon
                sx={{
                  color: "text.secondary",
                }}
              />
            </Stack>
          </Paper>

          {/* DELIVERY HISTORY */}

          <Paper
            elevation={0}
            onClick={() => navigate("/rider/history")}
            sx={{
              p: 2.5,
              borderRadius: 1,
              border: "1px solid rgba(0,0,0,0.06)",
              cursor: "pointer",
              transition: "0.2s",

              "&:hover": {
                transform: "translateY(-2px)",
                boxShadow: "0 10px 30px rgba(0,0,0,0.07)",
                borderColor: "rgba(34,197,94,0.25)",
              },
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "rgba(34,197,94,0.10)",
                    color: "#22C55E",
                  }}
                >
                  <CheckCircleRoundedIcon />
                </Box>

                <Box>
                  <Typography fontWeight={700}>Delivery History</Typography>

                  <Typography variant="caption" color="text.secondary">
                    View completed deliveries
                  </Typography>
                </Box>
              </Stack>

              <ArrowForwardRoundedIcon
                sx={{
                  color: "text.secondary",
                }}
              />
            </Stack>
          </Paper>

          {/* MY PROFILE */}

          <Paper
            elevation={0}
            onClick={() => navigate("/rider/profile")}
            sx={{
              p: 2.5,
              borderRadius: 1,
              border: "1px solid rgba(0,0,0,0.06)",
              cursor: "pointer",
              transition: "0.2s",

              "&:hover": {
                transform: "translateY(-2px)",
                boxShadow: "0 10px 30px rgba(0,0,0,0.07)",
                borderColor: "rgba(59,130,246,0.25)",
              },
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "rgba(59,130,246,0.10)",
                    color: "#3B82F6",
                  }}
                >
                  <PersonRoundedIcon />
                </Box>

                <Box>
                  <Typography fontWeight={700}>My Profile</Typography>

                  <Typography variant="caption" color="text.secondary">
                    View rider information
                  </Typography>
                </Box>
              </Stack>

              <ArrowForwardRoundedIcon
                sx={{
                  color: "text.secondary",
                }}
              />
            </Stack>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
};

export default RiderDashboard;
