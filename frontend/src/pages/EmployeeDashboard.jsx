import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Tabs,
  Tab,
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  MenuItem,
  Chip,
  Alert,
  CircularProgress,
  Divider,
} from '@mui/material';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import AssignmentIcon from '@mui/icons-material/Assignment';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import SendIcon from '@mui/icons-material/Send';
import HistoryIcon from '@mui/icons-material/History';

const TabPanel = (props) => {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`employee-tabpanel-${index}`}
      aria-labelledby={`employee-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

const EmployeeDashboard = () => {
  const { API_URL, user } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Employee-specific state
  const [tasks, setTasks] = useState([]);
  const [attendanceLogs, setAttendanceLogs] = useState([]);
  const [reportLogs, setReportLogs] = useState([]);

  // Today's Status State
  const [attendanceMarked, setAttendanceMarked] = useState(false);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [todayReport, setTodayReport] = useState(null);

  // Form State - Daily Report
  const [workSummary, setWorkSummary] = useState('');
  const [tasksCompleted, setTasksCompleted] = useState('');
  const [hoursWorked, setHoursWorked] = useState('');

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  // Fetch today's check-in status
  const checkTodayAttendance = async () => {
    try {
      const res = await axios.get(`${API_URL}/attendance/today`);
      setAttendanceMarked(res.data.marked);
      setTodayAttendance(res.data.attendance || null);
    } catch (err) {
      console.error('Error fetching today attendance:', err.message);
    }
  };

  // Fetch today's report submission status
  const checkTodayReport = async () => {
    try {
      const res = await axios.get(`${API_URL}/reports/today`);
      setReportSubmitted(res.data.submitted);
      setTodayReport(res.data.report || null);
    } catch (err) {
      console.error('Error fetching today report:', err.message);
    }
  };

  const fetchTasks = async () => {
    try {
      const res = await axios.get(`${API_URL}/tasks`);
      setTasks(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError('Failed to load tasks');
    }
  };

  const fetchAttendanceLogs = async () => {
    try {
      const res = await axios.get(`${API_URL}/attendance`);
      setAttendanceLogs(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Error fetching logs:', err.message);
    }
  };

  const fetchReportLogs = async () => {
    try {
      const res = await axios.get(`${API_URL}/reports`);
      setReportLogs(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Error fetching report logs:', err.message);
    }
  };

  const loadData = async () => {
    setLoading(true);
    setError('');
    await Promise.all([
      checkTodayAttendance(),
      checkTodayReport(),
      fetchTasks(),
      fetchAttendanceLogs(),
      fetchReportLogs(),
    ]);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Mark Attendance (Check-in)
  const handleCheckIn = async () => {
    setError('');
    setSuccess('');
    try {
      const res = await axios.post(`${API_URL}/attendance`);
      setSuccess(`Check-in recorded! You checked in ${res.data.status === 'on-time' ? 'on-time' : 'late'}.`);
      setAttendanceMarked(true);
      setTodayAttendance(res.data);
      fetchAttendanceLogs();
    } catch (err) {
      setError(err.response?.data?.message || 'Check-in failed');
    }
  };

  // Mark Attendance (Check-out)
  const handleCheckOut = async () => {
    setError('');
    setSuccess('');
    try {
      const res = await axios.put(`${API_URL}/attendance/checkout`);
      setSuccess(`Check-out recorded at ${new Date(res.data.checkOutTime).toLocaleTimeString()}.`);
      setTodayAttendance(res.data);
      fetchAttendanceLogs();
    } catch (err) {
      setError(err.response?.data?.message || 'Check-out failed');
    }
  };

  // Update Task Status
  const handleTaskStatusChange = async (taskId, newStatus) => {
    setError('');
    setSuccess('');
    try {
      await axios.put(`${API_URL}/tasks/${taskId}`, { status: newStatus });
      setSuccess('Task status updated');
      fetchTasks();
    } catch (err) {
      setError('Failed to update task status');
    }
  };

  // Submit Work Report
  const handleSubmitReport = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!workSummary || !tasksCompleted || !hoursWorked) {
      return setError('Please fill in all fields of the report');
    }

    try {
      const res = await axios.post(`${API_URL}/reports`, {
        workSummary,
        tasksCompleted,
        hoursWorked: Number(hoursWorked),
      });

      setSuccess('Work report submitted successfully!');
      setReportSubmitted(true);
      setTodayReport(res.data);
      fetchReportLogs();
    } catch (err) {
      setError(err.response?.data?.message || 'Report submission failed');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'in-progress': return 'warning';
      case 'pending': return 'default';
      default: return 'default';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Title greeting */}
      <Box mb={4}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          Welcome back, {user?.name}!
        </Typography>
        <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.6)' }}>
          {user?.designation} • {user?.department}
        </Typography>
      </Box>

      {/* Main Tabs Dashboard */}
      <Card className="glass-panel" sx={{ borderRadius: 4, overflow: 'hidden' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'rgba(255, 255, 255, 0.08)', px: 3, pt: 2 }}>
          <Tabs value={tabValue} onChange={handleTabChange} textColor="inherit" indicatorColor="primary" sx={{
            '& .MuiTabs-indicator': { bgcolor: '#06b6d4', height: 3 },
            '& .MuiTab-root': { fontWeight: 700, fontSize: '0.95rem', textTransform: 'none', minWidth: 100 }
          }}>
            <Tab label="Mark Attendance" />
            <Tab label="My Tasks" />
            <Tab label="Submit Report" />
          </Tabs>
        </Box>

        <Box sx={{ p: 3 }}>
          {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setError('')}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}
          {loading && (
            <Box display="flex" justifyContent="center" py={5}>
              <CircularProgress sx={{ color: '#06b6d4' }} />
            </Box>
          )}

          {/* TAB 1: ATTENDANCE CHECK IN */}
          <TabPanel value={tabValue} index={0}>
            <Grid container spacing={4} alignItems="center">
              <Grid item xs={12} md={6}>
                <Card sx={{ bgcolor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 3, p: 3, textAlign: 'center' }}>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 700 }}>Daily Attendance Check-In</Typography>
                  <Typography variant="body2" color="rgba(255,255,255,0.5)" paragraph>
                    Mark your attendance daily. Check-ins before 10:00 AM are recorded as On-Time. After 10:00 AM, they are marked Late.
                  </Typography>

                  <Box py={3} display="flex" justifyContent="center">
                    {attendanceMarked ? (
                      <Box display="flex" flexDirection="column" alignItems="center">
                        <CheckCircleOutlinedIcon sx={{ fontSize: 80, color: todayAttendance?.status === 'on-time' ? '#10b981' : '#ef4444', mb: 2 }} />
                        <Typography variant="h5" sx={{ fontWeight: 800, color: todayAttendance?.status === 'on-time' ? '#10b981' : '#ef4444' }}>
                          CHECKED IN {todayAttendance?.status === 'on-time' ? 'ON-TIME' : 'LATE'}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', mt: 1 }}>
                          Checked-in: {todayAttendance ? new Date(todayAttendance.checkInTime).toLocaleTimeString() : ''}
                        </Typography>

                        {todayAttendance?.checkOutTime ? (
                          <Typography variant="caption" sx={{ color: '#10b981', mt: 0.5, fontWeight: 'bold' }}>
                            Checked-out: {new Date(todayAttendance.checkOutTime).toLocaleTimeString()}
                          </Typography>
                        ) : (
                          <Button
                            variant="outlined"
                            onClick={handleCheckOut}
                            sx={{ mt: 2, borderColor: 'rgba(255,255,255,0.3)', color: '#fff' }}
                          >
                            Check Out Now
                          </Button>
                        )}
                      </Box>
                    ) : (
                      <Button
                        variant="contained"
                        onClick={handleCheckIn}
                        className="glow-btn"
                        sx={{
                          height: 120,
                          width: 120,
                          borderRadius: '50%',
                          textTransform: 'none',
                          fontWeight: 800,
                          fontSize: '1rem',
                          background: 'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
                          boxShadow: '0 8px 30px rgba(6, 182, 212, 0.4)',
                          color: '#fff',
                        }}
                      >
                        Check In
                      </Button>
                    )}
                  </Box>
                </Card>
              </Grid>

              {/* Attendance Log history */}
              <Grid item xs={12} md={6}>
                <Card sx={{ bgcolor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 3, p: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <HistoryIcon sx={{ color: '#06b6d4' }} /> Check-In Logs
                  </Typography>
                  <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', mb: 2 }} />

                  {attendanceLogs.length === 0 ? (
                    <Typography variant="body2" color="rgba(255,255,255,0.4)">No recent logs.</Typography>
                  ) : (
                    <Box sx={{ maxHeight: 220, overflowY: 'auto' }}>
                      {attendanceLogs.slice(0, 5).map((log) => (
                        <Box key={log._id} display="flex" justifyContent="space-between" alignItems="center" py={1.5} borderBottom="1px solid rgba(255,255,255,0.03)">
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>{log.date}</Typography>
                            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)' }}>
                              Time: {new Date(log.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </Typography>
                          </Box>
                          <Chip
                              label={(log.status || 'unknown').toUpperCase()}
                            size="small"
                            sx={{
                              fontSize: '0.65rem',
                              fontWeight: 800,
                              bgcolor: log.status === 'on-time' ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                              color: log.status === 'on-time' ? '#10b981' : '#ef4444',
                              border: `1px solid ${log.status === 'on-time' ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
                            }}
                          />
                        </Box>
                      ))}
                    </Box>
                  )}
                </Card>
              </Grid>
            </Grid>
          </TabPanel>

          {/* TAB 2: MY TASKS */}
          <TabPanel value={tabValue} index={1}>
            {!loading && tasks.length === 0 ? (
              <Typography textAlign="center" color="rgba(255,255,255,0.5)" py={4}>No tasks assigned to you.</Typography>
            ) : (
              <TableContainer component={Paper} sx={{ bgcolor: 'transparent', boxShadow: 'none', backgroundImage: 'none' }}>
                <Table>
                  <TableHead sx={{ bgcolor: 'rgba(255,255,255,0.02)' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Task Title</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Description</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Due Date</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Status</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Update Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {tasks.map((task) => (
                      <TableRow key={task._id} sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' } }}>
                        <TableCell sx={{ fontWeight: 600 }}>{task.title}</TableCell>
                        <TableCell sx={{ maxWidth: 300 }}>{task.description}</TableCell>
                        <TableCell>
                          {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}
                        </TableCell>
                        <TableCell>
                          <Chip
                              label={(task.status || 'pending').toUpperCase()}
                            color={getStatusColor(task.status)}
                            size="small"
                            sx={{ fontWeight: 700, fontSize: '0.7rem' }}
                          />
                        </TableCell>
                        <TableCell>
                          <TextField
                            select
                            size="small"
                            value={task.status}
                            onChange={(e) => handleTaskStatusChange(task._id, e.target.value)}
                            sx={{
                              minWidth: 130,
                              '& .MuiOutlinedInput-root': { borderRadius: 2, fontSize: '0.85rem' }
                            }}
                          >
                            <MenuItem value="pending">Pending</MenuItem>
                            <MenuItem value="in-progress">In Progress</MenuItem>
                            <MenuItem value="completed">Completed</MenuItem>
                          </TextField>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </TabPanel>

          {/* TAB 3: WORK REPORT SUBMISSION */}
          <TabPanel value={tabValue} index={2}>
            <Grid container spacing={4}>
              <Grid item xs={12} md={7}>
                <Card sx={{ bgcolor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 3, p: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
                    <AssignmentIcon sx={{ color: '#06b6d4' }} /> Daily Work Report Form
                  </Typography>

                  {reportSubmitted ? (
                    <Box sx={{ py: 2 }}>
                      <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
                        You have already submitted your daily work report for today.
                      </Alert>
                      <Card sx={{ bgcolor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)', p: 3, borderRadius: 2 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>Today's Submission Detail</Typography>
                        <Typography variant="caption" color="rgba(255,255,255,0.4)">
                          Submitted: {todayReport ? new Date(todayReport.submittedAt).toLocaleString() : ''}
                        </Typography>
                        <Box mt={2}>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>Work Summary:</Typography>
                          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mt: 0.5, whiteSpace: 'pre-wrap' }}>
                            {todayReport?.workSummary}
                          </Typography>

                          <Typography variant="body2" sx={{ fontWeight: 600, mt: 1.5 }}>Tasks Completed:</Typography>
                          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mt: 0.5, whiteSpace: 'pre-wrap' }}>
                            {todayReport?.tasksCompleted}
                          </Typography>

                          <Typography variant="body2" sx={{ fontWeight: 600, mt: 1.5 }}>Hours Logged:</Typography>
                          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.7)', mt: 0.5 }}>
                            {todayReport?.hoursWorked} hours
                          </Typography>
                        </Box>
                      </Card>
                    </Box>
                  ) : (
                    <form onSubmit={handleSubmitReport}>
                      <TextField
                        fullWidth
                        label="What tasks did you work on today?"
                        multiline
                        rows={3}
                        margin="normal"
                        value={workSummary}
                        onChange={(e) => setWorkSummary(e.target.value)}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                      />

                      <TextField
                        fullWidth
                        label="Specific deliverables completed today"
                        multiline
                        rows={2}
                        margin="normal"
                        value={tasksCompleted}
                        onChange={(e) => setTasksCompleted(e.target.value)}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                      />

                      <TextField
                        fullWidth
                        label="Total hours worked"
                        type="number"
                        margin="normal"
                        value={hoursWorked}
                        onChange={(e) => setHoursWorked(e.target.value)}
                        inputProps={{ step: 0.5, min: 0, max: 24 }}
                        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                      />

                      <Button
                        type="submit"
                        variant="contained"
                        startIcon={<SendIcon />}
                        className="glow-btn"
                        sx={{
                          mt: 3,
                          py: 1.25,
                          px: 4,
                          borderRadius: 2,
                          textTransform: 'none',
                          fontWeight: 700,
                          background: 'linear-gradient(90deg, #6366f1 0%, #06b6d4 100%)',
                          color: '#fff',
                        }}
                      >
                        Submit Report
                      </Button>
                    </form>
                  )}
                </Card>
              </Grid>

              {/* Past Reports Log */}
              <Grid item xs={12} md={5}>
                <Card sx={{ bgcolor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 3, p: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <HistoryIcon sx={{ color: '#06b6d4' }} /> Report History
                  </Typography>
                  <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', mb: 2 }} />

                  {reportLogs.length === 0 ? (
                    <Typography variant="body2" color="rgba(255,255,255,0.4)">No reports submitted yet.</Typography>
                  ) : (
                    <Box sx={{ maxHeight: 380, overflowY: 'auto' }}>
                      {reportLogs.map((log) => (
                        <Box key={log._id} py={2} borderBottom="1px solid rgba(255,255,255,0.03)">
                          <Box display="flex" justifyContent="space-between" alignItems="center">
                            <Typography variant="body2" sx={{ fontWeight: 700 }}>{log.date}</Typography>
                            <Typography variant="body2" sx={{ fontWeight: 800, color: '#06b6d4' }}>{log.hoursWorked} hrs</Typography>
                          </Box>
                          <Typography variant="caption" display="block" color="rgba(255,255,255,0.4)" sx={{ mb: 1 }}>
                            Submitted: {new Date(log.submittedAt).toLocaleTimeString()}
                          </Typography>
                          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', lineBreak: 'anywhere' }} noWrap>
                            {log.workSummary.length > 80 ? `${log.workSummary.slice(0, 80)}...` : log.workSummary}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  )}
                </Card>
              </Grid>
            </Grid>
          </TabPanel>
        </Box>
      </Card>
    </Container>
  );
};

export default EmployeeDashboard;
