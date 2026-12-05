
const express = require('express');
const router = express.Router();

const {
    getAllDeadlines,
    getDeadlineById,
    createDeadline,
    updateDeadline,
    deleteDeadline
} = require('../controllers/deadlineController');

// Get all deadlines
router.get('/', getAllDeadlines);

// Get one deadline
router.get('/:id', getDeadlineById);

// Create a deadline
router.post('/', createDeadline);

// Update a deadline
router.put('/:id', updateDeadline);

// Delete a deadline
router.delete('/:id', deleteDeadline);

module.exports = router;
