import { useState } from "react";
import { activitiesApi, ActivityCreatePayload } from "../../api/resources/activities.api";
import type { NormalizedApiError } from "../../api/http";

type Props = {
    accountId: string;
    onCreated?: () => void;
};

type FormState = {
    amount: string;
    category_id: string;
    vendor_id: string;
    note: string;
};

export default function ActivityForm({ accountId, onCreated }: Props) {
    const [form, setForm] = useState<FormState>({
        amount: "",
        category_id: "",
        vendor_id: "",
        note: "",
    });

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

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

        const payload: ActivityCreatePayload = {
            amount: amountNum,
            category_id: form.category_id ? Number(form.category_id) : null,
            vendor_id: form.vendor_id ? Number(form.vendor_id) : null,
            note: form.note ? form.note : null,
        };

        try {
            await activitiesApi.create(accountId, payload);
            setForm({ amount: "", category_id: "", vendor_id: "", note: "" });
            onCreated?.();
        } catch (e2) {
            const err = e2 as NormalizedApiError;
            setError(err?.normalizedMessage || "Failed to create activity");
        } finally {
            setSaving(false);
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
                    placeholder="12.50"
                />
            </div>

            <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Category ID</label>
                <input
                    name="category_id"
                    value={form.category_id}
                    onChange={onChange}
                    type="number"
                    className="w-full border rounded-md px-3 py-2 text-sm"
                    placeholder="(optional)"
                />
            </div>

            <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Vendor ID</label>
                <input
                    name="vendor_id"
                    value={form.vendor_id}
                    onChange={onChange}
                    type="number"
                    className="w-full border rounded-md px-3 py-2 text-sm"
                    placeholder="(optional)"
                />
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
                <button
                    disabled={saving}
                    className="px-4 py-2 rounded-md bg-slate-900 text-white text-sm disabled:opacity-60"
                >
                    {saving ? "Saving..." : "Add Activity"}
                </button>
            </div>
        </form>
    );
}
