
const { connect } = require('mongoose');

async function setFee() {
    try {
        // Connect to MongoDB
        await connect(process.env.MONGODB_URI);
        const School = require('./models/School').default || require('./models/School');

        // Update first school found to have a fee
        const res = await School.updateMany({}, { $set: { resultAccessFee: 500 } });
        console.log("Updated Schools:", res);
    } catch (e) {
        console.error(e);
    }
    process.exit();
}

setFee();
