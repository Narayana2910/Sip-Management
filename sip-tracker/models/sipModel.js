const { db } = require('../utility/dbManager');

const roundTo = (value, decimals) => {
    const factor = 10 ** decimals;

    return Math.round(value * factor) / factor;
};

const createModelError = (message, statusCode) => {
    const error = new Error(message);

    error.statusCode = statusCode;

    return error;
};

const getSipById = (sipId) => {

    return new Promise((resolve, reject) => {

        db.get( 
            `select * from sips where sip_id=?`,
            [sipId],
            (err, row) => {

            if (err) {
                reject(err);
            } else {
                resolve(row);
            }

        });

    });

};

const getAllSips = () => {

    return new Promise((resolve, reject) => {

        db.all(
            `SELECT
                s.sip_id,
                s.investor_id,
                i.full_name AS investor_name,
                s.portfolio_id,
                s.fund_id,
                mf.fund_name,
                mf.category,
                s.sip_amount,
                s.sip_date,
                s.frequency,
                s.start_date,
                s.status,
                COALESCE(
                    (
                        SELECT COUNT(*)
                        FROM transactions t
                        WHERE t.sip_id = s.sip_id
                        AND UPPER(t.status) = 'SUCCESS'
                    ),
                    0
                ) AS processed_installments,
                COALESCE(
                    (
                        SELECT ROUND(SUM(t.amount), 2)
                        FROM transactions t
                        WHERE t.sip_id = s.sip_id
                        AND UPPER(t.status) = 'SUCCESS'
                    ),
                    0
                ) AS invested_amount,
                COALESCE(
                    (
                        SELECT ROUND(SUM(t.units_allocated), 4)
                        FROM transactions t
                        WHERE t.sip_id = s.sip_id
                        AND UPPER(t.status) = 'SUCCESS'
                    ),
                    0
                ) AS total_units
            FROM sips s
            JOIN investor i
            ON i.investor_id = s.investor_id
            JOIN mutual_funds mf
            ON mf.fund_id = s.fund_id
            ORDER BY
                CASE
                    WHEN LOWER(s.status) = 'active'
                    THEN 0
                    ELSE 1
                END,
                s.start_date DESC`,
            (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            }
        );

    });

};

const getPortfolioByInvestorId = (investorId) => {

    return new Promise((resolve, reject) => {

        db.get(
            `SELECT *
            FROM portfolio
            WHERE investor_id = ?
            ORDER BY portfolio_id
            LIMIT 1`,
            [investorId],
            (err, row) => {

                if (err) {
                    reject(err);
                } else {
                    resolve(row);
                }

            }
        );

    });

};

const getNextSipId = () => {

    return new Promise((resolve, reject) => {

        db.get(
            `SELECT COALESCE(MAX(sip_id), 1000) + 1 AS next_sip_id
            FROM sips`,
            (err, row) => {

                if (err) {
                    reject(err);
                } else {
                    resolve(row.next_sip_id);
                }

            }
        );

    });

};

const createSip = ({
    investorId,
    fundId,
    sipAmount,
    sipDate,
    frequency,
    startDate,
    status
}) => {

    return new Promise((resolve, reject) => {

        db.serialize(() => {

            db.run("BEGIN TRANSACTION");

            db.get(
                `SELECT *
                FROM investor
                WHERE investor_id = ?`,
                [investorId],
                async (investorErr, investor) => {

                    if (investorErr || !investor) {

                        db.run("ROLLBACK");

                        return reject(
                            investorErr
                            || createModelError("Investor not found", 404)
                        );

                    }

                    db.get(
                        `SELECT *
                        FROM mutual_funds
                        WHERE fund_id = ?`,
                        [fundId],
                        async (fundErr, fund) => {

                            if (fundErr || !fund) {

                                db.run("ROLLBACK");

                                return reject(
                                    fundErr
                                    || createModelError("Fund not found", 404)
                                );

                            }

                            try {

                                const portfolio =
                                    await getPortfolioByInvestorId(investorId);

                                if (!portfolio) {

                                    db.run("ROLLBACK");

                                    return reject(
                                        createModelError(
                                            "Portfolio not found for investor",
                                            404
                                        )
                                    );

                                }

                                const sipId = await getNextSipId();

                                db.run(
                                    `INSERT INTO sips(
                                        sip_id,
                                        investor_id,
                                        portfolio_id,
                                        fund_id,
                                        sip_amount,
                                        sip_date,
                                        frequency,
                                        start_date,
                                        status
                                    )
                                    VALUES (
                                        ?,
                                        ?,
                                        ?,
                                        ?,
                                        ?,
                                        ?,
                                        ?,
                                        ?,
                                        ?
                                    )`,
                                    [
                                        sipId,
                                        investorId,
                                        portfolio.portfolio_id,
                                        fundId,
                                        Number(sipAmount),
                                        sipDate,
                                        frequency,
                                        startDate,
                                        status
                                    ],
                                    function(insertErr) {

                                        if (insertErr) {

                                            db.run("ROLLBACK");

                                            reject(insertErr);

                                        } else {

                                            db.run(
                                                "COMMIT",
                                                (commitErr) => {

                                                    if (commitErr) {

                                                        db.run("ROLLBACK");

                                                        reject(commitErr);

                                                    } else {

                                                        resolve({
                                                            sip_id: sipId,
                                                            investor_id: investorId,
                                                            portfolio_id:
                                                                portfolio.portfolio_id,
                                                            fund_id: fundId,
                                                            sip_amount:
                                                                Number(sipAmount),
                                                            sip_date: sipDate,
                                                            frequency,
                                                            start_date:
                                                                startDate,
                                                            status
                                                        });

                                                    }

                                                }
                                            );

                                        }

                                    }
                                );

                            } catch (portfolioErr) {

                                db.run("ROLLBACK");

                                reject(portfolioErr);

                            }

                        }
                    );

                }
            );

        });

    });

};

