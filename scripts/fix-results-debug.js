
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

const ResultSchema = new mongoose.Schema({
    studentId: mongoose.Schema.Types.ObjectId,
    schoolId: mongoose.Schema.Types.ObjectId,
    resourceType: String,
    isPaid: Boolean,
    fileUrl: String,
    public_id: String
}, { strict: false });

const School = mongoose.models.School || mongoose.model("School", SchoolSchema);
const Result = mongoose.models.Result || mongoose.model("Result", ResultSchema);

async function fixAndCheck() {
    try {
        await mongoose.connect(MONGO_URI);

        // 1. Update School Fee
        const school = await School.findOneAndUpdate(
            { slug: 'web-stax' },
            { $set: { resultAccessFee: 500 } }, // Set a fee
            { new: true }
        );
        console.log(`Updated School Fee for ${school.slug}: ${school.resultAccessFee}`);

        // 2. Check latest result
        const result = await Result.findOne({ schoolId: school._id }).sort({ _id: -1 });
        if (result) {
            console.log("Latest Result:");
            console.log("ID:", result._id);
            console.log("isPaid:", result.isPaid);
            console.log("resourceType:", result.resourceType);
            console.log("public_id:", result.public_id);
            console.log("fileUrl:", result.fileUrl);

            // Force it to unpaid to test payment flow?
            // await Result.updateOne({ _id: result._id }, { $set: { isPaid: false } });
            // console.log("Set result.isPaid = false for testing");
        } else {
            console.log("No result found for this school.");
        }

        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

fixAndCheck();
