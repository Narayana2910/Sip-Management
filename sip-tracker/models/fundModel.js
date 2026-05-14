const { db } = require('../utility/dbManager');


const getAllFunds = () => {

    return new Promise((resolve, reject) => {

        db.all( 
            `SELECT
                mf.fund_id,
                mf.fund_name,
                mf.amc_name,
                mf.category,
                mf.latest_nav,
                mf.risk_level,
                COALESCE(
                    (
                        SELECT COUNT(*)
                        FROM sips s
                        WHERE s.fund_id = mf.fund_id
                    ),
                    0
                ) AS sip_count,
                COALESCE(
                    (
                        SELECT COUNT(DISTINCT t.investor_id)
                        FROM transactions t
                        WHERE t.fund_id = mf.fund_id
                        AND UPPER(t.status) = 'SUCCESS'
                    ),
                    0
                ) AS investor_count,
                COALESCE(
                    (
                        SELECT ROUND(
                            SUM(t.units_allocated * mf.latest_nav),
                            2
                        )
                        FROM transactions t
                        WHERE t.fund_id = mf.fund_id
                        AND UPPER(t.status) = 'SUCCESS'
                    ),
                    0
                ) AS current_aum
            FROM mutual_funds mf
            ORDER BY mf.fund_name`,
            (err, rows) => {
            if (err) {
                reject(err);
            } else {
                resolve(rows);
            }

        });

    });

};


const updateFundNav = (fundId, nav) => {

    return new Promise((resolve, reject) => {

        db.run(
            `UPDATE mutual_funds
            SET latest_nav = ?
            WHERE fund_id = ?`,
            [Number(nav),fundId],
            function(err) {

                if (err) {
                    reject(err);
                } else {

                    resolve({
                        updated: this.changes > 0
                    });

                }

            }
        );

    });

};

const getFundById = (fundId) => {

    return new Promise((resolve, reject) => {
        db.get(
            `select * from mutual_funds where fund_id=?`,[fundId],
             (err, row) => {

            if (err) {
                reject(err);
            } else {
                resolve(row);
            }

        });

    });

};

module.exports = {
    getAllFunds,
    updateFundNav,
    getFundById
};
