export const PRICING_TIERS = {
    T1: { max: 100, price: 50000 },
    T2: { max: 200, price: 90000 },
    T3: { max: 500, price: 200000 },
    T4: { max: 1000, price: 350000 },
    T5: { max: 2000, price: 600000 },
    T6: { max: Infinity, price: 1000000 }, // Enterprise
};

/**
 * Calculates the appropriate tier based on student count.
 */
export function calculateTier(count: number): { tier: string; amount: number } {
    if (count <= 100) return { tier: 'T1', amount: PRICING_TIERS.T1.price };
    if (count <= 200) return { tier: 'T2', amount: PRICING_TIERS.T2.price };
    if (count <= 500) return { tier: 'T3', amount: PRICING_TIERS.T3.price };
    if (count <= 1000) return { tier: 'T4', amount: PRICING_TIERS.T4.price };
    if (count <= 2000) return { tier: 'T5', amount: PRICING_TIERS.T5.price };
    return { tier: 'T6', amount: PRICING_TIERS.T6.price };
}

export function formatCurrency(amount: number) {
    return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        minimumFractionDigits: 0
    }).format(amount);
}
