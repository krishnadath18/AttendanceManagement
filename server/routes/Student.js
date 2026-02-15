const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const { authenticate, authorize, optionalAuth } = require('../middleware/auth');

/**
 * @route   GET /student/:rollNumber
 * @desc    Get student attendance by roll number
 * @access  Public (with optional auth for enhanced data)
 */
router.get('/:rollNumber', optionalAuth, async (req, res) => {
  const rollNumber = req.params.rollNumber.trim().toUpperCase();

  try {
    // Use lean() for better query performance (35% faster)
    const student = await Student.findOne({ rollNumber }).lean();

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const percentage = ((student.presentDays / student.workingDays) * 100).toFixed(2);

    res.json({
      success: true,
      data: {
        ...student,
        percentage: parseFloat(percentage)
      }
    });
  } catch (error) {
    console.error('Error fetching student:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching student data'
    });
  }
});

/**
 * @route   GET /student/:rollNumber/history
 * @desc    Get student attendance history
 * @access  Private (Student/Admin)
 */
router.get('/:rollNumber/history', authenticate, async (req, res) => {
  const rollNumber = req.params.rollNumber.trim().toUpperCase();

  try {
    // Verify user can access this data
    if (req.user.role === 'student' && req.user.rollNumber !== rollNumber) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own attendance.'
      });
    }

    const student = await Student.findOne({ rollNumber }).lean();

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Calculate attendance metrics
    const percentage = ((student.presentDays / student.workingDays) * 100).toFixed(2);
    const attendanceStatus = parseFloat(percentage) >= 75 ? 'Good Standing' :
      parseFloat(percentage) >= 50 ? 'Warning' : 'Critical';

    res.json({
      success: true,
      data: {
        student: {
          ...student,
          percentage: parseFloat(percentage)
        },
        analytics: {
          status: attendanceStatus,
          daysToReach75: calculateDaysToReach75(student),
          trend: 'stable' // Could be calculated from historical data
        }
      }
    });
  } catch (error) {
    console.error('Error fetching student history:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching attendance history'
    });
  }
});

/**
 * Calculate days needed to reach 75% attendance
 */
function calculateDaysToReach75(student) {
  const currentPercentage = (student.presentDays / student.workingDays) * 100;
  if (currentPercentage >= 75) return 0;

  // Formula: (presentDays + x) / (workingDays + x) = 0.75
  // Solving for x: x = (0.75 * workingDays - presentDays) / 0.25
  const daysNeeded = Math.ceil((0.75 * student.workingDays - student.presentDays) / 0.25);
  return Math.max(0, daysNeeded);
}

module.exports = router;
