import React, { useEffect, useState } from "react";

import {
  Alert,
  Box,
  Button,
  CircularProgress,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import PhoneAndroidRoundedIcon from "@mui/icons-material/PhoneAndroidRounded";

import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  clearRiderAuthError,
  resetOtp,
  sendRiderOtp,
  verifyRiderOtp,
} from "../../redux/slices/riderAuthSlice";

const RiderLogin = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { sendingOtp, verifyingOtp, error, otpSent } = useSelector(
    (state) => state.riderAuth,
  );

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");

  // -----------------------------------------------------
  // CLEAR ERROR WHEN COMPONENT UNMOUNTS
  // -----------------------------------------------------

  useEffect(() => {
    return () => {
      dispatch(clearRiderAuthError());
    };
  }, [dispatch]);

  // -----------------------------------------------------
  // PHONE CHANGE
  // -----------------------------------------------------

  const handlePhoneChange = (event) => {
    const value = event.target.value.replace(/\D/g, "");

    if (value.length <= 10) {
      setPhone(value);
    }

    if (error) {
      dispatch(clearRiderAuthError());
    }
  };

  // -----------------------------------------------------
  // OTP CHANGE
  // -----------------------------------------------------

  const handleOtpChange = (event) => {
    const value = event.target.value.replace(/\D/g, "");

    if (value.length <= 6) {
      setOtp(value);
    }

    if (error) {
      dispatch(clearRiderAuthError());
    }
  };

  // -----------------------------------------------------
  // SEND OTP
  // -----------------------------------------------------

  const handleSendOtp = async () => {
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return;
    }

    if (sendingOtp) {
      return;
    }

    const result = await dispatch(sendRiderOtp(phone));

    if (sendRiderOtp.fulfilled.match(result)) {
      setOtp("");
    }
  };

  // -----------------------------------------------------
  // VERIFY OTP
  // -----------------------------------------------------

  const handleVerifyOtp = async () => {
    if (otp.length !== 6 || verifyingOtp) {
      return;
    }

    const result = await dispatch(
      verifyRiderOtp({
        phone,
        otp,
      }),
    );

    if (verifyRiderOtp.fulfilled.match(result)) {
      // IMPORTANT:
      // Navigate only once, after successful API response.
      navigate("/dashboard", {
        replace: true,
      });
    }
  };

  // -----------------------------------------------------
  // CHANGE MOBILE NUMBER
  // -----------------------------------------------------

  const handleBack = () => {
    if (sendingOtp || verifyingOtp) {
      return;
    }

    setOtp("");
    dispatch(resetOtp());
  };

  const isPhoneValid = /^[6-9]\d{9}$/.test(phone);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
        py: 4,
        background:
          "linear-gradient(135deg, #fff7fb 0%, #fafafc 45%, #ffffff 100%)",
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: "100%",
          maxWidth: 440,
          p: {
            xs: 3,
            sm: 4,
          },
          borderRadius: 1,
          border: "1px solid",
          borderColor: "rgba(0,0,0,0.06)",
          boxShadow: "0 20px 60px rgba(0,0,0,0.08)",
        }}
      >
        {/* Brand */}
        <Stack spacing={1} alignItems="center" sx={{ mb: 4 }}>
          <Box
            sx={{
              width: 68,
              height: 68,
              borderRadius: "22px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "linear-gradient(135deg, #FF4FA3, #ff75b8)",
              color: "#fff",
              boxShadow: "0 12px 30px rgba(255,79,163,0.28)",
            }}
          >
            <LocalShippingRoundedIcon sx={{ fontSize: 36 }} />
          </Box>

          <Typography
            variant="h4"
            fontWeight={800}
            sx={{
              letterSpacing: "-0.5px",
              mt: 1,
            }}
          >
            Grabit
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Delivery Partner
          </Typography>
        </Stack>

        {/* Heading */}
        <Stack spacing={0.5} sx={{ mb: 3 }}>
          <Typography variant="h5" fontWeight={700}>
            {otpSent ? "Verify your phone" : "Welcome, Rider"}
          </Typography>

          <Typography variant="body2" color="text.secondary">
            {otpSent
              ? `Enter the 6-digit OTP sent to +91 ${phone}`
              : "Sign in to manage your deliveries"}
          </Typography>
        </Stack>

        {/* Error */}
        {error && (
          <Alert
            severity="error"
            sx={{
              mb: 2.5,
              borderRadius: 2,
            }}
          >
            {error}
          </Alert>
        )}

        {/* =================================================
            PHONE STEP
        ================================================= */}

        {!otpSent ? (
          <Stack spacing={2.5}>
            <TextField
              fullWidth
              label="Mobile Number"
              placeholder="Enter mobile number"
              value={phone}
              onChange={handlePhoneChange}
              inputMode="numeric"
              autoComplete="tel"
              disabled={sendingOtp}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PhoneAndroidRoundedIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
              helperText="Use the mobile number registered with Grabit"
            />

            <Button
              fullWidth
              size="large"
              variant="contained"
              disabled={!isPhoneValid || sendingOtp}
              onClick={handleSendOtp}
              sx={{
                minHeight: 54,
                fontSize: "1rem",
              }}
            >
              {sendingOtp ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                "Send OTP"
              )}
            </Button>
          </Stack>
        ) : (
          /* =================================================
             OTP STEP
          ================================================= */

          <Stack spacing={2.5}>
            <TextField
              fullWidth
              autoFocus
              label="OTP"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={handleOtpChange}
              inputMode="numeric"
              disabled={verifyingOtp}
              inputProps={{
                maxLength: 6,
                style: {
                  letterSpacing: "8px",
                  textAlign: "center",
                  fontSize: "1.2rem",
                  fontWeight: 600,
                },
              }}
            />

            <Button
              fullWidth
              size="large"
              variant="contained"
              disabled={otp.length !== 6 || verifyingOtp}
              onClick={handleVerifyOtp}
              sx={{
                minHeight: 54,
                fontSize: "1rem",
              }}
            >
              {verifyingOtp ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                "Verify & Continue"
              )}
            </Button>

            <Button
              variant="text"
              startIcon={<ArrowBackRoundedIcon />}
              onClick={handleBack}
              disabled={verifyingOtp || sendingOtp}
            >
              Change mobile number
            </Button>
          </Stack>
        )}

        {/* Footer */}
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            display: "block",
            textAlign: "center",
            mt: 4,
            lineHeight: 1.6,
          }}
        >
          Only registered Grabit delivery partners can access this application.
        </Typography>
      </Paper>
    </Box>
  );
};

export default RiderLogin;
