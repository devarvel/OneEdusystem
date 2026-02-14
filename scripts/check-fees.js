
const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const MONGO_URI = process.env.MONGODB_URI || process.env.DATABASE_URL;

if (!MONGO_URI) {
    console.error("URI Missing");
    process.exit(1);
}

const SchoolSchema = new mongoose.Schema({
    slug: String,
    resultAccessFee: Number,
    name: String
}, { strict: false });

const School = mongoose.models.School || mongoose.model("School", SchoolSchema);

async function checkSchoolFee() {
    try {
        await mongoose.connect(MONGO_URI);
        const schools = await School.find({});
        console.log("Schools Found:", schools.length);
        schools.forEach(s => {
            console.log(`School: ${s.name} (${s.slug}) | Fee: ${s.resultAccessFee}`);
        });
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

checkSchoolFee();
