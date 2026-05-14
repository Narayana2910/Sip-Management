const { getDashboardSummary } = require('../models/dashboardModel');

const getDashboardSummaryController = async (
    req,
    res
) => {
    try {
        const summary = await getDashboardSummary();

        return res.json(summary);
    } catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
};

module.exports = {
    getDashboardSummaryController
};
