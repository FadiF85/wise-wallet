import React, {useEffect, useMemo, useState} from "react";
import type { NormalizedApiError } from "../../api/http";
import {ApiList, Merchant, MerchantCreatePayload, merchantsApi} from "../../api/resources/merchants.api";
import {categoriesApi, Category} from "../../api/resources/categories.api";
import {normalizeList} from "../../utils/helper-functions";

type Props = {
    accountId: number;
    onCreated?: () => void;
    onUpdated?: () => void;
    merchant?: Merchant;
};

type FormState = {
    name: string;
    category_id: number;
};

export default function MerchantForm({ accountId, onCreated, onUpdated, merchant }: Props) {
    const emptyForm: FormState = {
        name: "",
        category_id: 0,
    }
    const [form, setForm] = useState<FormState>(emptyForm);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [btnText, setBtnText] = useState<string>("Add Merchant");
    const [btnProcessingText, setBtnProcessingText] = useState<string>("Saving...");
    const [accountCategories, setAccountCategories] = useState<ApiList<Category>>([]);

    const normalizedCategories = useMemo(() => normalizeList(accountCategories), [accountCategories]);

    // Load activities when accountId changes
    useEffect(() => {

        if (merchant) {
            const merchantFields: FormState = {
                name: merchant.name,
                category_id: merchant.category_id,
            }
            setForm((p) => ({...merchantFields}));

            setBtnText("Update Merchant");
            setBtnProcessingText("Updating...");
        } else {
            console.log("here.....", emptyForm)
            setForm(emptyForm);
        }

        loadCategories();
    }, [merchant]);

    // @ts-ignore
    async function loadCategories() {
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

    function onChange(
        e: React.ChangeEvent<HTMLInputElement>
    ) {
        const { name, value } = e.target;
        setForm((p) => ({ ...p, [name]: value }));
    }

    // @ts-ignore
    async function onSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setError("");

        const payload: MerchantCreatePayload = {
            name: form.name,
            account_id: accountId,
            category_id: form.category_id,
        };

        try {
            if (merchant) {
                await merchantsApi.update(merchant.id, payload);
                onUpdated?.();
            } else {
                await merchantsApi.create(accountId, payload);
                onCreated?.();
            }
            setForm({  name: "", category_id: 0 });
        } catch (e2) {
            const err = e2 as NormalizedApiError;
            if (merchant) {
                setError(err?.normalizedMessage || "Failed to update merchant");
            } else {
                setError(err?.normalizedMessage || "Failed to create merchant");
            }
        } finally {
            setSaving(false);
        }
    }

    return (
        <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-3 md:w-full">
            <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Name</label>
                <input
                    name="name"
                    value={form.name}
                    onChange={onChange}
                    type="text"
                    className="w-full border rounded-md px-3 py-2 text-sm"
                    placeholder="Merchant's name"
                />
            </div>

            <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
                <select name="category_id" className="w-full border rounded-md px-3 py-2 text-sm bg-white"
                        value={form.category_id} onChange={onChange}>
                    <option value="">Select Category</option>
                    {normalizedCategories.map((c, i) => (
                        <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                </select>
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
