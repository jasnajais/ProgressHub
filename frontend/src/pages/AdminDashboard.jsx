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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Chip,
  IconButton,
  Alert,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  Divider,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import RefreshIcon from '@mui/icons-material/Refresh';
import WorkIcon from '@mui/icons-material/Work';
import PeopleIcon from '@mui/icons-material/People';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import AssignmentIcon from '@mui/icons-material/Assignment';

const TabPanel = (props) => {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`admin-tabpanel-${index}`}
      aria-labelledby={`admin-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

const AdminDashboard = () => {
  const { API_URL } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Data states
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [reports, setReports] = useState([]);

  // Modal Dialog states
  const [employeeDialogOpen, setEmployeeDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null); // null for create, employee object for edit
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);

  // Form states - Employee
  const [empName, setEmpName] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empPassword, setEmpPassword] = useState('');
  const [empDepartment, setEmpDepartment] = useState('');
  const [empDesignation, setEmpDesignation] = useState('');

  // Form states - Task
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskAssignedTo, setTaskAssignedTo] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');

  const fetchEmployees = async () => {
    try {
      const res = await axios.get(`${API_URL}/employees`);
      setEmployees(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError('Failed to fetch employees');
    }
  };

  const fetchTasks = async () => {
    try {
      const res = await axios.get(`${API_URL}/tasks`);
      setTasks(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError('Failed to fetch tasks');
    }
  };

  const fetchAttendance = async () => {
    try {
      const res = await axios.get(`${API_URL}/attendance`);
      setAttendance(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError('Failed to fetch attendance logs');
    }
  };

  const fetchReports = async () => {
    try {
      const res = await axios.get(`${API_URL}/reports`);
      setReports(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError('Failed to fetch work reports');
    }
  };

  const loadAllData = async () => {
    setLoading(true);
    setError('');
    await Promise.all([
      fetchEmployees(),
      fetchTasks(),
      fetchAttendance(),
      fetchReports(),
    ]);
    setLoading(false);
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  // Open Employee Modal Dialog
  const handleOpenEmployeeDialog = (emp = null) => {
    if (emp) {
      setEditingEmployee(emp);
      setEmpName(emp.name);
      setEmpEmail(emp.email);
      setEmpPassword(''); // leave password blank on edit
      setEmpDepartment(emp.department || '');
      setEmpDesignation(emp.designation || '');
    } else {
      setEditingEmployee(null);
      setEmpName('');
      setEmpEmail('');
      setEmpPassword('');
      setEmpDepartment('');
      setEmpDesignation('');
    }
    setEmployeeDialogOpen(true);
  };

  // Save/Update Employee
  const handleSaveEmployee = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!empName || !empEmail || (!editingEmployee && !empPassword)) {
      return setError('Please fill in name, email, and password');
    }

    try {
      const payload = {
        name: empName,
        email: empEmail,
        department: empDepartment,
        designation: empDesignation,
      };
      if (empPassword) {
        payload.password = empPassword;
      }

      if (editingEmployee) {
        // Update Employee
        await axios.put(`${API_URL}/employees/${editingEmployee._id}`, payload);
        setSuccess('Employee updated successfully');
      } else {
        // Create Employee
        await axios.post(`${API_URL}/employees`, payload);
        setSuccess('Employee added successfully');
      }

      setEmployeeDialogOpen(false);
      fetchEmployees();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save employee');
    }
  };

  // Delete Employee
  const handleDeleteEmployee = async (id) => {
    if (!window.confirm('Are you sure you want to delete this employee? This will also remove all their tasks, reports, and attendance logs.')) {
      return;
    }
    setError('');
    setSuccess('');
    try {
      await axios.delete(`${API_URL}/employees/${id}`);
      setSuccess('Employee and their records deleted successfully');
      loadAllData();
    } catch (err) {
      setError('Failed to delete employee');
    }
  };

  // Save Task
  const handleSaveTask = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!taskTitle || !taskDescription || !taskAssignedTo) {
      return setError('Please fill in task title, description, and assign to an employee');
    }

    try {
      await axios.post(`${API_URL}/tasks`, {
        title: taskTitle,
        description: taskDescription,
        assignedTo: taskAssignedTo,
        dueDate: taskDueDate || undefined,
      });

      setSuccess('Task assigned successfully');
      setTaskDialogOpen(false);
      // Reset task fields
      setTaskTitle('');
      setTaskDescription('');
      setTaskAssignedTo('');
      setTaskDueDate('');
      fetchTasks();
    } catch (err) {
      setError('Failed to assign task');
    }
  };

  // Delete Task
  const handleDeleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }
    setError('');
    try {
      await axios.delete(`${API_URL}/tasks/${id}`);
      setSuccess('Task deleted successfully');
      fetchTasks();
    } catch (err) {
      setError('Failed to delete task');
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
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      {/* Overview Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <Card className="glass-panel" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', fontWeight: 600 }}>Total Employees</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, mt: 1 }}>{employees.length}</Typography>
              </Box>
              <PeopleIcon sx={{ fontSize: 40, color: '#6366f1' }} />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card className="glass-panel" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', fontWeight: 600 }}>Active Tasks</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, mt: 1 }}>
                  {tasks.filter(t => t.status !== 'completed').length}
                </Typography>
              </Box>
              <AssignmentIcon sx={{ fontSize: 40, color: '#06b6d4' }} />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card className="glass-panel" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', fontWeight: 600 }}>On-Time Today</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, mt: 1 }}>
                  {attendance.filter(a => {
                    const todayStr = new Date().toLocaleDateString('en-CA');
                    return a.date === todayStr && a.status === 'on-time';
                  }).length}
                </Typography>
              </Box>
              <AccessTimeIcon sx={{ fontSize: 40, color: '#10b981' }} />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card className="glass-panel" sx={{ borderRadius: 3 }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', fontWeight: 600 }}>Reports Submitted</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, mt: 1 }}>
                  {reports.filter(r => r.date === new Date().toLocaleDateString('en-CA')).length}
                </Typography>
              </Box>
              <WorkIcon sx={{ fontSize: 40, color: '#f59e0b' }} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Tabs Panel */}
      <Card className="glass-panel" sx={{ borderRadius: 4, overflow: 'hidden' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'rgba(255, 255, 255, 0.08)', px: 3, pt: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
          <Tabs value={tabValue} onChange={handleTabChange} textColor="inherit" indicatorColor="primary" sx={{
            '& .MuiTabs-indicator': { bgcolor: '#6366f1', height: 3 },
            '& .MuiTab-root': { fontWeight: 700, fontSize: '0.95rem', textTransform: 'none', minWidth: 100 }
          }}>
            <Tab label="Employees" />
            <Tab label="Tasks" />
            <Tab label="Attendance" />
            <Tab label="Daily Reports" />
          </Tabs>

          <Box display="flex" gap={1} mb={1}>
            <IconButton onClick={loadAllData} color="inherit" sx={{ bgcolor: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
              <RefreshIcon />
            </IconButton>

            {tabValue === 0 && (
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenEmployeeDialog()} sx={{
                borderRadius: '8px', textTransform: 'none', fontWeight: 600, background: 'linear-gradient(90deg, #6366f1 0%, #06b6d4 100%)', color: '#fff'
              }}>
                Add Employee
              </Button>
            )}

            {tabValue === 1 && (
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => setTaskDialogOpen(true)} sx={{
                borderRadius: '8px', textTransform: 'none', fontWeight: 600, background: 'linear-gradient(90deg, #6366f1 0%, #06b6d4 100%)', color: '#fff'
              }}>
                Assign Task
              </Button>
            )}
          </Box>
        </Box>

        <Box sx={{ p: 3 }}>
          {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setError('')}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}
          {loading && (
            <Box display="flex" justifyContent="center" py={5}>
              <CircularProgress sx={{ color: '#6366f1' }} />
            </Box>
          )}

          {/* TAB 1: EMPLOYEES */}
          <TabPanel value={tabValue} index={0}>
            {!loading && employees.length === 0 ? (
              <Typography textAlign="center" color="rgba(255,255,255,0.5)">No employees registered yet. Click "Add Employee" to create one.</Typography>
            ) : (
              <TableContainer component={Paper} sx={{ bgcolor: 'transparent', boxShadow: 'none', backgroundImage: 'none' }}>
                <Table>
                  <TableHead sx={{ bgcolor: 'rgba(255,255,255,0.02)' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Name</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Email</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Department</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Designation</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {employees.map((emp) => (
                      <TableRow key={emp._id} sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' } }}>
                        <TableCell sx={{ fontWeight: 600 }}>{emp.name}</TableCell>
                        <TableCell>{emp.email}</TableCell>
                        <TableCell>{emp.department || '-'}</TableCell>
                        <TableCell>{emp.designation || '-'}</TableCell>
                        <TableCell align="right">
                          <IconButton onClick={() => handleOpenEmployeeDialog(emp)} color="primary" sx={{ mr: 1 }}>
                            <EditIcon />
                          </IconButton>
                          <IconButton onClick={() => handleDeleteEmployee(emp._id)} sx={{ color: '#ef4444' }}>
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </TabPanel>

          {/* TAB 2: TASKS */}
          <TabPanel value={tabValue} index={1}>
            {!loading && tasks.length === 0 ? (
              <Typography textAlign="center" color="rgba(255,255,255,0.5)">No tasks assigned yet. Click "Assign Task" to create one.</Typography>
            ) : (
              <TableContainer component={Paper} sx={{ bgcolor: 'transparent', boxShadow: 'none', backgroundImage: 'none' }}>
                <Table>
                  <TableHead sx={{ bgcolor: 'rgba(255,255,255,0.02)' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Task Details</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Assigned To</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Due Date</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Status</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {tasks.map((task) => (
                      <TableRow key={task._id} sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' } }}>
                        <TableCell sx={{ maxWidth: 300 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{task.title}</Typography>
                          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                            {task.description}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {task.assignedTo ? (
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>{task.assignedTo.name}</Typography>
                              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                                {task.assignedTo.department}
                              </Typography>
                            </Box>
                          ) : (
                            <Typography color="error" variant="body2">Unassigned</Typography>
                          )}
                        </TableCell>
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
                        <TableCell align="right">
                          <IconButton onClick={() => handleDeleteTask(task._id)} sx={{ color: '#ef4444' }}>
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </TabPanel>

          {/* TAB 3: ATTENDANCE */}
          <TabPanel value={tabValue} index={2}>
            {!loading && attendance.length === 0 ? (
              <Typography textAlign="center" color="rgba(255,255,255,0.5)">No attendance logs recorded yet.</Typography>
            ) : (
              <TableContainer component={Paper} sx={{ bgcolor: 'transparent', boxShadow: 'none', backgroundImage: 'none' }}>
                <Table>
                  <TableHead sx={{ bgcolor: 'rgba(255,255,255,0.02)' }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Employee</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Department</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Check-in Date</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Check-in Time</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Check-out Time</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'rgba(255,255,255,0.7)' }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {attendance.map((log) => (
                      <TableRow key={log._id} sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' } }}>
                        <TableCell sx={{ fontWeight: 600 }}>{log.employee?.name || 'Deleted Employee'}</TableCell>
                        <TableCell>{log.employee?.department || '-'}</TableCell>
                        <TableCell>{log.date}</TableCell>
                        <TableCell>{new Date(log.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</TableCell>
                        <TableCell>{log.checkOutTime ? new Date(log.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '-'}</TableCell>
                        <TableCell>
                          <Chip
                              label={(log.status || 'unknown').toUpperCase()}
                            size="small"
                            className={log.status === 'on-time' ? 'pulse-on-time' : 'pulse-late'}
                            sx={{
                              fontWeight: 800,
                              fontSize: '0.7rem',
                              bgcolor: log.status === 'on-time' ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                              color: log.status === 'on-time' ? '#10b981' : '#ef4444',
                              border: `1px solid ${log.status === 'on-time' ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}`,
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </TabPanel>

          {/* TAB 4: DAILY REPORTS */}
          <TabPanel value={tabValue} index={3}>
            {!loading && reports.length === 0 ? (
              <Typography textAlign="center" color="rgba(255,255,255,0.5)">No daily reports submitted yet.</Typography>
            ) : (
              <List sx={{ width: '100%', bgcolor: 'transparent' }}>
                {reports.map((report, idx) => (
                  <React.Fragment key={report._id}>
                    {idx > 0 && <Divider variant="inset" component="li" sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />}
                    <ListItem alignItems="flex-start" sx={{ py: 3 }}>
                      <Grid container spacing={2}>
                        <Grid item xs={12} md={3}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#6366f1' }}>
                            {report.employee?.name || 'Deleted Employee'}
                          </Typography>
                          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)', mt: 0.5 }}>
                            {report.employee?.designation} • {report.employee?.department}
                          </Typography>
                          <Typography variant="caption" display="block" sx={{ mt: 1, color: 'rgba(255,255,255,0.4)' }}>
                            Submitted: {new Date(report.submittedAt).toLocaleString()}
                          </Typography>
                          {/* 4 PM indicator */}
                          <Box mt={1}>
                            {new Date(report.submittedAt).getHours() < 16 ? (
                              <Chip label="Before 4:00 PM" size="small" variant="outlined" sx={{ color: '#f59e0b', borderColor: '#f59e0b', fontSize: '0.65rem' }} />
                            ) : (
                              <Chip label="After 4:00 PM" size="small" variant="outlined" sx={{ color: '#10b981', borderColor: '#10b981', fontSize: '0.65rem' }} />
                            )}
                          </Box>
                        </Grid>
                        <Grid item xs={12} md={7}>
                          <Typography variant="body1" sx={{ fontWeight: 600 }}>Work Summary:</Typography>
                          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', mt: 0.5, whiteSpace: 'pre-wrap' }}>
                            {report.workSummary}
                          </Typography>

                          <Typography variant="body1" sx={{ fontWeight: 600, mt: 2 }}>Tasks Completed:</Typography>
                          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', mt: 0.5, whiteSpace: 'pre-wrap' }}>
                            {report.tasksCompleted}
                          </Typography>
                        </Grid>
                        <Grid item xs={12} md={2} textAlign={{ md: 'right' }}>
                          <Box sx={{ bgcolor: 'rgba(99, 102, 241, 0.08)', borderRadius: 2, p: 2, display: 'inline-block', minWidth: 100 }}>
                            <Typography variant="caption" display="block" sx={{ color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>HOURS WORKED</Typography>
                            <Typography variant="h5" sx={{ fontWeight: 800, color: '#818cf8', mt: 0.5 }}>{report.hoursWorked} hrs</Typography>
                          </Box>
                        </Grid>
                      </Grid>
                    </ListItem>
                  </React.Fragment>
                ))}
              </List>
            )}
          </TabPanel>
        </Box>
      </Card>

      {/* DIALOG: ADD/EDIT EMPLOYEE */}
      <Dialog open={employeeDialogOpen} onClose={() => setEmployeeDialogOpen(false)} PaperProps={{
        className: 'glass-panel',
        sx: { borderRadius: 3, maxWidth: 500, width: '100%' }
      }}>
        <form onSubmit={handleSaveEmployee}>
          <DialogTitle sx={{ fontWeight: 800, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            {editingEmployee ? 'Edit Employee Details' : 'Add New Employee'}
          </DialogTitle>
          <DialogContent sx={{ py: 3 }}>
            <TextField
              fullWidth
              label="Name"
              margin="dense"
              value={empName}
              onChange={(e) => setEmpName(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 }, mt: 2 }}
            />
            <TextField
              fullWidth
              label="Email"
              margin="dense"
              value={empEmail}
              onChange={(e) => setEmpEmail(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 }, mt: 2 }}
            />
            <TextField
              fullWidth
              label={editingEmployee ? 'Password (leave blank to keep current)' : 'Password'}
              type="password"
              margin="dense"
              value={empPassword}
              onChange={(e) => setEmpPassword(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 }, mt: 2 }}
            />
            <TextField
              fullWidth
              label="Department"
              margin="dense"
              value={empDepartment}
              onChange={(e) => setEmpDepartment(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 }, mt: 2 }}
            />
            <TextField
              fullWidth
              label="Designation"
              margin="dense"
              value={empDesignation}
              onChange={(e) => setEmpDesignation(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 }, mt: 2 }}
            />
          </DialogContent>
          <DialogActions sx={{ p: 3, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <Button onClick={() => setEmployeeDialogOpen(false)} color="inherit" sx={{ fontWeight: 600 }}>Cancel</Button>
            <Button type="submit" variant="contained" sx={{
              borderRadius: '8px', textTransform: 'none', fontWeight: 600, background: 'linear-gradient(90deg, #6366f1 0%, #06b6d4 100%)', color: '#fff'
            }}>Save Employee</Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* DIALOG: ASSIGN TASK */}
      <Dialog open={taskDialogOpen} onClose={() => setTaskDialogOpen(false)} PaperProps={{
        className: 'glass-panel',
        sx: { borderRadius: 3, maxWidth: 500, width: '100%' }
      }}>
        <form onSubmit={handleSaveTask}>
          <DialogTitle sx={{ fontWeight: 800, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            Assign Task
          </DialogTitle>
          <DialogContent sx={{ py: 3 }}>
            <TextField
              fullWidth
              label="Task Title"
              margin="dense"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 }, mt: 2 }}
            />
            <TextField
              fullWidth
              label="Description"
              margin="dense"
              multiline
              rows={3}
              value={taskDescription}
              onChange={(e) => setTaskDescription(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 }, mt: 2 }}
            />
            <TextField
              fullWidth
              select
              label="Assign To"
              margin="dense"
              value={taskAssignedTo}
              onChange={(e) => setTaskAssignedTo(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 }, mt: 2 }}
            >
              {employees.map((emp) => (
                <MenuItem key={emp._id} value={emp._id}>
                  {emp.name} ({emp.department || 'No Dept'})
                </MenuItem>
              ))}
            </TextField>
            <TextField
              fullWidth
              label="Due Date"
              type="date"
              margin="dense"
              value={taskDueDate}
              onChange={(e) => setTaskDueDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 }, mt: 2 }}
            />
          </DialogContent>
          <DialogActions sx={{ p: 3, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <Button onClick={() => setTaskDialogOpen(false)} color="inherit" sx={{ fontWeight: 600 }}>Cancel</Button>
            <Button type="submit" variant="contained" sx={{
              borderRadius: '8px', textTransform: 'none', fontWeight: 600, background: 'linear-gradient(90deg, #6366f1 0%, #06b6d4 100%)', color: '#fff'
            }}>Assign</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
};

export default AdminDashboard;
