
const secretKey = process.env.PAYSTACK_SECRET_KEY;


async function resolveTestAccount() {
    // Paystack-Titan code is usually '100039' or '001' for test mode?
    // Error says: "Use test bank codes 001"
    const bankCode = '001';
    const accountNumber = '0000000000';

    console.log(`Resolving ${accountNumber} with bank ${bankCode}...`);

    try {
        const response = await fetch(`https://api.paystack.co/bank/resolve?account_number=${accountNumber}&bank_code=${bankCode}`, {
            headers: { Authorization: `Bearer ${secretKey}` }
        });
        const data = await response.json();
        console.log('Status:', response.status);
        console.log('Response:', JSON.stringify(data, null, 2));
    } catch (error) {
        console.error('Error:', error);
    }
}

resolveTestAccount();
