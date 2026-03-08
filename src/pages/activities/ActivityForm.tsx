import {useEffect, useState} from "react";
import {activitiesApi, Activity, ActivityCreatePayload} from "../../api/resources/activities.api";
import type { NormalizedApiError } from "../../api/http";

type Props = {
    accountId: string;
    onCreated?: () => void;
    onUpdated?: () => void;
    activity?: Activity;
};

type FormState = {
    user_id: number,
    amount: string;
    category_id: string;
    vendor_id: string;
    note: string;
};

type Category = {
    id: number;
    title: string;
}

type Vendor = {
    id: number;
    name: string;
}

const tempCategories: [Category] = [
    {id: 1, title: "Groceries"},
    {id: 2, title: "Outings"},
    {id: 3, title: "Donations"},
    {id: 4, title: "Gifts"},
    {id: 5, title: "Auto Gas"},
    {id: 6, title: "Ordered Meals"},
];

const tempVendors: [Vendor] = [
    {id: 1, name: "Food Basics"},
    {id: 2, name: "Walmart"},
    {id: 3, name: "Costco"},
    {id: 4, name: "Starbucks"},
    {id: 5, name: "St. Mina"},
    {id: 6, name: "Tim Hortons"},
    {id: 7, name: "Centex"},
    {id: 8, name: "Petro Canada"},
    {id: 9, name: "Esso"},
    {id: 10, name: "Uber Eats"},
    {id: 11, name: "Doordash"}
];

export default function ActivityForm({ accountId, onCreated, onUpdated, activity }: Props) {
    const emptyForm: FormState = {
        user_id: 0,
        amount: "",
        category_id: "",
        vendor_id: "",
        note: "",
    }
    const [form, setForm] = useState<FormState>(emptyForm);

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [btnText, setBtnText] = useState<string>("Add Activity");
    const [btnProcessingText, setBtnProcessingText] = useState<string>("Saving...");

    // Load activities when accountId changes
    useEffect(() => {
        if (activity) {
            const activityFields: FormState = {
                user_id: activity.user_id,
                amount: activity.amount.toString(),
                category_id: activity.category_id.toString(),
                vendor_id: activity.vendor_id.toString(),
                note: activity.note
            }
            setForm((p) => ({...activityFields}));

            setBtnText("Update Activity");
            setBtnProcessingText("Updating...");
        } else {
            console.log("here.....", emptyForm)
            setForm((p) => ({...emptyForm}));
        }
    }, [activity]);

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
            user_id: 2,
            amount: amountNum,
            category_id: form.category_id ? Number(form.category_id) : null,
            vendor_id: form.vendor_id ? Number(form.vendor_id) : null,
            note: form.note ? form.note : null,
        };



        try {
            if (activity) {
                await activitiesApi.update(activity.id, payload);
                onUpdated?.();
            } else {
                await activitiesApi.create(accountId, payload);
                onCreated?.();
            }
            setForm({ amount: "", category_id: "", vendor_id: "", note: "" });
        } catch (e2) {
            const err = e2 as NormalizedApiError;
            if (activity) {
                setError(err?.normalizedMessage || "Failed to update activity");
            } else {
                setError(err?.normalizedMessage || "Failed to create activity");
            }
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
                    placeholder="0.00"
                />
            </div>

            <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
                <select name="category_id" className="w-full border rounded-md px-3 py-2 text-sm bg-white" value={form.category_id} onChange={onChange}>
                    <option value="">Select Category</option>
                    {tempCategories.map((c) => (
                        <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Vendor</label>
                <select name="vendor_id" className="w-full border rounded-md px-3 py-2 text-sm bg-white" value={form.vendor_id} onChange={onChange}>
                    <option value="">Select Vendor</option>
                    {tempVendors.map((v) => (
                        <option key={v.id} value={v.id}>{v.name}</option>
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
