const adminUsers = [
    {
        admin_id: 'ADM001',
        full_name: 'SIP Admin',
        email: 'admin@siptracker.com',
        password: 'admin123',
        role: 'admin'
    }
];

const loginAdmin = (email, password) => adminUsers.find(
    (adminUser) => (
        adminUser.email === email
        && adminUser.password === password
    )
);

module.exports = {
    loginAdmin
};
