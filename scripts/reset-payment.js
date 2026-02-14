
const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

const MONGO_URI = process.env.MONGODB_URI || process.env.DATABASE_URL;

if (!MONGO_URI) {
    console.error("URI Missing");
    process.exit(1);
}

const ResultSchema = new mongoose.Schema({
    isPaid: Boolean,
    schoolId: mongoose.Schema.Types.ObjectId
}, { strict: false });

const Result = mongoose.models.Result || mongoose.model("Result", ResultSchema);

async function resetPayment() {
    try {
        await mongoose.connect(MONGO_URI);

        // Find latest result and set isPaid to false
        const result = await Result.findOne({}).sort({ _id: -1 });
        if (result) {
            result.isPaid = false;
            await result.save();
            console.log(`Reset result ${result._id} to isPaid: false`);
        } else {
            console.log("No result found.");
        }

        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

resetPayment();
