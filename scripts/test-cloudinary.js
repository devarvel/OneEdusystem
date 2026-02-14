const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

// Manually parse .env.local
try {
    const envPath = path.resolve(__dirname, '../.env.local');
    const envFile = fs.readFileSync(envPath, 'utf8');

    envFile.split('\n').forEach(line => {
        const match = line.match(/^([^=]+)=(.*)$/);
        if (match) {
            const key = match[1].trim();
            const value = match[2].trim().replace(/^['"]|['"]$/g, ''); // Remove quotes
            if (key && value && !key.startsWith('#')) {
                process.env[key] = value;
            }
        }
    });
} catch (e) {
    console.error("Could not read .env.local", e.message);
}

// Config
const config = {
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
};

console.log("Testing Cloudinary Config:", {
    cloud_name: config.cloud_name,
    api_key: config.api_key ? '***(Present)' : 'MISSING',
    api_secret: config.api_secret ? '***(Present)' : 'MISSING',
    url_env: process.env.CLOUDINARY_URL || 'MISSING'
});

cloudinary.config(config);

cloudinary.api.ping((error, result) => {
    if (error) {
        console.error("Ping Failed:", error);
    } else {
        console.log("Ping Success:", result);
    }
});
