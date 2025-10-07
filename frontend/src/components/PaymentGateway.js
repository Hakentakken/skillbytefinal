import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  Divider,
  Alert,
  CircularProgress,
  Grid,
  Chip
} from '@mui/material';
import {
  CreditCard as CreditCardIcon,
  Security as SecurityIcon,
  CheckCircle as CheckCircleIcon,
  AttachMoney as MoneyIcon
} from '@mui/icons-material';
import './PaymentGateway.css';

const PaymentGateway = ({ open, onClose, course, onPaymentSuccess }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [paymentForm, setPaymentForm] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: '',
    billingAddress: '',
    city: '',
    zipCode: '',
    country: 'US'
  });

  const handleInputChange = (field, value) => {
    setPaymentForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const formatCardNumber = (value) => {
    // Remove all non-digit characters
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    // Add spaces every 4 digits
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiryDate = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const validateForm = () => {
    if (!paymentForm.cardNumber || paymentForm.cardNumber.replace(/\s/g, '').length < 16) {
      setError('Please enter a valid card number');
      return false;
    }
    if (!paymentForm.expiryDate || paymentForm.expiryDate.length < 5) {
      setError('Please enter a valid expiry date');
      return false;
    }
    if (!paymentForm.cvv || paymentForm.cvv.length < 3) {
      setError('Please enter a valid CVV');
      return false;
    }
    if (!paymentForm.cardholderName.trim()) {
      setError('Please enter the cardholder name');
      return false;
    }
    return true;
  };

  const processPayment = async () => {
    if (!validateForm()) return;

    setLoading(true);
    setError(null);

    try {
      // Simulate payment processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Generate a mock transaction ID
      const transactionId = `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Process payment through Supabase function
      const { data, error } = await supabase.rpc('process_course_payment', {
        user_uuid: user.id,
        course_uuid: course.id,
        payment_amount: course.price,
        payment_method_param: paymentMethod,
        transaction_id_param: transactionId
      });

      if (error) throw error;

      setSuccess(true);
      
      // Call success callback after a short delay
      setTimeout(() => {
        onPaymentSuccess && onPaymentSuccess(data);
        onClose();
        setSuccess(false);
        resetForm();
      }, 2000);

    } catch (error) {
      console.error('Payment processing error:', error);
      setError('Payment failed. Please try again or contact support.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setPaymentForm({
      cardNumber: '',
      expiryDate: '',
      cvv: '',
      cardholderName: '',
      billingAddress: '',
      city: '',
      zipCode: '',
      country: 'US'
    });
    setError(null);
    setSuccess(false);
  };

  const handleClose = () => {
    if (!loading) {
      resetForm();
      onClose();
    }
  };

  if (!course) return null;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      className="payment-dialog"
    >
      <DialogTitle className="payment-dialog-title">
        <Box display="flex" alignItems="center" gap={2}>
          <CreditCardIcon />
          <Typography variant="h6">Complete Your Purchase</Typography>
        </Box>
      </DialogTitle>

      <DialogContent className="payment-dialog-content">
        {success ? (
          <Box textAlign="center" py={4}>
            <CheckCircleIcon sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
            <Typography variant="h5" gutterBottom color="success.main">
              Payment Successful!
            </Typography>
            <Typography variant="body1" color="text.secondary">
              You have been enrolled in the course. Redirecting...
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {/* Course Summary */}
            <Grid item xs={12} md={5}>
              <Card className="course-summary-card">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Order Summary
                  </Typography>
                  
                  <Box mb={2}>
                    <Typography variant="subtitle1" fontWeight="bold">
                      {course.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {course.description?.substring(0, 100)}...
                    </Typography>
                  </Box>

                  <Box display="flex" flexWrap="wrap" gap={1} mb={2}>
                    <Chip label={course.category} size="small" color="primary" />
                    <Chip label={course.difficulty} size="small" color="secondary" />
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Typography variant="body1">Course Price:</Typography>
                    <Typography variant="h6" fontWeight="bold">
                      ${course.price}
                    </Typography>
                  </Box>

                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Typography variant="body2" color="text.secondary">
                      Platform Fee:
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      $0.00
                    </Typography>
                  </Box>

                  <Divider sx={{ my: 1 }} />

                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="h6" fontWeight="bold">
                      Total:
                    </Typography>
                    <Typography variant="h6" fontWeight="bold" color="primary">
                      ${course.price}
                    </Typography>
                  </Box>

                  <Box mt={2} p={2} bgcolor="success.light" borderRadius={1}>
                    <Typography variant="body2" color="success.dark">
                      <SecurityIcon sx={{ fontSize: 16, mr: 1, verticalAlign: 'middle' }} />
                      30-day money-back guarantee
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Payment Form */}
            <Grid item xs={12} md={7}>
              <Box>
                <Typography variant="h6" gutterBottom>
                  Payment Information
                </Typography>

                {error && (
                  <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                  </Alert>
                )}

                <FormControl fullWidth sx={{ mb: 2 }}>
                  <InputLabel>Payment Method</InputLabel>
                  <Select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    label="Payment Method"
                  >
                    <MenuItem value="card">Credit/Debit Card</MenuItem>
                    <MenuItem value="paypal" disabled>PayPal (Coming Soon)</MenuItem>
                    <MenuItem value="apple_pay" disabled>Apple Pay (Coming Soon)</MenuItem>
                    <MenuItem value="google_pay" disabled>Google Pay (Coming Soon)</MenuItem>
                  </Select>
                </FormControl>

                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Card Number"
                      value={paymentForm.cardNumber}
                      onChange={(e) => handleInputChange('cardNumber', formatCardNumber(e.target.value))}
                      placeholder="1234 5678 9012 3456"
                      inputProps={{ maxLength: 19 }}
                      required
                    />
                  </Grid>

                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Expiry Date"
                      value={paymentForm.expiryDate}
                      onChange={(e) => handleInputChange('expiryDate', formatExpiryDate(e.target.value))}
                      placeholder="MM/YY"
                      inputProps={{ maxLength: 5 }}
                      required
                    />
                  </Grid>

                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="CVV"
                      value={paymentForm.cvv}
                      onChange={(e) => handleInputChange('cvv', e.target.value.replace(/\D/g, ''))}
                      placeholder="123"
                      inputProps={{ maxLength: 4 }}
                      required
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Cardholder Name"
                      value={paymentForm.cardholderName}
                      onChange={(e) => handleInputChange('cardholderName', e.target.value)}
                      placeholder="John Doe"
                      required
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                      Billing Address
                    </Typography>
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Address"
                      value={paymentForm.billingAddress}
                      onChange={(e) => handleInputChange('billingAddress', e.target.value)}
                      placeholder="123 Main St"
                    />
                  </Grid>

                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="City"
                      value={paymentForm.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                      placeholder="New York"
                    />
                  </Grid>

                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="ZIP Code"
                      value={paymentForm.zipCode}
                      onChange={(e) => handleInputChange('zipCode', e.target.value)}
                      placeholder="10001"
                    />
                  </Grid>
                </Grid>

                <Box mt={3} p={2} bgcolor="info.light" borderRadius={1}>
                  <Typography variant="body2" color="info.dark">
                    <SecurityIcon sx={{ fontSize: 16, mr: 1, verticalAlign: 'middle' }} />
                    Your payment information is encrypted and secure. This is a demo payment gateway.
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        )}
      </DialogContent>

      {!success && (
        <DialogActions className="payment-dialog-actions">
          <Button 
            onClick={handleClose} 
            disabled={loading}
            size="large"
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={processPayment}
            disabled={loading}
            size="large"
            startIcon={loading ? <CircularProgress size={20} /> : <MoneyIcon />}
            className="payment-button"
          >
            {loading ? 'Processing...' : `Pay $${course.price}`}
          </Button>
        </DialogActions>
      )}
    </Dialog>
  );
};

export default PaymentGateway;
