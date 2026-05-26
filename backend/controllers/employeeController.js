const User = require('../models/User');
const Task = require('../models/Task');
const Attendance = require('../models/Attendance');
const Report = require('../models/Report');

// @desc    Get all employees
// @route   GET /api/employees
// @access  Private/Admin
const getEmployees = async (req, res) => {
  try {
    const employees = await User.find({ role: 'employee' }).select('-password');
    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new employee
// @route   POST /api/employees
// @access  Private/Admin
const createEmployee = async (req, res) => {
  const { name, email, password, department, designation } = req.body;

  try {
    const employeeExists = await User.findOne({ email });

    if (employeeExists) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const employee = await User.create({
      name,
      email,
      password, // pre-save hook will hash it
      role: 'employee',
      department: department || '',
      designation: designation || '',
    });

    res.status(201).json({
      _id: employee._id,
      name: employee.name,
      email: employee.email,
      role: employee.role,
      department: employee.department,
      designation: employee.designation,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update employee
// @route   PUT /api/employees/:id
// @access  Private/Admin
const updateEmployee = async (req, res) => {
  const { name, email, password, department, designation } = req.body;

  try {
    const employee = await User.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Check if updating email to one that already exists
    if (email && email !== employee.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ message: 'Email is already in use by another user' });
      }
      employee.email = email;
    }

    employee.name = name || employee.name;
    employee.department = department !== undefined ? department : employee.department;
    employee.designation = designation !== undefined ? designation : employee.designation;

    if (password) {
      employee.password = password; // pre-save hook will hash it
    }

    const updatedEmployee = await employee.save();

    res.json({
      _id: updatedEmployee._id,
      name: updatedEmployee.name,
      email: updatedEmployee.email,
      role: updatedEmployee.role,
      department: updatedEmployee.department,
      designation: updatedEmployee.designation,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete employee
// @route   DELETE /api/employees/:id
// @access  Private/Admin
const deleteEmployee = async (req, res) => {
  try {
    const employee = await User.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    if (employee.role === 'admin') {
      return res.status(400).json({ message: 'Cannot delete admin account via employee routes' });
    }

    // Remove employee record
    await User.deleteOne({ _id: req.params.id });

    // Clean up related data
    await Task.deleteMany({ assignedTo: req.params.id });
    await Attendance.deleteMany({ employee: req.params.id });
    await Report.deleteMany({ employee: req.params.id });

    res.json({ message: 'Employee and all associated records deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
};
