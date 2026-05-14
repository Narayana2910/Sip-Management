const { db } = require('../utility/dbManager');

const getValue = (sql, params = []) => new Promise(
    (resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) {
                reject(err);
            } else {
                resolve(row);
            }
        });
    }
);

const getDashboardSummary = async () => {
    const [
        investorCount,
        fundCount,
        sipSummary,
        investedSummary,
        aumSummary,
        transactionSummary
    ] = await Promise.all([
        getValue(
            `SELECT COUNT(*) AS investors
            FROM investor`
        ),
        getValue(
            `SELECT COUNT(*) AS funds
            FROM mutual_funds`
        ),
        getValue(
            `SELECT
                COUNT(*) AS total_sips,
                SUM(
                    CASE
                        WHEN LOWER(status) = 'active'
                        THEN 1
                        ELSE 0
                    END
                ) AS active_sips
            FROM sips`
        ),
        getValue(
            `SELECT
                COALESCE(ROUND(SUM(amount), 2), 0) AS invested_amount
            FROM transactions
            WHERE UPPER(status) = 'SUCCESS'`
        ),
        getValue(
            `SELECT
                COALESCE(
                    ROUND(
                        SUM(t.units_allocated * mf.latest_nav),
                        2
                    ),
                    0
                ) AS current_aum
            FROM transactions t
            JOIN mutual_funds mf
            ON mf.fund_id = t.fund_id
            WHERE UPPER(t.status) = 'SUCCESS'`
        ),
        getValue(
            `SELECT COUNT(*) AS transactions
            FROM transactions
            WHERE UPPER(status) = 'SUCCESS'`
        )
    ]);

    return {
        investors: investorCount.investors,
        funds: fundCount.funds,
        total_sips: sipSummary.total_sips,
        active_sips: sipSummary.active_sips || 0,
        invested_amount: investedSummary.invested_amount,
        current_aum: aumSummary.current_aum,
        transactions: transactionSummary.transactions
    };
};

module.exports = {
    getDashboardSummary
};
