import React, { useState } from 'react';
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
  IconButton,
  Divider,
  Fade,
} from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import GroupsIcon from '@mui/icons-material/Groups';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import InsightsIcon from '@mui/icons-material/Insights';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, setupComplete } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      return setError('Please fill in all fields');
    }

    setError('');
    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Ambient background orbs */}
      <Box sx={{
        position: 'absolute', top: '-15%', left: '-10%', width: 500, height: 500,
        borderRadius: '50%', background: 'radial-gradient(circle, rgba(99, 102, 241, 0.12), transparent 70%)',
        filter: 'blur(80px)', pointerEvents: 'none',
      }} />
      <Box sx={{
        position: 'absolute', bottom: '-20%', right: '-5%', width: 600, height: 600,
        borderRadius: '50%', background: 'radial-gradient(circle, rgba(6, 182, 212, 0.10), transparent 70%)',
        filter: 'blur(80px)', pointerEvents: 'none',
      }} />

      {/* LEFT SECTION: Brand & Features */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          flex: 1,
          flexDirection: 'column',
          justifyContent: 'center',
          px: { md: 6, lg: 10 },
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Fade in timeout={800}>
          <Box>
            <Box display="flex" alignItems="center" gap={1.5} mb={2}>
              <RocketLaunchIcon sx={{ fontSize: 38, color: '#6366f1' }} />
              <Typography
                variant="h3"
                sx={{
                  fontWeight: 900,
                  letterSpacing: '-1.5px',
                  background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 50%, #10b981 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                WorkFlow Tracker
              </Typography>
            </Box>

            <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.5)', fontWeight: 400, mb: 6, maxWidth: 480, lineHeight: 1.7 }}>
              The smart way to manage remote teams. Track attendance, assign tasks, and monitor productivity — all in one place.
            </Typography>

            <Box display="flex" flexDirection="column" gap={3}>
              {[
                { icon: <GroupsIcon sx={{ color: '#818cf8' }} />, title: 'Team Management', desc: 'Add and manage employees effortlessly' },
                { icon: <TaskAltIcon sx={{ color: '#22d3ee' }} />, title: 'Task Tracking', desc: 'Assign, monitor, and complete tasks in real-time' },
                { icon: <InsightsIcon sx={{ color: '#10b981' }} />, title: 'Daily Insights', desc: 'Attendance logs and work reports at a glance' },
              ].map((f, i) => (
                <Box key={i} display="flex" alignItems="flex-start" gap={2} sx={{
                  p: 2, borderRadius: 3,
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.04)',
                  transition: 'all 0.3s ease',
                  '&:hover': { background: 'rgba(255,255,255,0.04)', borderColor: 'rgba(99,102,241,0.2)' },
                }}>
                  <Box sx={{ p: 1.2, borderRadius: 2, bgcolor: 'rgba(99,102,241,0.08)' }}>{f.icon}</Box>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{f.title}</Typography>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>{f.desc}</Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </Fade>
      </Box>

      {/* RIGHT SECTION: Login Form */}
      <Box
        sx={{
          flex: { xs: 1, md: '0 0 480px' },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: { xs: 2, sm: 4 },
          zIndex: 1,
        }}
      >
        <Fade in timeout={600}>
          <Card
            className="glass-panel"
            sx={{
              width: '100%',
              maxWidth: 440,
              borderRadius: 4,
              overflow: 'hidden',
            }}
          >
            <CardContent sx={{ p: { xs: 3, sm: 4.5 } }}>
              {/* Mobile logo */}
              <Box display={{ xs: 'flex', md: 'none' }} alignItems="center" gap={1} mb={1}>
                <RocketLaunchIcon sx={{ fontSize: 26, color: '#6366f1' }} />
                <Typography variant="h6" sx={{
                  fontWeight: 800,
                  background: 'linear-gradient(90deg, #6366f1 0%, #06b6d4 100%)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>
                  WorkFlow Tracker
                </Typography>
              </Box>

              <Typography variant="h5" sx={{ fontWeight: 800, mt: 1 }}>
                Welcome back
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)', fontWeight: 500, mb: 3.5 }}>
                Sign in to your workspace
              </Typography>

              {error && (
                <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2, fontSize: '0.85rem' }}>
                  {error}
                </Alert>
              )}

              <form onSubmit={handleSubmit}>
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
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2.5,
                      bgcolor: 'rgba(255,255,255,0.02)',
                    },
                  }}
                />

                <TextField
                  fullWidth
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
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
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                          {showPassword ? <VisibilityOff sx={{ fontSize: 20 }} /> : <Visibility sx={{ fontSize: 20 }} />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    mb: 0.5,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2.5,
                      bgcolor: 'rgba(255,255,255,0.02)',
                    },
                  }}
                />

                <Button
                  fullWidth
                  type="submit"
                  disabled={submitting}
                  sx={{
                    mt: 3,
                    py: 1.5,
                    borderRadius: 2.5,
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 50%, #06b6d4 100%)',
                    backgroundSize: '200% 200%',
                    animation: 'gradientShift 4s ease infinite',
                    color: '#fff',
                    boxShadow: '0 4px 20px rgba(99, 102, 241, 0.35)',
                    transition: 'all 0.3s ease',
                    '@keyframes gradientShift': {
                      '0%': { backgroundPosition: '0% 50%' },
                      '50%': { backgroundPosition: '100% 50%' },
                      '100%': { backgroundPosition: '0% 50%' },
                    },
                    '&:hover': {
                      boxShadow: '0 6px 28px rgba(99, 102, 241, 0.5)',
                      transform: 'translateY(-1px)',
                    },
                  }}
                >
                  {submitting ? <CircularProgress size={22} color="inherit" /> : 'Sign In'}
                </Button>
              </form>

              {/* Only show setup link when NO admin exists yet */}
              {!setupComplete && (
                <>
                  <Divider sx={{ my: 3, borderColor: 'rgba(255,255,255,0.06)' }}>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)', px: 1, fontWeight: 600 }}>
                      FIRST TIME?
                    </Typography>
                  </Divider>
                  <Box textAlign="center">
                    <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)', mb: 1 }}>
                      No administrator account found.
                    </Typography>
                    <Button
                      component={RouterLink}
                      to="/setup"
                      variant="outlined"
                      fullWidth
                      sx={{
                        borderRadius: 2.5,
                        textTransform: 'none',
                        fontWeight: 600,
                        fontSize: '0.85rem',
                        color: '#818cf8',
                        borderColor: 'rgba(99, 102, 241, 0.3)',
                        py: 1.2,
                        '&:hover': {
                          borderColor: '#6366f1',
                          bgcolor: 'rgba(99, 102, 241, 0.06)',
                        },
                      }}
                    >
                      Initialize System →
                    </Button>
                  </Box>
                </>
              )}
            </CardContent>
          </Card>
        </Fade>
      </Box>
    </Box>
  );
};

export default Login;
