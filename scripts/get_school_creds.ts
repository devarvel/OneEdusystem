import mongoose from 'mongoose';


// Define minimal schemas if imports fail, or use direct DB access
// Trying to stick to raw mongoose for robustness in a script
async function main() {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        console.error('MONGODB_URI not found');
        process.exit(1);
    }

    try {
        await mongoose.connect(uri);
        console.log('Connected to MongoDB');

        const schools = await mongoose.connection.db?.collection('schools').find({
            name: { $regex: /City Child Foundation School/i }
        }).toArray();

        if (!schools || schools.length === 0) {
            console.log('No school found matching "City Child Foundation School"');
        } else {
            for (const school of schools) {
                console.log('--- School Found ---');
                console.log(`Name: ${school.name}`);
                console.log(`Email: ${school.email}`);
                console.log(`Slug: ${school.slug}`);
                console.log(`ID: ${school._id}`);
                console.log(`Password Hash Present: ${!!school.password}`);

                // Find Class Admins
                const classAdmins = await mongoose.connection.db?.collection('classadmins').find({
                    schoolId: school._id
                }).toArray();

                if (classAdmins && classAdmins.length > 0) {
                    console.log(`--- Class Admins (${classAdmins.length}) ---`);
                    classAdmins.forEach(ca => {
                        console.log(`Name: ${ca.name}, Email: ${ca.email}, Class: ${ca.assignedClass}`);
                    });
                } else {
                    console.log('No Class Admins found.');
                }
            }
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
}

main();
