const {getAllFunds,updateFundNav,getFundById} = require('../models/fundModel');


const getFundsController = async (req, res) => {

    try {

        const funds = await getAllFunds();

        return res.json(funds);

    } catch (err) {

        return res.status(500).json({
            message: err.message
        });

    }

};

const updateNavController = async (req, res) => {

    try {

        const { fundId } = req.params;

        const { nav } = req.body;

        if (
            nav === undefined
            || nav === null
            || Number.isNaN(Number(nav))
            || Number(nav) <= 0
        ) {

            return res.status(400).json({
                message: "A valid NAV greater than 0 is required"
            });

        }

        const fund = await getFundById(fundId);

        if (!fund) {

            return res.status(404).json({
                message: "Fund not found"
            });

        }

        const result = await updateFundNav(
            fundId,
            Number(nav)
        );

        return res.json({
            message: "NAV updated successfully",
            result
        });

    } catch (err) {

        return res.status(500).json({
            message: err.message
        });

    }

};

module.exports = {
    getFundsController,
    updateNavController
};
