import {useEffect, useMemo, useState} from "react";
import {spendingsApi, Spending, SpendingCreatePayload} from "../../api/resources/spendings.api";
import type { NormalizedApiError } from "../../api/http";
import {ApiList, Merchant, merchantsApi} from "../../api/resources/merchants.api";
import {normalizeList} from "../../utils/helper-functions";

type Props = {
    accountId: number;
    onCreated?: () => void;
    onUpdated?: () => void;
    spending?: Spending;
};

type FormState = {
    user_id: number,
    amount: string;
    merchant_id: string;
    note: string;
};


export default function SpendingForm({ accountId, onCreated, onUpdated, spending }: Props) {
    const emptyForm: FormState = {
        user_id: 0,
        amount: "",
        merchant_id: "",
        note: "",
    }
    const [form, setForm] = useState<FormState>(emptyForm);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [btnText, setBtnText] = useState<string>("Add Spending");
    const [btnProcessingText, setBtnProcessingText] = useState<string>("Saving...");
    const [accountMerchants, setAccountMerchants] = useState<ApiList<Merchant>>([]);

    const normalizedMerchants = useMemo(() => normalizeList(accountMerchants), [accountMerchants]);

    // Load spendings when accountId changes
    useEffect(() => {
        console.log("spending")

        if (spending) {
            const spendingFields: FormState = {
                user_id: spending.user_id,
                amount: spending.amount.toString(),
                merchant_id: spending.merchant_id.toString(),
                note: spending.note
            }
            setForm((p) => ({...spendingFields}));

            setBtnText("Update Spending");
            setBtnProcessingText("Updating...");
        } else {
            console.log("here.....", emptyForm)
            setForm(emptyForm);
        }

        loadAccountMerchants();
    }, [spending]);

    function onChange(
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) {
        const { name, value } = e.target;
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

        const payload: SpendingCreatePayload = {
            user_id: 1,
            amount: amountNum,
            merchant_id: form.merchant_id ? Number(form.merchant_id) : null,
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
            setForm({ user_id: 0, amount: "", merchant_id: "", note: "" });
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

    return (
        <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Amount</label>
                <input
                    name="amount"
                    value={form.amount}
                    onChange={onChange}
                    type="number"
                    step="0.01"
                    className="w-full border rounded-md px-3 py-2 text-sm"
                    placeholder="0.00"
                />
            </div>

            <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Merchant</label>
                <select name="merchant_id" className="w-full border rounded-md px-3 py-2 text-sm bg-white" value={form.merchant_id} onChange={onChange}>
                    <option value="">Select Merchant</option>
                    {normalizedMerchants.map((m) => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                </select>
            </div>

            <div className="md:col-span-4">
                <label className="block text-xs font-medium text-slate-700 mb-1">Note</label>
                <textarea
                    name="note"
                    value={form.note}
                    onChange={onChange}
                    className="w-full border rounded-md px-3 py-2 text-sm"
                    rows={3}
                    placeholder="(optional)"
                />
            </div>

            {error ? <div className="md:col-span-4 text-sm text-red-600">{error}</div> : null}

            <div className="md:col-span-4 flex justify-end">
                <button disabled={saving} className="px-4 py-2 rounded-md bg-slate-900 text-white text-sm disabled:opacity-60">
                    {saving ? btnProcessingText : btnText}
                </button>
            </div>
        </form>
    );
}
