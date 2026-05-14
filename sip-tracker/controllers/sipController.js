const {
    getAllSips,
    getSipById,
    createSip,
    processSip,
    getSipTransactions
} = require('../models/sipModel');

const getSipsController = async (req, res) => {

    try {

        const sips = await getAllSips();

        return res.json(sips);

    } catch (err) {

        return res.status(500).json({
            message: err.message
        });

    }

};

const getSipController = async (req, res) => {

    try {

        const { sipId } = req.params;

        const sip = await getSipById(sipId);

        if (!sip) {

            return res.status(404).json({
                message: "SIP not found"
            });

        }

        return res.json(sip);

    } catch (err) {

        return res.status(
            err.statusCode || 500
        ).json({
            message: err.message
        });

    }

};

const createSipController = async (req, res) => {

    try {

        const {
            investor_id: investorId,
            fund_id: fundId,
            sip_amount: sipAmount,
            sip_date: sipDate,
            frequency,
            start_date: startDate,
            status = 'Active'
        } = req.body;

        if (!investorId || !fundId) {
            return res.status(400).json({
                message: "Investor and fund are required"
            });
        }

        if (
            sipAmount === undefined
            || sipAmount === null
            || Number.isNaN(Number(sipAmount))
            || Number(sipAmount) <= 0
        ) {
            return res.status(400).json({
                message: "A valid SIP amount greater than 0 is required"
            });
        }

        if (!sipDate || !startDate || !frequency) {
            return res.status(400).json({
                message: "SIP date, start date, and frequency are required"
            });
        }

        const createdSip = await createSip({
            investorId,
            fundId,
            sipAmount: Number(sipAmount),
            sipDate,
            frequency,
            startDate,
            status
        });

        return res.status(201).json({
            message: "SIP created successfully",
            sip: createdSip
        });

    } catch (err) {

        return res.status(
            err.statusCode || 500
        ).json({
            message: err.message
        });

    }

};

const processSipController = async (req, res) => {

    try {

        const { sipId } = req.params;

        const result = await processSip(sipId);

        return res.json({
            message: "SIP processed successfully",
            transaction: result
        });

    } catch (err) {

        return res.status(
            err.statusCode || 500
        ).json({
            message: err.message
        });

    }

};

const getSipTransactionsController = async (
    req,
    res
) => {

    try {

        const { sipId } = req.params;

        const transactions =
            await getSipTransactions(sipId);

        return res.json(transactions);

    } catch (err) {

        return res.status(500).json({
            message: err.message
        });

    }

};

module.exports = {
    getSipsController,
    getSipController,
    createSipController,
    processSipController,
    getSipTransactionsController
};
