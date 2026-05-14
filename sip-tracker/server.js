const express = require('express')
const cors = require('cors')
const authRoutes = require('./routes/authRoute')
const dashboardRoutes = require('./routes/dashboardRoute')
const investorRoutes = require('./routes/investorRoute')
const fundRoutes = require('./routes/fundRoute')
const sipRoutes = require('./routes/sipRoute')
const {
    authenticate,
    requireAdmin
} = require('./middleware/authMiddleware')

const app = express()

app.use(cors())
app.use(express.json())
app.use('/api/auth',authRoutes)
app.use(
    '/api/dashboard',
    authenticate,
    requireAdmin,
    dashboardRoutes
)
app.use('/api/investors',investorRoutes)
app.use('/api/funds',fundRoutes)
app.use('/api/sip',sipRoutes)

app.get('/',(req,res)=>{
    res.send("Home Page")
})

app.listen(4000,()=>{
    console.log("Server running on port 4000");
})
