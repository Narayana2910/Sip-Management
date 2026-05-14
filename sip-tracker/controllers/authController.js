const { loginAdmin } = require('../models/authModel');
const { signjwt } = require('../utility/authManager');

const loginController = (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: 'Email and password are required'
        });
    }

    const adminUser = loginAdmin(
        String(email).trim().toLowerCase(),
        password
    );

    if (!adminUser) {
        return res.status(401).json({
            message: 'Invalid admin credentials'
        });
    }

    const token = signjwt({
        admin_id: adminUser.admin_id,
        email: adminUser.email,
        full_name: adminUser.full_name,
        role: adminUser.role
    });

    return res.json({
        token,
        user: {
            admin_id: adminUser.admin_id,
            email: adminUser.email,
            full_name: adminUser.full_name,
            role: adminUser.role
        }
    });
};

module.exports = {
    loginController
};
