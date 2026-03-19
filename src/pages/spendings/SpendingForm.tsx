import {useEffect, useMemo, useState} from "react";
import {spendingsApi, Spending, SpendingCreatePayload} from "../../api/resources/spendings.api";
import type { NormalizedApiError } from "../../api/http";
import {ApiList, Merchant, merchantsApi} from "../../api/resources/merchants.api";
import {formatDateToYMD, normalizeList} from "../../utils/helper-functions";
import {categoriesApi, Category} from "../../api/resources/categories.api";
import { Button } from "flowbite-react";
import { Datepicker } from "flowbite-react";
import {PaymentMethod, paymentMethodsApi} from "../../api/resources/payment-methods.api";

type Props = {
    accountId: number;
    onCreated?: () => void;
    onUpdated?: () => void;
    spending?: Spending;
};

type FormState = {
    user_id: number,
    amount: string;
    category_id: string;
    merchant_id: string;
    payment_method_id: string;
    transaction_date: Date | null;
    note: string;
};


export default function SpendingForm({ accountId, onCreated, onUpdated, spending }: Props) {
    const emptyForm: FormState = {
        user_id: 0,
        amount: "",
        category_id: "",
        merchant_id: "",
        payment_method_id: "",
        transaction_date: null,
        note: "",
    }
    const [form, setForm] = useState<FormState>(emptyForm);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [btnText, setBtnText] = useState<string>("Add Spending");
    const [btnProcessingText, setBtnProcessingText] = useState<string>("Saving...");
    const [accountMerchants, setAccountMerchants] = useState<ApiList<Merchant>>([]);
    const [accountCategories, setAccountCategories] = useState<ApiList<Category>>([]);
    const [accountPaymentMethods, setAccountPaymentMethods] = useState<ApiList<PaymentMethod>>([]);

    const normalizedMerchants = useMemo(() => normalizeList(accountMerchants), [accountMerchants]);
    const normalizedCategories = useMemo(() => normalizeList(accountCategories), [accountCategories]);
    const normalizedPaymentMethods = useMemo(() => normalizeList(accountPaymentMethods), [accountPaymentMethods]);

    // Load spendings when accountId changes
    useEffect(() => {
        console.log("spending")

        if (spending) {
            const spendingFields: FormState = {
                user_id: spending.user_id,
                amount: spending.amount.toString(),
                category_id: spending.category_id.toString(),
                merchant_id: spending.merchant_id.toString(),
                payment_method_id: spending.payment_method_id.toString(),
                transaction_date: spending.transaction_date ? new Date(spending.transaction_date) : null,
                note: spending.note
            }
            setForm((p) => ({...spendingFields}));

            setBtnText("Update Spending");
            setBtnProcessingText("Updating...");
        } else {
            setForm(emptyForm);
        }

        loadAccountCategories();
        loadAccountMerchants();
        loadAccountPaymentMethods();
    }, [spending]);

    function onChange(
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) {
        const { name, value } = e.target;
        setForm((p) => ({ ...p, [name]: value }));
    }

    function setDate(date) {
        setForm((p) => ({ ...p, transaction_date: date }));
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

        const payload: SpendingCreatePayload = {
            user_id: 1,
            amount: amountNum,
            category_id: Number(form.category_id),
            merchant_id: form.merchant_id ? Number(form.merchant_id) : null,
            payment_method_id: form.payment_method_id ? Number(form.payment_method_id) : null,
            transaction_date: formatDateToYMD(form.transaction_date),
            note: form.note ? form.note : null,
        };

        try {
            if (spending) {
                await spendingsApi.update(spending.id, payload);
                onUpdated?.();
            } else {
                await spendingsApi.create(accountId, payload);
                onCreated?.();
            }
            setForm({ user_id: 0, amount: "", category_id: "", merchant_id: "", payment_method_id: "", transaction_date: null, note: "" });
        } catch (e2) {
            const err = e2 as NormalizedApiError;
            if (spending) {
                setError(err?.normalizedMessage || "Failed to update spending");
            } else {
                setError(err?.normalizedMessage || "Failed to create spending");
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
                    className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm"
                    placeholder="0.00"
                />
            </div>

            <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
                <select name="category_id" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm bg-white"
                        value={form.category_id} onChange={onChange}>
                    <option value="">Select Category</option>
                    {normalizedCategories.map((c) => (
                        <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                </select>
            </div>

            <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Merchant (Optional)</label>
                <select name="merchant_id" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm bg-white"
                        value={form.merchant_id} onChange={onChange}>
                    <option value="">Select Merchant</option>
                    {normalizedMerchants.map((m) => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                </select>
            </div>

            <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Payment Method (Optional)</label>
                <select name="payment_method_id" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm bg-white"
                        value={form.payment_method_id} onChange={onChange}>
                    <option value="">Select Merchant</option>
                    {normalizedPaymentMethods.map((p) => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                </select>
            </div>

            <div className="md:col-span-4">
                <label className="block text-xs font-medium text-slate-700 mb-1">Date</label>
                <Datepicker className="bg-white" value={form.transaction_date || new Date()}
                            onChange={(date) =>
                                setForm((prev) => ({
                                    ...prev,
                                    transaction_date: date ?? null,
                                }))
                            }
                />
            </div>

            <div className="md:col-span-4">
                <label className="block text-xs font-medium text-slate-700 mb-1">Note</label>
                <textarea
                    name="note"
                    value={form.note}
                    onChange={onChange}
                    className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm"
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
