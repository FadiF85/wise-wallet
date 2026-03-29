// components/Popup.tsx
// @ts-ignore
import React, {useEffect, useState} from "react";
import {transactionsApi} from "../api/resources/transactions.api";
import type {NormalizedApiError} from "../api/http";
import {categoriesApi} from "../api/resources/categories.api";
import {merchantsApi} from "../api/resources/merchants.api";

type Props = {
    objId?: number;
    objType: string;
    onConfirm: () => void;
    onCancel: () => void;
};

export function DeleteConfirmation({ objId, objType, onConfirm, onCancel }: Props) {

    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        console.log(objId);
    }, []);

    async function deleteObj() {
        setDeleting(true);
        setError("");

        try {
            if (objType === "transaction") {
                await transactionsApi.delete(objId);
            } else if (objType === "category") {
                await categoriesApi.delete(objId);
            } else if (objType === "merchant") {
                await merchantsApi.delete(objId);
            }
            onConfirm?.();
        } catch (e2) {
            const err = e2 as NormalizedApiError;
            setError(err?.normalizedMessage || `Failed to delete ${objId}`);
        } finally {
            setDeleting(false);
        }
    }

    return (
        <div>
            <div className="font-semibold">{ `Are you sure you want to delete the selected ${objType}?` }</div>
            <div className="flex items-center justify-end gap-3 mt-5 pt-5 border-t border-gray-200">
                <button className="px-4 py-2 rounded-md bg-slate-900 text-white text-sm" onClick={onCancel}>Cancel</button>
                <button className="px-4 py-2 rounded-md bg-red-600 text-white text-sm" onClick={deleteObj}>
                    {deleting ? "Deleting..." : "Delete"}
                </button>
            </div>

            {error ? <div className="md:col-span-4 text-sm text-red-600">{error}</div> : null}
        </div>
    );
}
