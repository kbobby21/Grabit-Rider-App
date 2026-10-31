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
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import PhoneRoundedIcon from "@mui/icons-material/PhoneRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";

import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";

import { fetchRiderOrders } from "../../redux/slices/riderOrderSlice";

/*
|--------------------------------------------------------------------------
| STATUS CONFIG
|--------------------------------------------------------------------------
*/

const getStatusConfig = (status) => {
  switch (status) {
    case "Assigned":
      return {
        label: "Assigned",
        color: "#2563EB",
        background: "#DBEAFE",
      };

    case "Picked Up":
      return {
        label: "Picked Up",
        color: "#D97706",
        background: "#FEF3C7",
      };

    case "Out for Delivery":
      return {
        label: "Out for Delivery",
        color: "#7C3AED",
        background: "#EDE9FE",
      };

    case "Delivered":
      return {
        label: "Delivered",
        color: "#15803D",
        background: "#DCFCE7",
      };

    case "Cancelled":
      return {
        label: "Cancelled",
        color: "#DC2626",
        background: "#FEE2E2",
      };

    default:
      return {
        label: status || "Unknown",
        color: "#6B7280",
        background: "#F3F4F6",
      };
  }
};

/*
|--------------------------------------------------------------------------
| FORMAT DATE
|--------------------------------------------------------------------------
*/

