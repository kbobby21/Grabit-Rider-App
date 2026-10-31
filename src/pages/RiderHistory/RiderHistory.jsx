import React, { useEffect, useMemo, useState } from "react";

import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import PhoneRoundedIcon from "@mui/icons-material/PhoneRounded";

import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { fetchRiderHistory } from "../../redux/slices/riderOrderSlice";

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
| HISTORY CARD
|--------------------------------------------------------------------------
*/

const HistoryCard = ({ order, onView }) => {
  const customerName =
    order.customer_name || order.customer?.name || "Customer";

  const customerPhone =
    order.customer_phone || order.phone || order.customer?.phone || "-";

  const total = Number(order.total || 0);

  const deliveryFee = Number(order.delivery_fee || 0);

  const deliveredAt =
    order.delivered_at || order.updated_at || order.created_at;

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 2,
        border: "1px solid rgba(0,0,0,0.06)",
        boxShadow: "0 8px 30px rgba(0,0,0,0.04)",
        transition: "0.2s",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: "0 12px 35px rgba(0,0,0,0.07)",
        },
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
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
          spacing={1.5}
          sx={{ mb: 2 }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 1.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#DCFCE7",
                color: "#22C55E",
              }}
            >
              <CheckCircleRoundedIcon />
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary">
                Order
              </Typography>

              <Typography
                fontWeight={800}
                sx={{
                  fontSize: "1.05rem",
                }}
              >
                #{order.order_id || order.id || "-"}
              </Typography>
            </Box>
          </Stack>

          <Chip
            icon={<CheckCircleRoundedIcon />}
            label="Delivered"
            size="small"
            sx={{
              fontWeight: 700,
              color: "#15803D",
              backgroundColor: "#DCFCE7",
              borderRadius: 1,
              "& .MuiChip-icon": {
                color: "#22C55E",
              },
            }}
          />
        </Stack>

        <Divider sx={{ mb: 2 }} />

        {/* =====================================================
            CUSTOMER + ADDRESS
        ===================================================== */}

        <Stack
          direction={{
            xs: "column",
            md: "row",
          }}
          spacing={3}
        >
          {/* CUSTOMER */}

          <Stack
            direction="row"
            spacing={1.2}
            alignItems="center"
            sx={{
              flex: 1,
              minWidth: 0,
            }}
          >
            <Avatar
              sx={{
                width: 42,
                height: 42,
                backgroundColor: "#FFE4F0",
                color: "#FF4FA3",
                fontWeight: 700,
              }}
            >
              {customerName.charAt(0).toUpperCase()}
            </Avatar>

            <Box sx={{ minWidth: 0 }}>
              <Typography fontWeight={700} noWrap>
                {customerName}
              </Typography>

              <Stack direction="row" alignItems="center" spacing={0.5}>
                <PhoneRoundedIcon
                  sx={{
                    fontSize: 15,
                    color: "text.secondary",
                  }}
                />

                <Typography variant="body2" color="text.secondary">
                  {customerPhone}
                </Typography>
              </Stack>
            </Box>
          </Stack>

          {/* ADDRESS */}

          <Stack
            direction="row"
            spacing={1}
            alignItems="flex-start"
            sx={{
              flex: 2,
              minWidth: 0,
            }}
          >
            <LocationOnRoundedIcon
              sx={{
                fontSize: 21,
                color: "#FF4FA3",
                mt: 0.2,
              }}
            />

            <Box>
              <Typography variant="body2" fontWeight={700}>
                Delivery Address
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  lineHeight: 1.5,
                }}
              >
                {order.address || "-"}
                <br />
                {order.city || "-"}, {order.state || "-"} -{" "}
                {order.pincode || "-"}
              </Typography>
            </Box>
          </Stack>
        </Stack>

        <Divider sx={{ my: 2 }} />

        {/* =====================================================
            FOOTER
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
        >
          <Stack direction="row" spacing={3} flexWrap="wrap" useFlexGap>
            {/* ORDER TOTAL */}

            <Box>
              <Typography variant="caption" color="text.secondary">
                Order Total
              </Typography>

              <Typography
                fontWeight={800}
                sx={{
                  color: "#FF4FA3",
                }}
              >
                ₹{total.toFixed(2)}
              </Typography>
            </Box>

            {/* DELIVERY EARNING */}

            <Box>
              <Typography variant="caption" color="text.secondary">
                Delivery Earning
              </Typography>

              <Typography
                fontWeight={800}
                sx={{
                  color: "#22C55E",
                }}
              >
                ₹{deliveryFee.toFixed(2)}
              </Typography>
            </Box>

            {/* PAYMENT */}

            <Box>
              <Typography variant="caption" color="text.secondary">
                Payment
              </Typography>

              <Typography variant="body2" fontWeight={700}>
                {order.payment_method || "COD"}
              </Typography>
            </Box>

            {/* DELIVERED */}

            <Box>
              <Typography variant="caption" color="text.secondary">
                Delivered
              </Typography>

              <Typography variant="body2" fontWeight={600}>
                {formatDate(deliveredAt)}
              </Typography>
            </Box>
          </Stack>

          {/* VIEW ORDER */}

          <Button
            variant="outlined"
            endIcon={<ArrowForwardRoundedIcon />}
            onClick={() => onView(order.order_id || order.id)}
            sx={{
              minWidth: 140,
              borderRadius: 1,
              textTransform: "none",
              fontWeight: 700,
              color: "#FF4FA3",
              borderColor: "#FF4FA3",
              "&:hover": {
                borderColor: "#E6328B",
                backgroundColor: "rgba(255,79,163,0.05)",
              },
            }}
          >
            View Order
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
};

