import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Chip, Container, Avatar } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import LogoutIcon from '@mui/icons-material/Logout';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';

const Navbar = () => {
  const { user, logout } = useAuth();

  if (!user) return null;

  // Generate initials for avatar
  const initials = user.name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        background: 'rgba(11, 15, 25, 0.82)',
        backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
      }}
    >
      <Container maxWidth="xl">
        <Toolbar sx={{ justifyContent: 'space-between', px: { xs: 0, sm: 1 }, minHeight: { xs: 60, sm: 64 } }}>
          {/* Brand */}
          <Box display="flex" alignItems="center" gap={1.2}>
            <RocketLaunchIcon sx={{ fontSize: 24, color: '#6366f1' }} />
            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                fontSize: { xs: '1rem', sm: '1.15rem' },
                letterSpacing: '-0.5px',
                background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                cursor: 'default',
              }}
            >
              WorkFlow Tracker
            </Typography>
          </Box>

          {/* User section */}
          <Box display="flex" alignItems="center" gap={{ xs: 1, sm: 2 }}>
            <Box display="flex" alignItems="center" gap={1.2}>
              <Avatar
                sx={{
                  width: 34,
                  height: 34,
                  fontSize: '0.75rem',
                  fontWeight: 800,
                  bgcolor: user.role === 'admin' ? 'rgba(99, 102, 241, 0.15)' : 'rgba(6, 182, 212, 0.15)',
                  color: user.role === 'admin' ? '#818cf8' : '#22d3ee',
                  border: `1.5px solid ${user.role === 'admin' ? 'rgba(99, 102, 241, 0.3)' : 'rgba(6, 182, 212, 0.3)'}`,
                }}
              >
                {initials}
              </Avatar>
              <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                <Typography variant="body2" sx={{ fontWeight: 700, fontSize: '0.85rem', lineHeight: 1.3, color: 'rgba(255,255,255,0.9)' }}>
                  {user.name}
                </Typography>
                <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {user.role}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ width: '1px', height: 28, bgcolor: 'rgba(255,255,255,0.08)', mx: 0.5, display: { xs: 'none', sm: 'block' } }} />

            <Button
              onClick={logout}
              startIcon={<LogoutIcon sx={{ fontSize: '18px !important' }} />}
              sx={{
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.8rem',
                color: 'rgba(255,255,255,0.55)',
                px: 1.5,
                '&:hover': {
                  color: '#ef4444',
                  bgcolor: 'rgba(239, 68, 68, 0.06)',
                },
              }}
            >
              <Box sx={{ display: { xs: 'none', sm: 'block' } }}>Logout</Box>
            </Button>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;
