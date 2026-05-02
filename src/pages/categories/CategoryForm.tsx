// @ts-ignore
import React, {useEffect, useState} from "react";
import {categoriesApi, Category, CategoryCreatePayload} from "../../api/resources/categories.api";
import type { NormalizedApiError } from "../../api/http";


type Props = {
    accountId: number;
    onCreated?: () => void;
    onUpdated?: () => void;
    category?: Category;
};

type FormState = {
    account_id: number,
    title: string;
    budget: string;
    type: string;
    frequency: string;
};

export default function CategoryForm({ accountId, onCreated, onUpdated, category }: Props) {
    const emptyForm: FormState = {
        account_id: 0,
        title: "",
        budget: "",
        type: "",
        frequency: "",
    }
    const [form, setForm] = useState<FormState>(emptyForm);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [btnText, setBtnText] = useState<string>("Add Category");
    const [btnProcessingText, setBtnProcessingText] = useState<string>("Saving...");
    const [showBudgetInput, setShowBudgetInput] = useState<boolean>(true);

    const categoryFrequencies: string[] = ["Monthly", "Yearly"];
    const categoryTypes: string[] = ["Expense", "Income", "Savings & Investments", "Bill", "Subscription"];

    // Load transactions when accountId changes
    useEffect(() => {
        if (category) {
            const categoryFields: FormState = {
                account_id: category.account_id,
                title: category.title,
                budget: category.budget.toString(),
                type: category.type,
                frequency: category.frequency
            }
            setForm((p) => ({...categoryFields}));

            if (category.type === "Income") {
                setShowBudgetInput(false);
            }

            setBtnText("Update Category");
            setBtnProcessingText("Updating...");
        } else {
            setForm(emptyForm);
        }
    }, [category]);

    function onChange(
        e: React.ChangeEvent<HTMLInputElement>
    ) {
        const { name, value } = e.target;

        // Form's conditionals
        if (e.target.name === "type" && e.target.value === "Income") {
            setShowBudgetInput(false);
        } else if (e.target.name === "type" && e.target.value !== "Income") {
            setShowBudgetInput(true);
        }

        setForm((p) => ({ ...p, [name]: value }));
    }

    // @ts-ignore
    async function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setError("");

        const budgetNum = Number(form.budget);
        // @ts-ignore
        if ((!Number.isFinite(budgetNum) || budgetNum <= 0) && form.type !== "Income") {
            setSaving(false);
            setError("Budget must be a number greater than 0.");
            return;
        }

        const payload: CategoryCreatePayload = {
            account_id: 1,
            budget: budgetNum,
            title: form.title,
            type: form.type,
            frequency: form.frequency,
        };

        try {
            if (category) {
                await categoriesApi.update(category.id, payload);
                onUpdated?.();
            } else {
                await categoriesApi.create(payload);
                onCreated?.();
            }
            setForm({ account_id: 0, title: "", budget: "", type: "", frequency: "" });
        } catch (e2) {
            const err = e2 as NormalizedApiError;
            if (category) {
                setError(err?.normalizedMessage || "Failed to update category");
            } else {
                setError(err?.normalizedMessage || "Failed to create category");
            }
        } finally {
            setSaving(false);
        }
    }

    return (
        <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-3 md:w-full">
            <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Title</label>
                <input
                    name="title"
                    value={form.title}
                    onChange={onChange}
                    type="text"
                    className="w-full border border-gray-200 rounded-md px-3 py-2 text-base"
                    placeholder="Category's title"
                />
            </div>

            <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Type</label>
                <select name="type" className="w-full border border-gray-200 rounded-md px-3 py-2 text-base bg-white"
                        value={form.type} onChange={onChange}>
                    <option value="">Select Type</option>
                    {categoryTypes.map((t, i) => (
                        <option key={i} value={t}>{t}</option>
                    ))}
                </select>
            </div>

            <div className="hidden">
                <label className="block text-xs font-medium text-slate-700 mb-1">Frequency</label>
                <select name="frequency" className="w-full border border-gray-200 rounded-md px-3 py-2 text-base bg-white"
                        value={form.frequency} onChange={onChange}>
                    <option value="">Select Frequency</option>
                    {categoryFrequencies.map((f, i) => (
                        <option key={i} value={f}>{f}</option>
                    ))}
                </select>
            </div>

            <div>
                {showBudgetInput && (
                    <>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Budget</label>
                        <input
                            name="budget"
                            value={form.budget}
                            onChange={onChange}
                            type="number"
                            step="0.01"
                            className="w-full border border-gray-200 rounded-md px-3 py-2 text-base"
                            placeholder="0.00"
                        />
                    </>
                )}
            </div>

            {error ? <div className="md:col-span-2 text-sm text-red-600">{error}</div> : null}

            <div className="md:col-span-2 flex justify-end">
                <button disabled={saving}
                        className="px-4 py-2 rounded-md bg-slate-900 text-white text-sm disabled:opacity-60">
                    {saving ? btnProcessingText : btnText}
                </button>
            </div>
        </form>
    );
}
