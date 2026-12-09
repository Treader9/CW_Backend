const { getDashboardCounts, getOverdueLoans, getLowStockBooks } = require('../models/dashboardModel.js');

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

module.exports = { getDashboard };