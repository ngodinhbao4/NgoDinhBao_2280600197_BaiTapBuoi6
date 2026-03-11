const express = require('express');
const router = express.Router();
const User = require('../schemas/users');
const Role = require('../schemas/roles');
const bcrypt = require('bcrypt');

router.post('/create-admin', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ message: 'Username and password are required' });
        }

        let adminRole = await Role.findOne({ name: 'admin' });
        if (!adminRole) {
            adminRole = new Role({ name: 'admin' });
            await adminRole.save();
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const adminUser = new User({
            username,
            password: hashedPassword,
            role: adminRole._id
        });

        await adminUser.save();

        res.status(201).json({ message: 'Admin user created successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error creating admin user', error: error.message });
    }
});

module.exports = router;
