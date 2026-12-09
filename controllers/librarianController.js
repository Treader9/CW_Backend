const { getDashboardCounts, getOverdueLoans, getLowStockBooks } = require('../models/dashboardModel.js');
const { listFines, markFinePaid } = require('../models/fineModel.js');

// Librarian + Admin: GET /api/librarian/dashboard
const getDashboard = async (req, res) => {
    try {
        const counts = await getDashboardCounts();
        const overdueLoans = await getOverdueLoans();
        const lowStockBooks = await getLowStockBooks();

        return res.status(200).json({
            counts: {
                ...counts,
                unpaid_total: Number(counts.unpaid_total)   // MySQL returns DECIMAL as text, e.g. "15.00"
            },
            overdue_loans: overdueLoans,
            low_stock_books: lowStockBooks
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Could not load dashboard' });
    }
};

const getAllFines = async (req, res) => {
    const status = req.query.status;
    if (status !== undefined && status !== 'UNPAID' && status !== 'PAID') {
        return res.status(400).json({ error: 'status must be UNPAID or PAID' });
    }
    try {
        const fines = await listFines(status);
        return res.status(200).json({ fines });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Could not load fines' });
    }
};

const confirmFinePaid = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid fine id' });

    try {
        const changed = await markFinePaid(id, req.user.id);
        if (!changed) {
            return res.status(409).json({ error: 'Fine not found or already paid' });
        }
        return res.status(200).json({ message: 'Fine marked as paid' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Could not update fine' });
    }
};

module.exports = { getDashboard, confirmFinePaid, getAllFines };