const formatDate = (dateValue) => {
  if (!dateValue) {
    return "-";
  }

  const date = new Date(dateValue);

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
| ORDER CARD
|--------------------------------------------------------------------------
*/

const OrderCard = ({ order, onView }) => {
  const status = getStatusConfig(order.delivery_status);

  const customerName = order.customer_name || "Customer";

  const customerPhone = order.customer_phone || "-";

  const orderTotal = Number(order.total || 0);

  return (
    <Card
      elevation={0}
      sx={{
        borderRadius: 1,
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
        {/* HEADER */}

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
          spacing={1.5}
          sx={{ mb: 2 }}
        >
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 1,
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
              <Typography variant="caption" color="text.secondary">
                Order
              </Typography>

              <Typography
                fontWeight={800}
                sx={{
                  fontSize: "1.05rem",
                }}
              >
                #{order.order_id}
              </Typography>
            </Box>
          </Stack>

          <Chip
            label={status.label}
            size="small"
            sx={{
              fontWeight: 700,
              color: status.color,
              backgroundColor: status.background,
              borderRadius: 1,
            }}
          />
        </Stack>

        <Divider sx={{ mb: 2 }} />

        {/* CUSTOMER + ADDRESS */}

        <Stack
          direction={{
            xs: "column",
            md: "row",
          }}
          spacing={2.5}
        >
          <Stack
            direction="row"
            spacing={1.2}
            alignItems="center"
            sx={{
              flex: 1,
            }}
          >
            <Avatar
              sx={{
                width: 40,
                height: 40,
                backgroundColor: "#FFE4F0",
                color: "#FF4FA3",
                fontWeight: 700,
              }}
            >
              {customerName.charAt(0).toUpperCase()}
            </Avatar>

            <Box>
              <Typography fontWeight={700}>{customerName}</Typography>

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

          <Stack
            direction="row"
            spacing={1}
            alignItems="flex-start"
            sx={{
              flex: 2,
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

        {/* FOOTER */}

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
          <Stack direction="row" spacing={3}>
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
                ₹{orderTotal.toFixed(2)}
              </Typography>
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary">
                Assigned
              </Typography>

              <Stack direction="row" alignItems="center" spacing={0.5}>
                <AccessTimeRoundedIcon
                  sx={{
                    fontSize: 15,
                    color: "text.secondary",
                  }}
                />

                <Typography variant="body2" fontWeight={600}>
                  {formatDate(order.assigned_at)}
                </Typography>
              </Stack>
            </Box>
          </Stack>

          <Button
            variant="contained"
            endIcon={<ArrowForwardRoundedIcon />}
            onClick={() => onView(order.order_id)}
            sx={{
              borderRadius: 1,
              textTransform: "none",
              fontWeight: 700,
              backgroundColor: "#FF4FA3",
              minWidth: 150,

              "&:hover": {
                backgroundColor: "#E6328B",
              },
            }}
          >
            View Delivery
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
};

/*
|--------------------------------------------------------------------------
| RIDER ORDERS PAGE
|--------------------------------------------------------------------------
*/

const RiderOrders = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  /*
  |--------------------------------------------------------------------------
  | URL FILTER
  |--------------------------------------------------------------------------
  */

  const [searchParams, setSearchParams] = useSearchParams();

  const urlFilter = searchParams.get("filter");

  /*
  |--------------------------------------------------------------------------
  | REDUX
  |--------------------------------------------------------------------------
  */

  const {
    orders = [],
    ordersLoading = false,
    ordersError = null,
  } = useSelector((state) => state.riderOrder || {});

  /*
  |--------------------------------------------------------------------------
  | LOCAL FILTERS
  |--------------------------------------------------------------------------
  */

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState("All");

  /*
  |--------------------------------------------------------------------------
  | FETCH ORDERS
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    dispatch(fetchRiderOrders());
  }, [dispatch]);

  /*
  |--------------------------------------------------------------------------
  | APPLY DASHBOARD FILTER
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (urlFilter === "assigned") {
      setStatusFilter("Assigned");
    } else if (urlFilter === "pending") {
      setStatusFilter("Pending");
    } else {
      setStatusFilter("All");
    }
  }, [urlFilter]);

  /*
  |--------------------------------------------------------------------------
  | FILTER ORDERS
  |--------------------------------------------------------------------------
  */

  const filteredOrders = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return orders.filter((order) => {
      /*
      | Search
      */

      const matchesSearch =
        !searchValue ||
        String(order.order_id || "")
          .toLowerCase()
          .includes(searchValue) ||
        String(order.customer_name || "")
          .toLowerCase()
          .includes(searchValue) ||
        String(order.customer_phone || "")
          .toLowerCase()
          .includes(searchValue);

      /*
      | Dashboard Assigned Filter
      */

      if (urlFilter === "assigned") {
        return matchesSearch && order.delivery_status === "Assigned";
      }

      /*
      | Dashboard Pending Filter
      */

      if (urlFilter === "pending") {
        return (
          matchesSearch &&
          ["Assigned", "Picked Up", "Out for Delivery"].includes(
            order.delivery_status,
          )
        );
      }

      /*
      | Normal Status Filter
      */

      const matchesStatus =
        statusFilter === "All" || statusFilter === "Pending"
          ? ["Assigned", "Picked Up", "Out for Delivery"].includes(
              order.delivery_status,
            )
          : order.delivery_status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter, urlFilter]);

  /*
  |--------------------------------------------------------------------------
  | COUNTS
  |--------------------------------------------------------------------------
  */

  const activeCount = orders.filter((order) =>
    ["Assigned", "Picked Up", "Out for Delivery"].includes(
      order.delivery_status,
    ),
  ).length;

  const completedCount = orders.filter(
    (order) => order.delivery_status === "Delivered",
  ).length;

  /*
  |--------------------------------------------------------------------------
  | VIEW ORDER
  |--------------------------------------------------------------------------
  */

  const handleViewOrder = (orderId) => {
    navigate(`/rider/orders/${orderId}`);
  };

  /*
  |--------------------------------------------------------------------------
  | STATUS CHANGE
  |--------------------------------------------------------------------------
  */

  const handleStatusChange = (event) => {
    const value = event.target.value;

    setStatusFilter(value);

    /*
    | Remove dashboard URL filter
    | when rider manually changes status.
    */

    if (urlFilter) {
      setSearchParams({});
    }
  };

  /*
  |--------------------------------------------------------------------------
  | CLEAR FILTERS
  |--------------------------------------------------------------------------
  */

  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setSearchParams({});
  };

  /*
  |--------------------------------------------------------------------------
  | FILTER TITLE
  |--------------------------------------------------------------------------
  */

  const getPageDescription = () => {
    if (urlFilter === "assigned") {
      return "Showing your assigned delivery orders.";
    }

    if (urlFilter === "pending") {
      return "Showing all pending deliveries.";
    }

    return "Manage your assigned delivery orders.";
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
        {/* PAGE HEADER */}

        <Stack
          spacing={2}
          sx={{
            mb: 3,
          }}
        >
          <Button
            variant="text"
            startIcon={<ArrowBackRoundedIcon />}
            onClick={() => navigate("/dashboard")}
            sx={{
              alignSelf: "flex-start",
              px: 0.5,
              color: "text.secondary",
              textTransform: "none",
              fontWeight: 700,

              "&:hover": {
                color: "#FF4FA3",
                backgroundColor: "rgba(255,79,163,0.06)",
              },
            }}
          >
            Back to Dashboard
          </Button>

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
            <Box>
              <Typography
                variant="h4"
                fontWeight={800}
                sx={{
                  letterSpacing: "-1px",
                }}
              >
                My Deliveries
              </Typography>

              <Typography
                color="text.secondary"
                sx={{
                  mt: 0.5,
                }}
              >
                {getPageDescription()}
              </Typography>
            </Box>

            <Button
              variant="outlined"
              startIcon={<RefreshRoundedIcon />}
              onClick={() => dispatch(fetchRiderOrders())}
              disabled={ordersLoading}
              sx={{
                borderRadius: 1,
                textTransform: "none",
                fontWeight: 700,
              }}
            >
              Refresh
            </Button>
          </Stack>
        </Stack>

        {/* SUMMARY */}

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
          <Card
            elevation={0}
            sx={{
              borderRadius: 1,
              border: "1px solid rgba(0,0,0,0.06)",
            }}
          >
            <CardContent>
              <Typography variant="body2" color="text.secondary">
                Total Orders
              </Typography>

              <Typography variant="h5" fontWeight={800} sx={{ mt: 0.5 }}>
                {orders.length}
              </Typography>
            </CardContent>
          </Card>

          <Card
            elevation={0}
            sx={{
              borderRadius: 1,
              border: "1px solid rgba(0,0,0,0.06)",
            }}
          >
            <CardContent>
              <Typography variant="body2" color="text.secondary">
                Active Deliveries
              </Typography>

              <Typography
                variant="h5"
                fontWeight={800}
                sx={{
                  mt: 0.5,
                  color: "#FF4FA3",
                }}
              >
                {activeCount}
              </Typography>
            </CardContent>
          </Card>

          <Card
            elevation={0}
            sx={{
              borderRadius: 1,
              border: "1px solid rgba(0,0,0,0.06)",
            }}
          >
            <CardContent>
              <Typography variant="body2" color="text.secondary">
                Completed
              </Typography>

              <Typography
                variant="h5"
                fontWeight={800}
                sx={{
                  mt: 0.5,
                  color: "#22C55E",
                }}
              >
                {completedCount}
              </Typography>
            </CardContent>
          </Card>
        </Box>

        {/* FILTER BAR */}

        <Card
          elevation={0}
          sx={{
            mb: 3,
            borderRadius: 1,
            border: "1px solid rgba(0,0,0,0.06)",
          }}
        >
          <CardContent>
            <Stack
              direction={{
                xs: "column",
                sm: "row",
              }}
              spacing={2}
            >
              <TextField
                fullWidth
                placeholder="Search order, customer or phone..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                size="small"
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

              <TextField
                select
                size="small"
                value={statusFilter}
                onChange={handleStatusChange}
                label="Status"
                sx={{
                  minWidth: {
                    xs: "100%",
                    sm: 190,
                  },
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 1,
                  },
                }}
              >
                <MenuItem value="All">All Status</MenuItem>

                <MenuItem value="Assigned">Assigned</MenuItem>

                <MenuItem value="Pending">Pending</MenuItem>

                <MenuItem value="Picked Up">Picked Up</MenuItem>

                <MenuItem value="Out for Delivery">Out for Delivery</MenuItem>

                <MenuItem value="Delivered">Delivered</MenuItem>

                <MenuItem value="Cancelled">Cancelled</MenuItem>
              </TextField>
            </Stack>

            {/* ACTIVE FILTER */}

            {urlFilter && (
              <Stack
                direction="row"
                alignItems="center"
                spacing={1}
                sx={{
                  mt: 2,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Dashboard filter:
                </Typography>

                <Chip
                  label={
                    urlFilter === "assigned"
                      ? "Assigned Orders"
                      : "Pending Orders"
                  }
                  size="small"
                  onDelete={handleClearFilters}
                  sx={{
                    fontWeight: 700,
                    color: "#C2185B",
                    backgroundColor: "#FFE4F0",
                  }}
                />
              </Stack>
            )}
          </CardContent>
        </Card>

        {/* ERROR */}

        {ordersError && (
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
              {ordersError}
            </Typography>
          </Box>
        )}

        {/* LOADING */}

        {ordersLoading ? (
          <Card
            elevation={0}
            sx={{
              borderRadius: 1,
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

              <Typography fontWeight={700}>Loading deliveries...</Typography>

              <Typography variant="body2" color="text.secondary">
                Please wait while we load your orders.
              </Typography>
            </CardContent>
          </Card>
        ) : filteredOrders.length === 0 ? (
          <Card
            elevation={0}
            sx={{
              borderRadius: 1,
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
                  borderRadius: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "rgba(255,79,163,0.08)",
                  color: "#FF4FA3",
                }}
              >
                <LocalShippingRoundedIcon
                  sx={{
                    fontSize: 36,
                  }}
                />
              </Box>

              <Typography variant="h6" fontWeight={800}>
                No deliveries found
              </Typography>

              <Typography
                color="text.secondary"
                sx={{
                  mt: 0.5,
                }}
              >
                {search || statusFilter !== "All"
                  ? "Try changing your search or filter."
                  : "You currently have no assigned deliveries."}
              </Typography>

              {(search || statusFilter !== "All") && (
                <Button
                  onClick={handleClearFilters}
                  sx={{
                    mt: 2,
                    color: "#FF4FA3",
                    textTransform: "none",
                    fontWeight: 700,
                  }}
                >
                  Clear Filters
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <Stack spacing={2}>
            {filteredOrders.map((order, index) => (
              <OrderCard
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

export default RiderOrders;
