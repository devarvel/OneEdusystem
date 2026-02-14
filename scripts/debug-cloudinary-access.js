const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');
const https = require('https');

// 1. Load Env
try {
    const envPath = path.resolve(__dirname, '../.env.local');
    const envFile = fs.readFileSync(envPath, 'utf8');
    envFile.split('\n').forEach(line => {
        const match = line.match(/^([^=]+)=(.*)$/);
        if (match) {
            const key = match[1].trim();
            const value = match[2].trim().replace(/^['"]|['"]$/g, '');
            if (key && value && !key.startsWith('#')) process.env[key] = value;
        }
    });
} catch (e) {
    console.error("Env load error:", e.message);
}

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
});

async function checkUrl(url) {
    return new Promise((resolve) => {
        const req = https.request(url, { method: 'HEAD' }, (res) => {
            resolve(res.statusCode);
        });
        req.on('error', (e) => resolve(`Error: ${e.message}`));
        req.end();
    });
}

async function runDebug() {
    console.log("--- Debugging Cloudinary Access ---");

    // 2. List resources in folder
    try {
        console.log("Listing resources in 'oneedu/results'...");
        // Search for both raw and image types
        const result = await cloudinary.search
            .expression('folder:oneedu/results')
            .max_results(5)
            .execute();

        console.log(`Found ${result.total_count} resources.`);

        if (result.resources.length === 0) {
            console.log("No resources found. Trying to upload a test file maybe?");
            return;
        }

        for (const res of result.resources) {
            console.log(`\n[Resource] ${res.public_id}`);
            console.log(`  Format: ${res.format}`);
            console.log(`  Type: ${res.type}`); // upload, authenticated, private
            console.log(`  Resource Type: ${res.resource_type}`); // image, raw, video

            // 3. Generate URL using CURRENT logic (actions/result.ts)
            // It assumes default resource_type (image) if not specified? 
            // Actually result.ts uses logic that might default to image implicitly or explicit.

            // Current Logic simulation:
            const currentTimestamp = Math.round(new Date().getTime() / 1000);

            // Case A: Default (what app likely does)
            const urlDefault = cloudinary.url(res.public_id, {
                secure: true,
                sign_url: true,
                type: 'upload', // App sets this explicitly
                expires_at: currentTimestamp + 3600
            });

            // Case B: Explicit Resource Type (matches actual)
            const urlExplicit = cloudinary.url(res.public_id, {
                secure: true,
                sign_url: true,
                type: res.type,
                resource_type: res.resource_type,
                expires_at: currentTimestamp + 3600
            });

            // Case C: Explicit Resource Type + No Sign (Public access check)
            const urlPublic = cloudinary.url(res.public_id, {
                secure: true,
                sign_url: false, // If it's public, this should work without sign unless Strict Tx
                type: res.type,
                resource_type: res.resource_type,
            });

            console.log(`  > Testing Default URL (sign_url=true, type=upload, r_type=default/image):`);
            console.log(`    URL: ${urlDefault}`);
            console.log(`    Status: ${await checkUrl(urlDefault)}`);

            console.log(`  > Testing Explicit URL (sign_url=true, type=${res.type}, r_type=${res.resource_type}):`);
            console.log(`    URL: ${urlExplicit}`);
            console.log(`    Status: ${await checkUrl(urlExplicit)}`);

            console.log(`  > Testing Public URL (no sign):`);
            console.log(`    URL: ${urlPublic}`);
            console.log(`    Status: ${await checkUrl(urlPublic)}`);
        }

    } catch (error) {
        console.error("Search Error:", error);
    }
}

runDebug();
