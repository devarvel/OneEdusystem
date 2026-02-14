export const verifyTransaction = async (reference: string) => {
    try {
        const secretKey = process.env.PAYSTACK_SECRET_KEY;
        if (!secretKey) throw new Error("Paystack Secret Key is missing");

        const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${secretKey}`,
                'Content-Type': 'application/json',
            },
        });

        const data = await response.json();
        return data.status && data.data.status === 'success' ? { success: true, data: data.data } : { success: false };
    } catch (error) {
        console.error("Paystack Verify Error:", error);
        return { success: false };
    }
};

export const initializeTransaction = async (email: string, amount: number, callbackUrl: string, metadata: any = {}, subaccount?: string, transaction_charge?: number) => {
    try {
        const secretKey = process.env.PAYSTACK_SECRET_KEY;
        if (!secretKey) throw new Error("Paystack Secret Key is missing");

        const body: any = {
            email,
            amount: amount * 100, // Convert to kobo
            callback_url: callbackUrl,
            metadata,
        };

        if (subaccount) {
            body.subaccount = subaccount;
            body.bearer = "subaccount"; // School pays the transaction fees from their share? Or platform? User said: "School gets their share, you get yours".
            // Actually, if we want platform to take a specific fee, we set transaction_charge.
            // If we set bearer='subaccount', the subaccount bears the Paystack fee.
            // If we set bearer='account', the main account (platform) bears the Paystack fee.
            // Let's assume standard split: Platform takes X flat fee + %?
            // "transaction_charge determines the flat fee that goes to the main account."
            // If we want exact split, subaccount is the school.

            if (transaction_charge) {
                body.transaction_charge = transaction_charge * 100; // Flat fee to platform in kobo
            }
        }

        const response = await fetch('https://api.paystack.co/transaction/initialize', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${secretKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

        const data = await response.json();
        return data.status ? { success: true, data: data.data } : { success: false, error: data.message };
    } catch (error) {
        console.error("Paystack Init Error:", error);
        return { success: false, error: "Connection error" };
    }
};

export const getBanks = async () => {
    try {
        const secretKey = process.env.PAYSTACK_SECRET_KEY;
        const response = await fetch('https://api.paystack.co/bank?currency=NGN', {
            headers: { Authorization: `Bearer ${secretKey}` }
        });
        const data = await response.json();

        if (data.status) {
            // [DEV ONLY] Inject Test Bank for Test Mode verification
            // REMOVE THIS BLOCK IN PRODUCTION if standard banks are sufficient
            const banks = data.data;
            if (process.env.PAYSTACK_SECRET_KEY && process.env.PAYSTACK_SECRET_KEY.startsWith('sk_test')) {
                banks.unshift({
                    name: 'TEST BANK',
                    slug: 'test-bank',
                    code: '001',
                    longcode: '001',
                    gateway: null,
                    pay_with_bank: false,
                    active: true,
                    is_deleted: false,
                    country: 'NG',
                    currency: 'NGN',
                    type: 'nuban',
                    id: 1 // Artificial ID
                });
            }
            return { success: true, data: banks };
        }

        return { success: false, error: 'Failed to fetch banks' };
    } catch (error) {
        return { success: false, error: 'Connection Error' };
    }
};

export const resolveAccount = async (accountNumber: string, bankCode: string) => {
    try {
        const secretKey = process.env.PAYSTACK_SECRET_KEY;
        const response = await fetch(`https://api.paystack.co/bank/resolve?account_number=${accountNumber}&bank_code=${bankCode}`, {
            headers: { Authorization: `Bearer ${secretKey}` }
        });
        const data = await response.json();
        return data.status ? { success: true, data: data.data } : { success: false, error: data.message || 'Could not resolve account' };
    } catch (error) {
        return { success: false, error: 'Connection Error' };
    }
}

export const createSubaccount = async (businessName: string, bankCode: string, accountNumber: string, percentage: number) => {
    try {
        const secretKey = process.env.PAYSTACK_SECRET_KEY;
        const response = await fetch('https://api.paystack.co/subaccount', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${secretKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                business_name: businessName,
                settlement_bank: bankCode,
                account_number: accountNumber,
                percentage_charge: 100 - percentage
            })
        });

        // Correction: Paystack Subaccount API:
        // `percentage_charge`: "The percentage of the transaction to be kept by the main account." 
        // YES. So if School gets 90%, we set percentage/_charge = 10.

        const body = {
            business_name: businessName,
            settlement_bank: bankCode,
            account_number: accountNumber,
            percentage_charge: 100 - percentage
        };

        const r = await fetch('https://api.paystack.co/subaccount', {
            method: 'POST',
            headers: { Authorization: `Bearer ${secretKey}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });

        const data = await r.json();
        return data.status ? { success: true, data: data.data } : { success: false, error: data.message };

    } catch (e) {
        return { success: false, error: "Failed to create subaccount" };
    }
}
