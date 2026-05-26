import React, { useState, useEffect } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Container,
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  InputAdornment,
  Stepper,
  Step,
  StepLabel,
  Fade,
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import ShieldIcon from '@mui/icons-material/Shield';

const Setup = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  const { register, setupComplete, checkSetupStatus } = useAuth();
  const navigate = useNavigate();

  // If system is already set up, redirect to login
  useEffect(() => {
    const verify = async () => {
      const exists = await checkSetupStatus();
      if (exists) {
        navigate('/login', { replace: true });
      }
    };
    verify();
  }, []);

  if (setupComplete) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress sx={{ color: '#6366f1' }} />
      </Box>
    );
  }

  const handleNext = () => {
    if (activeStep === 0) {
      if (!name || !email) {
        return setError('Please enter your name and email');
      }
      if (!/^\S+@\S+\.\S+$/.test(email)) {
        return setError('Please enter a valid email address');
      }
    }
    setError('');
    setActiveStep(1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password || !confirmPassword) {
      return setError('Please fill in both password fields');
    }
    if (password.length < 6) {
      return setError('Password must be at least 6 characters');
    }
    if (password !== confirmPassword) {
      return setError('Passwords do not match');
    }

    setError('');
    setSubmitting(true);
    const result = await register({ name, email, password });
    setSubmitting(false);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
  };

  const steps = ['Admin Profile', 'Secure Password'];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        px: 2,
      }}
    >
      {/* Ambient background orbs */}
      <Box sx={{
        position: 'absolute', top: '10%', right: '15%', width: 400, height: 400,
        borderRadius: '50%', background: 'radial-gradient(circle, rgba(99, 102, 241, 0.15), transparent 70%)',
        filter: 'blur(80px)', pointerEvents: 'none',
      }} />
      <Box sx={{
        position: 'absolute', bottom: '5%', left: '10%', width: 350, height: 350,
        borderRadius: '50%', background: 'radial-gradient(circle, rgba(6, 182, 212, 0.12), transparent 70%)',
        filter: 'blur(80px)', pointerEvents: 'none',
      }} />

      <Fade in timeout={700}>
        <Card
          className="glass-panel"
          sx={{
            width: '100%',
            maxWidth: 520,
            borderRadius: 4,
            overflow: 'hidden',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <CardContent sx={{ p: { xs: 3, sm: 5 } }}>
            {/* Header */}
            <Box display="flex" flexDirection="column" alignItems="center" mb={4}>
              <Box sx={{
                width: 64, height: 64, borderRadius: 3, mb: 2,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(6,182,212,0.15))',
                border: '1px solid rgba(99,102,241,0.2)',
              }}>
                <ShieldIcon sx={{ fontSize: 32, color: '#818cf8' }} />
              </Box>

              <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: '-0.5px' }}>
                System Initialization
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)', fontWeight: 500, mt: 0.5, textAlign: 'center' }}>
                Create the administrator account to get started. This is a one-time setup.
              </Typography>
            </Box>

            {/* Stepper */}
            <Stepper activeStep={activeStep} alternativeLabel sx={{
              mb: 4,
              '& .MuiStepIcon-root.Mui-active': { color: '#6366f1' },
              '& .MuiStepIcon-root.Mui-completed': { color: '#10b981' },
              '& .MuiStepLabel-label': { fontWeight: 600, fontSize: '0.8rem', mt: 0.5 },
            }}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>

            {error && (
              <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2, fontSize: '0.85rem' }}>
                {error}
              </Alert>
            )}

            {/* Step 1: Profile */}
            {activeStep === 0 && (
              <Fade in timeout={400}>
                <Box>
                  <TextField
                    fullWidth
                    label="Full Name"
                    variant="outlined"
                    size="medium"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonIcon sx={{ color: 'rgba(255, 255, 255, 0.3)', fontSize: 20 }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      mb: 2.5,
                      '& .MuiOutlinedInput-root': { borderRadius: 2.5, bgcolor: 'rgba(255,255,255,0.02)' },
                    }}
                  />

                  <TextField
                    fullWidth
                    label="Email Address"
                    variant="outlined"
                    size="medium"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailIcon sx={{ color: 'rgba(255, 255, 255, 0.3)', fontSize: 20 }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      mb: 2,
                      '& .MuiOutlinedInput-root': { borderRadius: 2.5, bgcolor: 'rgba(255,255,255,0.02)' },
                    }}
                  />

                  <Button
                    fullWidth
                    onClick={handleNext}
                    sx={{
                      mt: 2,
                      py: 1.5,
                      borderRadius: 2.5,
                      textTransform: 'none',
                      fontWeight: 700,
                      fontSize: '0.95rem',
                      background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
                      color: '#fff',
                      boxShadow: '0 4px 20px rgba(99, 102, 241, 0.35)',
                      '&:hover': { boxShadow: '0 6px 28px rgba(99, 102, 241, 0.5)', transform: 'translateY(-1px)' },
                    }}
                  >
                    Continue →
                  </Button>
                </Box>
              </Fade>
            )}

            {/* Step 2: Password */}
            {activeStep === 1 && (
              <Fade in timeout={400}>
                <form onSubmit={handleSubmit}>
                  <TextField
                    fullWidth
                    label="Password"
                    type="password"
                    variant="outlined"
                    size="medium"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockIcon sx={{ color: 'rgba(255, 255, 255, 0.3)', fontSize: 20 }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      mb: 2.5,
                      '& .MuiOutlinedInput-root': { borderRadius: 2.5, bgcolor: 'rgba(255,255,255,0.02)' },
                    }}
                  />

                  <TextField
                    fullWidth
                    label="Confirm Password"
                    type="password"
                    variant="outlined"
                    size="medium"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockIcon sx={{ color: 'rgba(255, 255, 255, 0.3)', fontSize: 20 }} />
                        </InputAdornment>
                      ),
                    }}
                    sx={{
                      mb: 2,
                      '& .MuiOutlinedInput-root': { borderRadius: 2.5, bgcolor: 'rgba(255,255,255,0.02)' },
                    }}
                  />

                  <Box display="flex" gap={2} mt={2}>
                    <Button
                      onClick={() => { setActiveStep(0); setError(''); }}
                      variant="outlined"
                      sx={{
                        flex: 1, py: 1.5, borderRadius: 2.5, textTransform: 'none', fontWeight: 600,
                        borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.7)',
                        '&:hover': { borderColor: 'rgba(255,255,255,0.3)' },
                      }}
                    >
                      ← Back
                    </Button>
                    <Button
                      type="submit"
                      disabled={submitting}
                      sx={{
                        flex: 2, py: 1.5, borderRadius: 2.5, textTransform: 'none', fontWeight: 700, fontSize: '0.95rem',
                        background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)', color: '#fff',
                        boxShadow: '0 4px 20px rgba(99, 102, 241, 0.35)',
                        '&:hover': { boxShadow: '0 6px 28px rgba(99, 102, 241, 0.5)', transform: 'translateY(-1px)' },
                      }}
                    >
                      {submitting ? <CircularProgress size={22} color="inherit" /> : 'Create Admin Account'}
                    </Button>
                  </Box>
                </form>
              </Fade>
            )}

            {/* Go back link */}
            {activeStep === 0 && (
              <Box mt={3} textAlign="center">
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.4)' }}>
                  Already have an account?{' '}
                  <Button
                    component={RouterLink}
                    to="/login"
                    sx={{ textTransform: 'none', fontWeight: 600, color: '#818cf8', p: 0, minWidth: 0 }}
                  >
                    Sign In
                  </Button>
                </Typography>
              </Box>
            )}
          </CardContent>
        </Card>
      </Fade>
    </Box>
  );
};

export default Setup;
