import React from "react";

import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Stack,
  Typography,
} from "@mui/material";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import PhoneRoundedIcon from "@mui/icons-material/PhoneRounded";
import EmailRoundedIcon from "@mui/icons-material/EmailRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import BadgeRoundedIcon from "@mui/icons-material/BadgeRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";

import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { logoutRider } from "../../redux/slices/riderAuthSlice";

/*
|--------------------------------------------------------------------------
| INFO ROW
|--------------------------------------------------------------------------
*/

const InfoRow = ({ icon, label, value }) => {
  return (
    <Stack
      direction="row"
      spacing={1.5}
      alignItems="center"
      sx={{
        py: 1.5,
      }}
    >
      <Box
        sx={{
          width: 40,
          height: 40,
          flexShrink: 0,
          borderRadius: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "rgba(255,79,163,0.08)",
          color: "#FF4FA3",
        }}
      >
        {icon}
      </Box>

      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>

        <Typography
          variant="body1"
          fontWeight={600}
          sx={{
            wordBreak: "break-word",
          }}
        >
          {value || "-"}
        </Typography>
      </Box>
    </Stack>
  );
};

/*
|--------------------------------------------------------------------------
| RIDER PROFILE
|--------------------------------------------------------------------------
*/

const RiderProfile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const rider = useSelector((state) => state.riderAuth?.rider);

  const riderName = rider?.name || "Rider";

  const riderPhone = rider?.phone || "-";

  const riderEmail = rider?.email || "-";

  const vehicleType =
    rider?.vehicle_type || rider?.vehicleType || "Not assigned";

  const vehicleNumber =
    rider?.vehicle_number || rider?.vehicleNumber || "Not assigned";

  const riderId = rider?.id || rider?.rider_id || "-";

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

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "#FAFAFC",
      }}
    >
      <Box
        sx={{
          maxWidth: 1000,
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
            BACK BUTTON
        ===================================================== */}

        <Button
          startIcon={<ArrowBackRoundedIcon />}
          onClick={() => navigate("/dashboard")}
          sx={{
            px: 0.5,
            mb: 3,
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

        {/* =====================================================
            PAGE HEADER
        ===================================================== */}

        <Box sx={{ mb: 3 }}>
          <Typography
            variant="h4"
            fontWeight={800}
            sx={{
              letterSpacing: "-1px",
            }}
          >
            My Profile
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Manage and view your rider information.
          </Typography>
        </Box>

        {/* =====================================================
            PROFILE HEADER CARD
        ===================================================== */}

        <Card
          elevation={0}
          sx={{
            borderRadius: 2,
            border: "1px solid rgba(0,0,0,0.06)",
            boxShadow: "0 8px 30px rgba(0,0,0,0.04)",
            mb: 2.5,
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              height: 120,
              background: "linear-gradient(135deg, #FF4FA3, #ff75b8)",
            }}
          />

          <CardContent
            sx={{
              px: {
                xs: 2.5,
                sm: 4,
              },
              pb: 4,
              pt: 0,
            }}
          >
            <Stack
              direction={{
                xs: "column",
                sm: "row",
              }}
              alignItems={{
                xs: "center",
                sm: "flex-end",
              }}
              spacing={2}
              sx={{
                mt: -6,
              }}
            >
              <Avatar
                sx={{
                  width: 110,
                  height: 110,
                  border: "5px solid #fff",
                  background: "linear-gradient(135deg, #FF4FA3, #ff75b8)",
                  fontSize: "2.5rem",
                  fontWeight: 800,
                  boxShadow: "0 8px 25px rgba(0,0,0,0.12)",
                }}
              >
                {riderName.charAt(0).toUpperCase()}
              </Avatar>

              <Box
                sx={{
                  flex: 1,
                  textAlign: {
                    xs: "center",
                    sm: "left",
                  },
                }}
              >
                <Typography variant="h5" fontWeight={800}>
                  {riderName}
                </Typography>

                <Typography color="text.secondary">Delivery Partner</Typography>
              </Box>

              <Chip
                icon={<CheckCircleRoundedIcon />}
                label="Active"
                sx={{
                  fontWeight: 700,
                  color: "#15803D",
                  backgroundColor: "#DCFCE7",
                  "& .MuiChip-icon": {
                    color: "#22C55E",
                  },
                }}
              />
            </Stack>
          </CardContent>
        </Card>

        {/* =====================================================
            PERSONAL INFORMATION
        ===================================================== */}

        <Card
          elevation={0}
          sx={{
            borderRadius: 2,
            border: "1px solid rgba(0,0,0,0.06)",
            boxShadow: "0 8px 30px rgba(0,0,0,0.04)",
            mb: 2.5,
          }}
        >
          <CardContent
            sx={{
              p: {
                xs: 2.5,
                sm: 3,
              },
            }}
          >
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ mb: 1 }}
            >
              <PersonRoundedIcon
                sx={{
                  color: "#FF4FA3",
                }}
              />

              <Typography variant="h6" fontWeight={800}>
                Personal Information
              </Typography>
            </Stack>

            <Divider />

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "1fr 1fr",
                },
                columnGap: 4,
              }}
            >
              <InfoRow
                icon={<PersonRoundedIcon fontSize="small" />}
                label="Full Name"
                value={riderName}
              />

              <InfoRow
                icon={<BadgeRoundedIcon fontSize="small" />}
                label="Rider ID"
                value={riderId}
              />

              <InfoRow
                icon={<PhoneRoundedIcon fontSize="small" />}
                label="Phone Number"
                value={riderPhone}
              />

              <InfoRow
                icon={<EmailRoundedIcon fontSize="small" />}
                label="Email Address"
                value={riderEmail}
              />
            </Box>
          </CardContent>
        </Card>

        {/* =====================================================
            VEHICLE INFORMATION
        ===================================================== */}

        <Card
          elevation={0}
          sx={{
            borderRadius: 2,
            border: "1px solid rgba(0,0,0,0.06)",
            boxShadow: "0 8px 30px rgba(0,0,0,0.04)",
            mb: 2.5,
          }}
        >
          <CardContent
            sx={{
              p: {
                xs: 2.5,
                sm: 3,
              },
            }}
          >
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ mb: 1 }}
            >
              <LocalShippingRoundedIcon
                sx={{
                  color: "#FF4FA3",
                }}
              />

              <Typography variant="h6" fontWeight={800}>
                Vehicle Information
              </Typography>
            </Stack>

            <Divider />

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "1fr 1fr",
                },
                columnGap: 4,
              }}
            >
              <InfoRow
                icon={<LocalShippingRoundedIcon fontSize="small" />}
                label="Vehicle Type"
                value={vehicleType}
              />

              <InfoRow
                icon={<BadgeRoundedIcon fontSize="small" />}
                label="Vehicle Number"
                value={vehicleNumber}
              />
            </Box>
          </CardContent>
        </Card>

        {/* =====================================================
            ACCOUNT ACTIONS
        ===================================================== */}

        <Card
          elevation={0}
          sx={{
            borderRadius: 2,
            border: "1px solid rgba(0,0,0,0.06)",
            boxShadow: "0 8px 30px rgba(0,0,0,0.04)",
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight={800} sx={{ mb: 2 }}>
              Account
            </Typography>

            <Divider sx={{ mb: 2.5 }} />

            <Button
              fullWidth
              variant="outlined"
              color="error"
              startIcon={<LogoutRoundedIcon />}
              onClick={handleLogout}
              sx={{
                minHeight: 46,
                borderRadius: 1,
                textTransform: "none",
                fontWeight: 700,
              }}
            >
              Logout
            </Button>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default RiderProfile;
