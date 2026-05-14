const {
    getAllInvestors,
    getInvestor,
    getInvestorHoldings,
    getInvestorNetworth,
    getInvestorTransactions
} = require('../models/investorModel')

const getInvestorController = async (req, res) => {

    try {

        const { investorId } = req.params;

        const investor = await getInvestor(investorId);

        if (!investor) {
            return res.status(404).json({
                message: "Investor not found"
            });
        }

        return res.json(investor);

    } catch (err) {

        return res.status(500).json({
            message: err.message
        });

    }

};

const getInvestorsController = async (req, res) => {

    try {

        const investors = await getAllInvestors();

        return res.json(investors);

    } catch (err) {

        return res.status(500).json({
            message: err.message
        });

    }

};

const getHoldingsController = async (req, res) => {

    try {

        const { investorId } = req.params;

        const holdings = await getInvestorHoldings(investorId);

        return res.json(holdings);

    } catch (err) {

        return res.status(500).json({
            message: err.message
        });

    }

};

const getNetworthController = async (req, res) => {

    try {

        const { investorId } = req.params;

        const networth = await getInvestorNetworth(investorId);

        return res.json(networth);

    } catch (err) {

        return res.status(500).json({
            message: err.message
        });

    }

};

const getTransactionsController = async (req, res) => {

    try {

        const { investorId } = req.params;

        const transactions = await getInvestorTransactions(investorId);

        return res.json(transactions);

    } catch (err) {

        return res.status(500).json({
            message: err.message
        });

    }

};


module.exports = {
    getInvestorsController,
    getInvestorController,
    getHoldingsController,
    getNetworthController,
    getTransactionsController
}
