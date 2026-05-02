// @ts-ignore
import React, {useEffect, useMemo, useState} from "react";
import {transactionsApi, Transaction, TransactionCreatePayload} from "../../api/resources/transactions.api";
import type { NormalizedApiError } from "../../api/http";
import {Merchant, merchantsApi} from "../../api/resources/merchants.api";
import {formatDateToYMD, normalizeList} from "../../utils/helper-functions";
import {categoriesApi, Category} from "../../api/resources/categories.api";
import { Datepicker } from "flowbite-react";
import {PaymentMethod, paymentMethodsApi} from "../../api/resources/payment-methods.api";

type Props = {
    accountId: number;
    onCreated?: () => void;
    onUpdated?: () => void;
    transaction?: Transaction;
};

type FormState = {
    user_id: number,
    amount: string;
    type: string;
    category_id: string;
    merchant_id: string;
    payment_method_id: string;
    transaction_date: Date | null;
    note: string;
};


export default function TransactionForm({ accountId, onCreated, onUpdated, transaction }: Props) {
    const emptyForm: FormState = {
        user_id: 0,
        amount: "",
        type: "Expense",
        category_id: "",
        merchant_id: "",
        payment_method_id: "",
        transaction_date: new Date(),
        note: "",
    }
    const [form, setForm] = useState<FormState>(emptyForm);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [btnText, setBtnText] = useState<string>("Add Transaction");
    const [btnProcessingText, setBtnProcessingText] = useState<string>("Saving...");
    const [accountMerchants, setAccountMerchants] = useState<Merchant[]>([]);
    const [accountCategories, setAccountCategories] = useState<Category[]>([]);
    const [filteredCategories, setFilteredCategories] = useState<Category[]>([]);
    const [accountPaymentMethods, setAccountPaymentMethods] = useState<PaymentMethod[]>([]);
    const [showMethodInput, setShowMethodInput] = useState(true);
    const [showMerchantInput, setShowMerchantInput] = useState(true);
    const transactionTypes: string[] = ["Expense", "Income", "Bill", "Subscription"];

    const normalizedMerchants = useMemo((): Merchant[] => normalizeList(accountMerchants), [accountMerchants]);
    const normalizedPaymentMethods = useMemo((): PaymentMethod[] => normalizeList(accountPaymentMethods), [accountPaymentMethods]);

    // Load Transactions when accountId changes
    useEffect(() => {
        if (transaction) {
            const transactionFields: FormState = {
                user_id: transaction.user_id,
                amount: transaction.amount.toString(),
                type: transaction.type,
                category_id: transaction.category_id.toString(),
                merchant_id: transaction.merchant_id ? transaction.merchant_id.toString() : null,
                payment_method_id: transaction.payment_method_id ? transaction.payment_method_id.toString() : null,
                transaction_date: transaction.transaction_date ? new Date(transaction.transaction_date) : null,
                note: transaction.note ? transaction.note : "",
            }
            setForm((p) => ({...transactionFields}));

            if (transaction.type === "Income") {
                setShowMethodInput(false);
                setShowMerchantInput(false);
            }
            if (transaction.type === "Bill" || transaction.type === "Subscription") {
                setShowMerchantInput(false);
            }

            setBtnText("Update Transaction");
            setBtnProcessingText("Updating...");
        } else {
            setForm(emptyForm);
        }

        loadAccountCategories();
        loadAccountMerchants();
        loadAccountPaymentMethods();
    }, [transaction]);

    function onChange(
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) {
        const { name, value } = e.target;

        // Form's conditionals
        if (e.target.name === "type") {
            let filtered: Category[] = accountCategories.filter(c => c.type === e.target.value);
            setFilteredCategories(filtered);
        }
        if (e.target.name === "type" && e.target.value === "Income") {
            setShowMerchantInput(false);
            setShowMethodInput(false);
        } else if (e.target.name === "type" && e.target.value !== "Income") {
            setShowMerchantInput(true);
            setShowMethodInput(true);
        }
        if (e.target.name === "type" && (e.target.value === "Bill" || e.target.value === "Subscription" || e.target.value === "Income")) {
            setShowMerchantInput(false);
        } else if (e.target.name === "type" && (e.target.value !== "Bill" || e.target.value !== "Subscription" || e.target.value !== "Income")) {
            setShowMerchantInput(true);
        }

        setForm((p) => ({ ...p, [name]: value }));
    }

    // @ts-ignore
    async function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setError("");

        const amountNum = Number(form.amount);
        // @ts-ignore
        if (!Number.isFinite(amountNum) || amountNum <= 0) {
            setSaving(false);
            setError("Amount must be a number greater than 0.");
            return;
        }

        const payload: TransactionCreatePayload = {
            user_id: 1,
            amount: amountNum,
            type: form.type,
            category_id: Number(form.category_id),
            merchant_id: form.merchant_id ? Number(form.merchant_id) : null,
            payment_method_id: form.payment_method_id ? Number(form.payment_method_id) : null,
            transaction_date: formatDateToYMD(form.transaction_date),
            note: form.note ? form.note : null,
        };

        try {
            if (transaction) {
                await transactionsApi.update(transaction.id, payload);
                onUpdated?.();
            } else {
                await transactionsApi.create(payload);
                onCreated?.();
            }
            setForm({ user_id: 0, amount: "", type: "", category_id: "", merchant_id: "", payment_method_id: "", transaction_date: null, note: "" });
        } catch (e2) {
            const err = e2 as NormalizedApiError;
            if (transaction) {
                setError(err?.normalizedMessage || "Failed to update Transaction");
            } else {
                setError(err?.normalizedMessage || "Failed to create Transaction");
            }
        } finally {
            setSaving(false);
        }
    }

    // @ts-ignore
    async function loadAccountMerchants() {
        if (!accountId) return;

        try {
            const data = await merchantsApi.listByAccount(accountId);
            setAccountMerchants(data.data.merchants);
        } catch (e) {
            const err = e as NormalizedApiError;
            setError(err?.normalizedMessage || "Failed to load merchants");
        } finally {

        }
    }

    // @ts-ignore
    async function loadAccountCategories() {
        if (!accountId) return;

        try {
            const data = await categoriesApi.listByAccount(accountId);
            setAccountCategories(data.data.categories);
            setFilteredCategories(data.data.categories);
        } catch (e) {
            const err = e as NormalizedApiError;
            setError(err?.normalizedMessage || "Failed to load categories");
        } finally {

        }
    }

    // @ts-ignore
    async function loadAccountPaymentMethods() {
        if (!accountId) return;

        try {
            const data = await paymentMethodsApi.listByAccount(accountId);
            setAccountPaymentMethods(data.data.paymentMethods);
        } catch (e) {
            const err = e as NormalizedApiError;
            setError(err?.normalizedMessage || "Failed to load payment methods.");
        } finally {

        }
    }

    return (
        <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Amount</label>
                <input
                    name="amount"
                    value={form.amount}
                    onChange={onChange}
                    type="number"
                    step="0.01"
                    className="w-full border border-gray-200 rounded-md px-3 py-2 text-base"
                    placeholder="0.00"
                />
            </div>

            <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Type</label>
                <select name="type"
                        className="w-full border border-gray-200 rounded-md px-3 py-2 text-base bg-white"
                        value={form.type} onChange={onChange}>
                    <option value="">Select Type</option>
                    {transactionTypes.map((t, i) => (
                        <option key={i} value={t}>{t}</option>
                    ))}
                </select>
            </div>

            <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
                <select name="category_id"
                        className="w-full border border-gray-200 rounded-md px-3 py-2 text-base bg-white"
                        value={form.category_id} onChange={onChange}>
                    <option value="">Select Category</option>
                    {filteredCategories.map((c) => (
                        <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                </select>
            </div>

            <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Date (Optional)</label>
                <Datepicker className="bg-white text-base" name="transaction_date" value={form.transaction_date || new Date()}
                            onChange={(date) =>
                                setForm((prev) => ({
                                    ...prev,
                                    transaction_date: date ?? new Date(),
                                }))
                            }
                />
            </div>

            {showMerchantInput && (
                <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Merchant (Optional)</label>
                    <select name="merchant_id"
                            className="w-full border border-gray-200 rounded-md px-3 py-2 text-base bg-white"
                            value={form.merchant_id} onChange={onChange}>
                        <option value="">Select Merchant</option>
                        {normalizedMerchants.map((m) => (
                            <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                    </select>
                </div>
            )}


            {showMethodInput && (
                <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">Payment Method (Optional)</label>
                    <select name="payment_method_id"
                            className="w-full border border-gray-200 rounded-md px-3 py-2 text-base bg-white"
                            value={form.payment_method_id} onChange={onChange}>
                        <option value="">Select Payment Method</option>
                        {normalizedPaymentMethods.map((p) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                    </select>
                </div>
            )}

            <div className="md:col-span-4">
                <label className="block text-xs font-medium text-slate-700 mb-1">Note</label>
                <textarea
                    name="note"
                    value={form.note}
                    onChange={onChange}
                    className="w-full border border-gray-200 rounded-md px-3 py-2 text-base"
                    rows={3}
                    placeholder="(optional)"
                />
            </div>

            {error ? <div className="md:col-span-4 text-sm text-red-600">{error}</div> : null}

            <div className="md:col-span-4 flex justify-end">
                <button disabled={saving}
                        className="px-4 py-2 rounded-md bg-slate-900 text-white text-sm disabled:opacity-60">
                    {saving ? btnProcessingText : btnText}
                </button>
            </div>
        </form>
    );
}
