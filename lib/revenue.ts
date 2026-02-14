
interface SplitResult {
    platformFee: number;
    schoolShare: number;
}

/**
 * Calculates the revenue split.
 * @param amount Total amount in Kobo/Cents
 * @param percentage Platform percentage (default 10%)
 * @returns Object with platformFee and schoolShare
 */
export function calculateSplit(amount: number, percentage: number = 0.10): SplitResult {
    const platformFee = Math.round(amount * percentage);
    const schoolShare = amount - platformFee;

    return {
        platformFee,
        schoolShare
    };
}
