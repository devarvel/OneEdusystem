"use client";

import { useState, useEffect, useRef } from "react";
import { fetchBanksAction, resolveAccountAction, savePaymentSettingsAction, getPaymentSettingsAction } from "@/actions/payment";
import { toast } from "sonner";
import { Loader2, Save, Building, CreditCard, CheckCircle, ChevronDown, Search, Wallet } from "lucide-react";

export default function PaymentSettingsClient() {
    const [banks, setBanks] = useState<{ name: string; code: string }[]>([]);
    const [loading, setLoading] = useState(true);
    const [resolving, setResolving] = useState(false);
    const [saving, setSaving] = useState(false);

    // Custom Select state
    const [isBankOpen, setIsBankOpen] = useState(false);
    const [bankSearch, setBankSearch] = useState("");
    const bankDropdownRef = useRef<HTMLDivElement>(null);

    const [form, setForm] = useState({
        bankCode: "",
        accountNumber: "",
        accountName: "",
        bankName: ""
    });

    const [existingSettings, setExistingSettings] = useState<any>(null);

    useEffect(() => {
        loadData();
    }, []);

    // Close dropdown on click outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (bankDropdownRef.current && !bankDropdownRef.current.contains(event.target as Node)) {
                setIsBankOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const loadData = async () => {
        setLoading(true);
        const [banksRes, settingsRes] = await Promise.all([
            fetchBanksAction(),
            getPaymentSettingsAction()
        ]);

        if (banksRes.success) {
            setBanks(banksRes.data);
        }

        if (settingsRes.success && settingsRes.data) {
            setExistingSettings(settingsRes.data);
            if (settingsRes.data.paystackSubaccountCode) {
                setForm({
                    bankCode: "",
                    accountNumber: settingsRes.data.accountNumber || "",
                    accountName: settingsRes.data.accountName || "",
                    bankName: settingsRes.data.bankName || "",
                });
            }
        }

        setLoading(false);
    };

    const handleAccountResolve = async () => {
        if (form.accountNumber.length !== 10 || !form.bankCode) return;

        setResolving(true);
        const res = await resolveAccountAction(form.accountNumber, form.bankCode);
        setResolving(false);

        if (res.success) {
            setForm(prev => ({ ...prev, accountName: res.data.account_name }));
            toast.success("Account verified: " + res.data.account_name);
        } else {
            setForm(prev => ({ ...prev, accountName: "" }));
            toast.error("Could not verify account. Please check details.");
        }
    };

    // Auto-resolve when bank/number changes
    useEffect(() => {
        if (form.bankCode && form.accountNumber.length === 10) {
            handleAccountResolve();
        }
    }, [form.bankCode, form.accountNumber]);

    const handleSave = async () => {
        if (!form.accountName) {
            toast.error("Please verify account first");
            return;
        }

        setSaving(true);
        const bank = banks.find(b => b.code === form.bankCode);
        const bankName = bank ? bank.name : form.bankName;

        const res = await savePaymentSettingsAction(form.bankCode, form.accountNumber, form.accountName, bankName);
        setSaving(false);

        if (res.success) {
            toast.success("Payment settings saved successfully!");
            loadData();
        } else {
            toast.error(res.error || "Failed to save settings");
        }
    };

    const filteredBanks = banks.filter(bank =>
        bank.name.toLowerCase().includes(bankSearch.toLowerCase())
    );

    const selectedBankName = banks.find(b => b.code === form.bankCode)?.name || form.bankName || "Select a Bank";

    if (loading) return (
        <div className="h-[80vh] flex flex-col items-center justify-center gap-4">
            <Loader2 className="animate-spin h-10 w-10 text-primary" />
            <p className="text-gray-500 animate-pulse">Loading payment details...</p>
        </div>
    );

    return (
        <div className="max-w-5xl mx-auto p-8 space-y-10">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="space-y-1">
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Payment Settings</h1>
                    <p className="text-gray-500 dark:text-gray-400 text-lg">Configure how you receive payments from students.</p>
                </div>
                {!existingSettings?.paystackSubaccountCode && (
                    <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 rounded-full text-sm font-medium border border-amber-200 dark:border-amber-900">
                        <Wallet className="h-4 w-4" />
                        Setup Required
                    </div>
                )}
            </div>

            <div className="grid lg:grid-cols-[1.5fr_1fr] gap-8">
                {/* Configuration Card */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-xl shadow-gray-200/50 dark:shadow-none overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 flex items-center justify-between">
                        <h3 className="text-lg font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
                            <Building className="h-5 w-5 text-indigo-500 dark:text-indigo-400" />
                            Bank Account Details
                        </h3>
                        <span className="text-xs font-mono text-gray-400 dark:text-gray-500">SECURE ENDPOINT</span>
                    </div>

                    <div className="p-8 space-y-8">
                        {/* Custom Bank Select */}
                        <div className="space-y-3 relative" ref={bankDropdownRef}>
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Bank Name</label>
                            <button
                                onClick={() => setIsBankOpen(!isBankOpen)}
                                className="w-full flex items-center justify-between p-3.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-left font-medium text-gray-900 dark:text-gray-100 hover:bg-white dark:hover:bg-gray-750 hover:border-indigo-300 dark:hover:border-indigo-500 focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-900/50 focus:border-indigo-500 transition-all outline-none"
                            >
                                <span className={!form.bankCode && !form.bankName ? "text-gray-400 dark:text-gray-500" : ""}>
                                    {selectedBankName}
                                </span>
                                <ChevronDown className={`h-4 w-4 text-gray-500 dark:text-gray-400 transition-transform ${isBankOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {isBankOpen && (
                                <div className="absolute z-20 w-full mt-2 bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-700 max-h-80 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
                                    <div className="p-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 sticky top-0">
                                        <div className="relative">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                            <input
                                                autoFocus
                                                type="text"
                                                placeholder="Search bank..."
                                                className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-400 placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                                value={bankSearch}
                                                onChange={(e) => setBankSearch(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div className="overflow-y-auto flex-1 p-2 space-y-1">
                                        {filteredBanks.map((bank, index) => (
                                            <button
                                                key={`${bank.code}-${index}`}
                                                onClick={() => {
                                                    setForm(prev => ({ ...prev, bankCode: bank.code, accountName: "" }));
                                                    setIsBankOpen(false);
                                                }}
                                                className={`w-full text-left px-4 py-2.5 rounded-lg text-sm transition-colors flex items-center justify-between ${form.bankCode === bank.code
                                                    ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-medium'
                                                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                                                    }`}
                                            >
                                                {bank.name}
                                                {form.bankCode === bank.code && <CheckCircle className="h-4 w-4" />}
                                            </button>
                                        ))}
                                        {filteredBanks.length === 0 && (
                                            <div className="p-4 text-center text-sm text-gray-400 dark:text-gray-500">No banks found</div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Account Number */}
                        <div className="space-y-3">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Account Number</label>
                            <div className="relative group">
                                <input
                                    type="text"
                                    maxLength={10}
                                    className="w-full p-3.5 pl-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-mono text-lg tracking-wide text-gray-900 dark:text-gray-100 focus:bg-white dark:focus:bg-gray-900 focus:ring-4 focus:ring-indigo-100 dark:focus:ring-indigo-900/50 focus:border-indigo-500 transition-all outline-none placeholder:text-gray-400 dark:placeholder:text-gray-600"
                                    placeholder="0123456789"
                                    value={form.accountNumber}
                                    onChange={(e) => setForm(prev => ({ ...prev, accountNumber: e.target.value.replace(/\D/g, '') }))}
                                />
                                {resolving && (
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                        <Loader2 className="h-5 w-5 animate-spin text-indigo-500" />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Account Name */}
                        <div className="space-y-3">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Verified Account Name</label>
                            <div className={`w-full p-4 rounded-xl border flex items-center gap-3 transition-colors ${form.accountName
                                ? 'bg-green-50/50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-300'
                                : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400'
                                }`}>
                                {form.accountName ? (
                                    <>
                                        <div className="h-8 w-8 rounded-full bg-green-100 dark:bg-green-900/50 flex items-center justify-center shrink-0">
                                            <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                                        </div>
                                        <span className="font-semibold">{form.accountName}</span>
                                    </>
                                ) : (
                                    <>
                                        <div className="h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center shrink-0">
                                            <Search className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                                        </div>
                                        <span className="text-sm">Account name will appear here...</span>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="pt-4">
                            <button
                                onClick={handleSave}
                                disabled={saving || !form.accountName}
                                className="w-full py-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl font-medium hover:bg-gray-800 dark:hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-all shadow-lg shadow-gray-200 dark:shadow-none active:scale-[0.98]"
                            >
                                {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
                                {existingSettings?.paystackSubaccountCode ? "Update Bank Details" : "Save Payment Settings"}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Status Card */}
                <div className="lg:mt-0 space-y-6">
                    {/* Status Box */}
                    <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-xl shadow-gray-200/50 dark:shadow-none">
                        <h3 className="text-lg font-semibold flex items-center gap-2 text-gray-900 dark:text-white mb-6">
                            <CreditCard className="h-5 w-5 text-indigo-500 dark:text-indigo-400" />
                            Connection Status
                        </h3>

                        {existingSettings?.paystackSubaccountCode ? (
                            <div className="space-y-6">
                                <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 p-6 text-white shadow-lg">
                                    <div className="relative z-10 flex items-center gap-4">
                                        <div className="h-12 w-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                                            <CheckCircle className="h-6 w-6 text-white" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-lg">Active</h4>
                                            <p className="text-green-100 text-sm opacity-90">Ready to receive payments</p>
                                        </div>
                                    </div>
                                    {/* Decorative circles */}
                                    <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-white/10" />
                                    <div className="absolute -left-4 -bottom-4 h-32 w-32 rounded-full bg-white/10" />
                                </div>

                                <div className="space-y-4">
                                    <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 space-y-3">
                                        <div className="flex justify-between items-center text-sm">
                                            <span className="text-gray-500 dark:text-gray-400">Bank</span>
                                            <span className="font-medium text-gray-900 dark:text-gray-200">{existingSettings.bankName}</span>
                                        </div>
                                        <div className="h-px bg-gray-200 dark:bg-gray-700 w-full" />
                                        <div className="flex justify-between items-center text-sm">
                                            <span className="text-gray-500 dark:text-gray-400">Account</span>
                                            <span className="font-mono font-medium text-gray-900 dark:text-gray-200">{existingSettings.accountNumber}</span>
                                        </div>
                                        <div className="h-px bg-gray-200 dark:bg-gray-700 w-full" />
                                        <div className="flex justify-between items-center text-sm">
                                            <span className="text-gray-500 dark:text-gray-400">Beneficiary</span>
                                            <span className="font-medium text-gray-900 dark:text-gray-200 truncate max-w-[200px]">{existingSettings.accountName}</span>
                                        </div>
                                    </div>

                                    <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border border-indigo-100 dark:border-indigo-800 text-sm text-indigo-800 dark:text-indigo-300 leading-relaxed">
                                        Payments will be automatically split. You receive <strong>90%</strong> directly to this account, and the platform retains a <strong>10%</strong> technology fee.
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center py-10 px-4">
                                <div className="mx-auto w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                                    <Building className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                                </div>
                                <h4 className="font-bold text-gray-900 dark:text-white text-lg">Not Connected</h4>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                                    You need to connect a bank account to start receiving payments for result unlocking.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Security Note */}
                    <div className="bg-gray-50 dark:bg-gray-800 p-5 rounded-2xl border border-gray-200/60 dark:border-gray-700/60">
                        <div className="flex gap-3">
                            <div className="mt-0.5">
                                <div className="h-5 w-5 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                                    <span className="font-serif font-bold text-xs text-gray-500 dark:text-gray-400">i</span>
                                </div>
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                                Your banking details are processed securely by <strong>Paystack</strong> and are only used for settlement purposes. We do not have direct access to your funds.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
