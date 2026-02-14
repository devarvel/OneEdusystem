
const path = require('path');
const dotenv = require('dotenv');

const result = dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

if (result.error) {
    console.error("Error loading .env.local:", result.error);
} else {
    console.log("Keys found:", Object.keys(result.parsed));
}
