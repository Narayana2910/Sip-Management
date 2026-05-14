const sqlite3 = require('sqlite3')

const db = new sqlite3.Database(
    'D:/sqllite/SIP',
    (error)=>{
        if(error){
            console.log(error.message)
        }
        else{
            console.log("Successfuly connected to db")
        }
    }
)

module.exports = {db}
