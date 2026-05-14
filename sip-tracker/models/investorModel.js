const {db} = require('../utility/dbManager')

const getInvestor = (investorId)=>{
    return new Promise((resolve,reject)=>{
        db.get(
            `select * from investor where investor_id=?`,
            [investorId],
            (err,rows)=>{
                if(err){
                    reject(err)
                }
                else{
                    resolve(rows)
                }
            }
        )
    })
}

const getAllInvestors = () => {
    return new Promise((resolve, reject) => {
        db.all(
            `SELECT
                i.investor_id,
                i.full_name,
                i.email,
                i.phone_no,
                i.pancard_no,
                i.address,
                COALESCE(
                    (
                        SELECT COUNT(*)
                        FROM sips s
                        WHERE s.investor_id = i.investor_id
                    ),
                    0
                ) AS sip_count,
                COALESCE(
                    (
                        SELECT COUNT(*)
                        FROM sips s
                        WHERE s.investor_id = i.investor_id
                        AND LOWER(s.status) = 'active'
                    ),
                    0
                ) AS active_sips,
                COALESCE(
                    (
                        SELECT ROUND(SUM(t.amount), 2)
                        FROM transactions t
                        WHERE t.investor_id = i.investor_id
                        AND UPPER(t.status) = 'SUCCESS'
                    ),
                    0
                ) AS invested_amount,
                COALESCE(
                    (
                        SELECT ROUND(
                            SUM(t.units_allocated * mf.latest_nav),
                            2
                        )
                        FROM transactions t
                        JOIN mutual_funds mf
                        ON mf.fund_id = t.fund_id
                        WHERE t.investor_id = i.investor_id
                        AND UPPER(t.status) = 'SUCCESS'
                    ),
                    0
                ) AS current_value
            FROM investor i
            ORDER BY i.full_name`,
            (err, rows) => {
                if(err){
                    reject(err)
                }
                else{
                    resolve(rows)
                }
            }
        )
    })
}

const getInvestorHoldings = (investorId)=>{
    return new Promise((resolve,reject)=>{
        db.all(
            `SELECT
                mf.fund_name,
                ROUND(
                    COALESCE(
                        SUM(t.units_allocated),
                        0
                    ),
                    4
                ) as total_units,
                mf.latest_nav,
                ROUND(
                    COALESCE(
                        SUM(t.units_allocated) * mf.latest_nav,
                        0
                    ),
                    2
                ) as current_value

            FROM transactions t

            JOIN mutual_funds mf
            ON t.fund_id = mf.fund_id

            WHERE t.investor_id = ?
            AND UPPER(t.status) = 'SUCCESS'

            GROUP BY t.fund_id
            ORDER BY mf.fund_name`,

            [investorId],
            (err,rows)=>{
                if(err){
                    reject(err)
                }
                else{
                    resolve(rows)
                }
            }
        )
    })
}
const getInvestorNetworth = (investorId)=>{
    return new Promise((resolve,reject)=>{
        db.get(
            ` SELECT
                COALESCE(
                    ROUND(
                        SUM(
                            total_value
                        ),
                        2
                    ),
                    0
                ) as networth

            FROM
            (
                SELECT
                    SUM(t.units_allocated)
                    * mf.latest_nav
                    as total_value

                FROM transactions t

                JOIN mutual_funds mf
                ON t.fund_id = mf.fund_id

                WHERE t.investor_id = ?
                AND UPPER(t.status) = 'SUCCESS'

                GROUP BY t.fund_id
            ) holding_values`,[investorId],
            (err,rows)=>{
                if(err){
                    reject(err)
                }
                else{
                    resolve(rows)
                }
            }
        )
})
}

const getInvestorTransactions = (investorId) => {
    return new Promise((resolve, reject) => {
        db.all(
            `SELECT
                t.transaction_id,
                t.sip_id,
                t.fund_id,
                mf.fund_name,
                t.amount,
                t.nav_at_purchase,
                t.units_allocated,
                t.transaction_date,
                t.transaction_type,
                t.status
            FROM transactions t
            JOIN mutual_funds mf
            ON mf.fund_id = t.fund_id
            WHERE t.investor_id = ?
            ORDER BY t.transaction_date DESC, t.transaction_id DESC`,
            [investorId],
            (err, rows) => {
                if(err){
                    reject(err)
                }
                else{
                    resolve(rows)
                }
            }
        )
    })
}

module.exports = {
    getAllInvestors,
    getInvestor,
    getInvestorHoldings,
    getInvestorNetworth,
    getInvestorTransactions
}
