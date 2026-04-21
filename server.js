const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.use(express.static('public'));

// Data Path
const DATA_PATH = path.join(__dirname, 'data', 'licenses.json');

// Helper to read licenses
const getLicenses = () => {
    if (!fs.existsSync(DATA_PATH)) {
        return [];
    }
    const data = fs.readFileSync(DATA_PATH, 'utf8');
    return JSON.parse(data);
};

// Routes
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', uptime: process.uptime() });
});

// Verify License
app.post('/api/license/verify', (req, res) => {
    const { licenseKey, machineId } = req.body;

    if (!licenseKey) {
        return res.status(400).json({ status: 'error', message: 'License key is required' });
    }

    // Global Kill Switch check
    if (process.env.GLOBAL_LICENSE_ENABLED === 'false') {
        return res.status(403).json({ 
            status: 'deactivated', 
            message: 'All licenses have been globally deactivated by the administrator.' 
        });
    }

    const licenses = getLicenses();
    const license = licenses.find(l => l.key === licenseKey);

    // Revoked via Environment Variable check
    const revokedKeys = (process.env.REVOKED_LICENSES || '').split(',');
    if (revokedKeys.includes(licenseKey)) {
        return res.status(403).json({ 
            status: 'revoked', 
            message: 'This specific license has been revoked by the administrator.' 
        });
    }

    if (!license) {
        return res.status(404).json({ status: 'invalid', message: 'License key not found' });
    }

    if (!license.active) {
        return res.status(403).json({ status: 'inactive', message: 'License is deactivated' });
    }

    const now = new Date();
    const expiry = new Date(license.expiresAt);

    if (expiry < now) {
        return res.status(403).json({ status: 'expired', message: 'License has expired' });
    }

    // Machine ID binding (Optional)
    if (license.machineId && license.machineId !== machineId) {
        return res.status(403).json({ status: 'mismatch', message: 'License is bound to another device' });
    }

    res.status(200).json({
        status: 'valid',
        licensedTo: license.owner,
        expiresAt: license.expiresAt,
        type: license.type,
        features: license.features || []
    });
});

app.listen(PORT, () => {
    console.log(`License Service running on port ${PORT}`);
});
