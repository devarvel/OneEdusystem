const URI = "mongodb+srv://botmakerm5_db_user:I57E1r3G9n8CMAEV@oneedu.3kc8bjw.mongodb.net/?appName=OneEdu";

process.env.MONGODB_URI = URI;

async function checkSchools() {
    try {
        const { default: connectToDatabase } = await import('../lib/db');
        const { default: School } = await import('../models/School');

        await connectToDatabase();
        console.log("Connected to DB");
        const schools = await School.find({});
        console.log(`Found ${schools.length} schools:`);
        schools.forEach(s => {
            console.log(`- Name: "${s.name}", Slug: "${s.slug}"`);
        });
        process.exit(0);
    } catch (error) {
        console.error("Error:", error);
        process.exit(1);
    }
}

checkSchools();
