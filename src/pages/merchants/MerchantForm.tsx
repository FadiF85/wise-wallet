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
};

export default function MerchantForm({ accountId, onCreated, onUpdated, merchant }: Props) {
    const emptyForm: FormState = {
        name: "",
    }
    const [form, setForm] = useState<FormState>(emptyForm);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [btnText, setBtnText] = useState<string>("Add Merchant");
    const [btnProcessingText, setBtnProcessingText] = useState<string>("Saving...");

    // Load transactions when accountId changes
    useEffect(() => {

        if (merchant) {
            const merchantFields: FormState = {
                name: merchant.name
            }
            setForm((p) => ({...merchantFields}));

            setBtnText("Update Merchant");
            setBtnProcessingText("Updating...");
        } else {
            console.log("here.....", emptyForm)
            setForm(emptyForm);
        }

        // loadCategories();
    }, [merchant]);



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
        <form onSubmit={onSubmit} className="grid grid-cols-1 md:w-full">
            <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Name</label>
                <input
                    name="name"
                    value={form.name}
                    onChange={onChange}
                    type="text"
                    className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm mb-3"
                    placeholder="Merchant's name"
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
