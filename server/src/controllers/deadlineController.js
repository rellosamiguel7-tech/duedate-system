
const db = require('../config/db');

// GET ALL DEADLINES
exports.getAllDeadlines = (req, res) => {
    const sql = 'SELECT * FROM deadlines ORDER BY due_date ASC';

    db.query(sql, (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json(results);
    });
};

// GET DEADLINE BY ID
exports.getDeadlineById = (req, res) => {
    const sql = 'SELECT * FROM deadlines WHERE id = ?';

    db.query(sql, [req.params.id], (err, results) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: 'Deadline not found' });
        }

        res.json(results[0]);
    });
};

// CREATE DEADLINE
exports.createDeadline = (req, res) => {
    const {
        title,
        description,
        category,
        priority,
        due_date
    } = req.body;

    if (!title || !due_date) {
        return res.status(400).json({
            message: 'Title and due date are required'
        });
    }

    const sql = `
        INSERT INTO deadlines
        (title, description, category, priority, due_date)
        VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            title,
            description || null,
            category || null,
            priority || 'Medium',
            due_date
        ],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.status(201).json({
                message: 'Deadline created successfully',
                id: result.insertId
            });
        }
    );
};

// UPDATE DEADLINE
exports.updateDeadline = (req, res) => {
    const {
        title,
        description,
        category,
        priority,
        due_date,
        status
    } = req.body;

    const sql = `
        UPDATE deadlines
        SET title = COALESCE(?, title),
            description = COALESCE(?, description),
            category = COALESCE(?, category),
            priority = COALESCE(?, priority),
            due_date = COALESCE(?, due_date),
            status = COALESCE(?, status)
        WHERE id = ?
    `;

    db.query(
        sql,
        [
            title ?? null,
            description ?? null,
            category ?? null,
            priority ?? null,
            due_date ?? null,
            status ?? null,
            req.params.id
        ],
        (err, result) => {
            if (err) {
                console.error('Update deadline error:', err);
                return res.status(500).json({ error: err.message });
            }

            if (result.affectedRows === 0) {
                return res.status(404).json({
                    message: 'Deadline not found'
                });
            }

            res.json({
                message: 'Deadline updated successfully'
            });
        }
    );
};

// DELETE DEADLINE
exports.deleteDeadline = (req, res) => {
    const sql = 'DELETE FROM deadlines WHERE id = ?';

    db.query(sql, [req.params.id], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: 'Deadline not found'
            });
        }

        res.json({
            message: 'Deadline deleted successfully'
        });
    });
};