/*
|--------------------------------------------------------------------------
| RIDER HISTORY PAGE
|--------------------------------------------------------------------------
*/

const RiderHistory = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    history = [],
    historyLoading = false,
    historyError = null,
  } = useSelector((state) => state.riderOrder || {});

  const [search, setSearch] = useState("");

  /*
  |--------------------------------------------------------------------------
  | FETCH HISTORY
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    dispatch(fetchRiderHistory());
  }, [dispatch]);

  /*
  |--------------------------------------------------------------------------
  | NORMALIZE HISTORY
  |--------------------------------------------------------------------------
  */

  const historyList = useMemo(() => {
    if (!Array.isArray(history)) {
      return [];
    }

    return history;
  }, [history]);

  /*
  |--------------------------------------------------------------------------
  | SEARCH / FILTER
  |--------------------------------------------------------------------------
  */

  const filteredHistory = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) {
      return historyList;
    }

    return historyList.filter((order) => {
      const orderId = String(order.order_id ?? order.id ?? "").toLowerCase();

      const customerName = String(
        order.customer_name ?? order.customer?.name ?? "",
      ).toLowerCase();

      const customerPhone = String(
        order.customer_phone ?? order.phone ?? order.customer?.phone ?? "",
      ).toLowerCase();

      const address = String(order.address ?? "").toLowerCase();

      const city = String(order.city ?? "").toLowerCase();

      const state = String(order.state ?? "").toLowerCase();

      const pincode = String(order.pincode ?? "").toLowerCase();

      const paymentMethod = String(order.payment_method ?? "").toLowerCase();

      return (
        orderId.includes(value) ||
        customerName.includes(value) ||
        customerPhone.includes(value) ||
        address.includes(value) ||
        city.includes(value) ||
        state.includes(value) ||
        pincode.includes(value) ||
        paymentMethod.includes(value)
      );
    });
  }, [historyList, search]);

  /*
  |--------------------------------------------------------------------------
  | TOTAL EARNINGS
  |--------------------------------------------------------------------------
  */

  const totalEarnings = useMemo(() => {
    return historyList.reduce((total, order) => {
      return total + Number(order.delivery_fee || 0);
    }, 0);
  }, [historyList]);

  /*
  |--------------------------------------------------------------------------
  | VIEW ORDER
  |--------------------------------------------------------------------------
  */

  const handleViewOrder = (orderId) => {
    if (!orderId) return;

    navigate(`/rider/orders/${orderId}`);
  };

  /*
  |--------------------------------------------------------------------------
  | CLEAR SEARCH
  |--------------------------------------------------------------------------
  */

  const handleClearSearch = () => {
    setSearch("");
  };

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
            BACK TO DASHBOARD
        ===================================================== */}

        <Button
          startIcon={<ArrowBackRoundedIcon />}
          onClick={() => navigate("/dashboard")}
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
          Back to Dashboard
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
              Delivery History
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
              View your completed deliveries.
            </Typography>
          </Box>

          <Button
            variant="outlined"
            startIcon={<RefreshRoundedIcon />}
            disabled={historyLoading}
            onClick={() => dispatch(fetchRiderHistory())}
            sx={{
              borderRadius: 1,
              textTransform: "none",
              fontWeight: 700,
            }}
          >
            Refresh
          </Button>
        </Stack>

        {/* =====================================================
            STATS
        ===================================================== */}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(3, 1fr)",
            },
            gap: 2,
            mb: 3,
          }}
        >
          {/* COMPLETED */}

          <Card
            elevation={0}
            sx={{
              borderRadius: 1.5,
              border: "1px solid rgba(0,0,0,0.06)",
            }}
          >
            <CardContent>
              <Typography variant="body2" color="text.secondary">
                Completed Deliveries
              </Typography>

              <Typography
                variant="h5"
                fontWeight={800}
                sx={{
                  mt: 0.5,
                  color: "#22C55E",
                }}
              >
                {historyList.length}
              </Typography>
            </CardContent>
          </Card>

          {/* EARNINGS */}

          <Card
            elevation={0}
            sx={{
              borderRadius: 1.5,
              border: "1px solid rgba(0,0,0,0.06)",
            }}
          >
            <CardContent>
              <Typography variant="body2" color="text.secondary">
                Delivery Earnings
              </Typography>

              <Typography
                variant="h5"
                fontWeight={800}
                sx={{
                  mt: 0.5,
                  color: "#FF4FA3",
                }}
              >
                ₹{totalEarnings.toFixed(0)}
              </Typography>
            </CardContent>
          </Card>

          {/* STATUS */}

          <Card
            elevation={0}
            sx={{
              borderRadius: 1.5,
              border: "1px solid rgba(0,0,0,0.06)",
            }}
          >
            <CardContent>
              <Typography variant="body2" color="text.secondary">
                Status
              </Typography>

              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                sx={{ mt: 1 }}
              >
                <CheckCircleRoundedIcon
                  sx={{
                    color: "#22C55E",
                  }}
                />

                <Typography
                  fontWeight={700}
                  sx={{
                    color: "#15803D",
                  }}
                >
                  All Completed
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Box>

        {/* =====================================================
            SEARCH
        ===================================================== */}

        <Card
          elevation={0}
          sx={{
            mb: 2,
            borderRadius: 1.5,
            border: "1px solid rgba(0,0,0,0.06)",
          }}
        >
          <CardContent>
            <Stack
              direction={{
                xs: "column",
                sm: "row",
              }}
              spacing={1.5}
            >
              <TextField
                fullWidth
                size="small"
                placeholder="Search order, customer, phone, city..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRoundedIcon
                        sx={{
                          color: "text.secondary",
                        }}
                      />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 1,
                  },
                }}
              />

              {search && (
                <Button
                  variant="outlined"
                  onClick={handleClearSearch}
                  sx={{
                    minWidth: 110,
                    borderRadius: 1,
                    textTransform: "none",
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  Clear
                </Button>
              )}
            </Stack>
          </CardContent>
        </Card>

        {/* =====================================================
            RESULT COUNT
        ===================================================== */}

        {!historyLoading && historyList.length > 0 && (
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
            spacing={0.5}
            sx={{ mb: 2 }}
          >
            <Typography variant="body2" color="text.secondary">
              Showing <strong>{filteredHistory.length}</strong> of{" "}
              <strong>{historyList.length}</strong> deliveries
            </Typography>

            {search && (
              <Typography variant="body2" color="text.secondary">
                Search: <strong>"{search}"</strong>
              </Typography>
            )}
          </Stack>
        )}

        {/* =====================================================
            ERROR
        ===================================================== */}

        {historyError && (
          <Box
            sx={{
              mb: 3,
              p: 2,
              borderRadius: 1.5,
              border: "1px solid #FECACA",
              backgroundColor: "#FEF2F2",
            }}
          >
            <Typography color="error" fontWeight={600}>
              {historyError}
            </Typography>
          </Box>
        )}

        {/* =====================================================
            LOADING
        ===================================================== */}

        {historyLoading ? (
          <Card
            elevation={0}
            sx={{
              borderRadius: 1.5,
              border: "1px solid rgba(0,0,0,0.06)",
            }}
          >
            <CardContent
              sx={{
                py: 8,
                textAlign: "center",
              }}
            >
              <LocalShippingRoundedIcon
                sx={{
                  fontSize: 42,
                  color: "#FF4FA3",
                  mb: 1,
                }}
              />

              <Typography fontWeight={700}>Loading history...</Typography>

              <Typography variant="body2" color="text.secondary">
                Please wait.
              </Typography>
            </CardContent>
          </Card>
        ) : filteredHistory.length === 0 ? (
          /* ===================================================
              EMPTY
          =================================================== */

          <Card
            elevation={0}
            sx={{
              borderRadius: 1.5,
              border: "1px solid rgba(0,0,0,0.06)",
            }}
          >
            <CardContent
              sx={{
                py: 8,
                textAlign: "center",
              }}
            >
              <Box
                sx={{
                  width: 72,
                  height: 72,
                  mx: "auto",
                  mb: 2,
                  borderRadius: "22px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "rgba(34,197,94,0.08)",
                  color: "#22C55E",
                }}
              >
                <CheckCircleRoundedIcon
                  sx={{
                    fontSize: 36,
                  }}
                />
              </Box>

              <Typography variant="h6" fontWeight={800}>
                {search ? "No matching deliveries" : "No delivery history"}
              </Typography>

              <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                {search
                  ? "Try searching with another order ID, customer name, phone or location."
                  : "Your completed deliveries will appear here."}
              </Typography>

              {search && (
                <Button
                  variant="outlined"
                  onClick={handleClearSearch}
                  sx={{
                    mt: 2,
                    borderRadius: 1,
                    textTransform: "none",
                    fontWeight: 700,
                    color: "#FF4FA3",
                    borderColor: "#FF4FA3",
                  }}
                >
                  Clear Search
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          /* ===================================================
              HISTORY LIST
          =================================================== */

          <Stack spacing={2}>
            {filteredHistory.map((order, index) => (
              <HistoryCard
                key={order.order_id || order.id || index}
                order={order}
                onView={handleViewOrder}
              />
            ))}
          </Stack>
        )}
      </Box>
    </Box>
  );
};

export default RiderHistory;