const processSip = (sipId) => {

    return new Promise((resolve, reject) => {

        db.serialize(() => {

            db.run("BEGIN TRANSACTION");

            db.get(
               `SELECT *FROM sips WHERE sip_id = ?`,[sipId],
                 (err, sip) => {

                if (err || !sip) {

                    db.run("ROLLBACK");

                    return reject(
                        err || createModelError("SIP not found", 404)
                    );

                }

                db.get(
                    `SELECT *
                    FROM mutual_funds
                    WHERE fund_id = ?`,[sip.fund_id],
                    (err, fund) => {

                        if (err || !fund) {

                            db.run("ROLLBACK");

                            return reject(
                                err || createModelError("Fund not found", 404)
                            );

                        }

                        if (String(sip.status).toLowerCase() !== 'active') {

                            db.run("ROLLBACK");

                            return reject(
                                createModelError(
                                    "Only active SIPs can be processed",
                                    409
                                )
                            );

                        }

                        if (!fund.latest_nav || fund.latest_nav <= 0) {

                            db.run("ROLLBACK");

                            return reject(
                                createModelError(
                                    "Fund NAV must be greater than 0",
                                    400
                                )
                            );

                        }

                        const units =
                            roundTo(
                                sip.sip_amount / fund.latest_nav,
                                4
                            );

                        const transactionId = Date.now();

                        db.run(
                            `INSERT INTO transactions(
                                transaction_id,
                                sip_id,
                                investor_id,
                                fund_id,
                                amount,
                                nav_at_purchase,
                                units_allocated,
                                transaction_date,
                                transaction_type,
                                status
                            )
                            VALUES (
                                ?,
                                ?,
                                ?,
                                ?,
                                ?,
                                ?,
                                ?,
                                DATE('now'),
                                'SIP',
                                'Success'
                            )
                        `,
                            [
                                transactionId,
                                sip.sip_id,
                                sip.investor_id,
                                sip.fund_id,
                                sip.sip_amount,
                                fund.latest_nav,
                                units
                            ],
                            function(err) {

                                if (err) {

                                    db.run("ROLLBACK");

                                    reject(err);

                                } else {

                                    db.run(
                                        "COMMIT",
                                        (commitErr) => {

                                            if (commitErr) {

                                                db.run("ROLLBACK");

                                                reject(commitErr);

                                            } else {

                                                resolve({
                                                    transaction_id:
                                                        transactionId,

                                                    sip_id:
                                                        sip.sip_id,

                                                    amount:
                                                        sip.sip_amount,

                                                    nav:
                                                        fund.latest_nav,

                                                    units:
                                                        units
                                                });

                                            }

                                        }
                                    );

                                }

                            }
                        );

                    }
                );

            });

        });

    });

};

const getSipTransactions = (sipId) => {

    return new Promise((resolve, reject) => {

        db.all(
            ` SELECT
                t.transaction_id,
                mf.fund_name,
                t.amount,
                t.nav_at_purchase,
                t.units_allocated,
                t.transaction_date,
                t.status

            FROM transactions t

            JOIN mutual_funds mf
            ON t.fund_id = mf.fund_id

            WHERE t.sip_id = ?`,[sipId],
            (err, rows) => {
            if (err) {
                reject(err);
            } else {
                resolve(rows);
            }

        });

    });

};

module.exports = {
    getAllSips,
    getSipById,
    createSip,
    processSip,
    getSipTransactions
};
