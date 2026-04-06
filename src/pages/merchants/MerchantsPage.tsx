import { useEffect, useMemo, useState } from "react";
import { normalizeList } from "../../utils/helper-functions";
import type { NormalizedApiError } from "../../api/http";
import {Popup} from "../../components/Popup";
import {PencilIcon, TrashIcon} from "@heroicons/react/16/solid";
import {DeleteConfirmation} from "../../components/DeleteConfirmation";
import {merchantsApi, Merchant} from "../../api/resources/merchants.api";
import MerchantForm from "./MerchantForm";
import {MerchantCard} from "../../components/MerchantCard";

export default function MerchantsPage() {
    /*
    To be updated later..
    It should be stored in the context state upon login
     */
    const accountId = 1;

    // Store raw API items, loading state, and error
    const [items, setItems] = useState<Merchant[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>("");

    // Popup related variables
    const [isMerchantPopupOpen, setIsMerchantPopupOpen] = useState(false);
    const [isDeletePopupOpen, setIsDeletePopupOpen] = useState(false);

    // Actions related
    const [selectedMerchant, setSelectedMerchant] = useState<Merchant | undefined>();

    // Always work with a plain Spending[] in the UI
    const normalized = useMemo(() => normalizeList(items), [items]);

    // Fetch transactions for the current account
    // @ts-ignore
    async function load() {
        if (!accountId) return;

        setLoading(true);
        setError("");
        setSelectedMerchant(undefined);

        try {
            const data = await merchantsApi.listByAccount(accountId);
            setItems(data.data.merchants);
        } catch (e) {
            const err = e as NormalizedApiError;
            setError(err?.normalizedMessage || "Failed to load merchants");
        } finally {
            setLoading(false);
        }
    }

    // Load transactions when accountId changes
    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [accountId]);

    function openMerchantPopup() {
        setIsMerchantPopupOpen(true);
    }

    function closeMerchantPopup() {
        setIsMerchantPopupOpen(false);
        load();
    }

    function editMerchant(merchant: Merchant) {
        setIsMerchantPopupOpen(true);
        setSelectedMerchant(merchant);
    }

    function deleteMerchant(merchant: Merchant) {
        setIsDeletePopupOpen(true);
        setSelectedMerchant(merchant);
    }

    function closeDeletePopup() {
        setIsDeletePopupOpen(false);
        load();
    }

    // @ts-ignore
    return (
        <div>
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">Merchants</h1>
                    <p className="text-slate-600 text-sm">
                        Account ID: <span className="font-medium">{accountId}</span>
                    </p>
                </div>

                <button onClick={openMerchantPopup} className="text-sm px-3 py-1.5 rounded-md bg-slate-900 text-white">
                    Add Merchant
                </button>

            </div>

            <div className="bg-white border rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b flex items-center justify-between">
                    <h2 className="font-semibold">All Merchants</h2>
                    {/* Manual reload */}
                    <button
                        onClick={load}
                        className="text-sm px-3 py-1.5 rounded-md border hover:bg-slate-50"
                    >
                        Refresh
                    </button>
                </div>

                {/* Render error, loading, empty, or table */}
                {error ? (
                    <div className="p-4 text-sm text-red-600">{error}</div>
                ) : loading ? (
                    <div className="p-4 text-sm text-slate-600">Loading…</div>
                ) : normalized.length === 0 ? (
                    <div className="p-4 text-sm text-slate-600">No merchants yet.</div>
                ) : (
                    <>
                        <div className="mobile-lists">
                            {normalized.map((merchant, index) => (
                                <MerchantCard key={index} merchant={merchant} onEdit={() => editMerchant(merchant)} onDelete={() => deleteMerchant(merchant)} />
                            ))}
                        </div>

                        <div className="overflow-x-auto desktop-lists">
                            <table className="min-w-full text-sm">
                                <thead className="bg-slate-50 text-slate-700">
                                <tr className="text-left">
                                    <th className="px-4 py-3 w-0/12">#</th>
                                    <th className="px-4 py-3 w-10/12">Name</th>
                                    <th className="px-4 py-3">Actions</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y">
                                {normalized.map((m, i) => (
                                    <tr key={m.id} className="text-slate-800">
                                        <td className="px-4 py-3">{i + 1}</td>
                                        <td className="px-4 py-3">{m.name}</td>
                                        {/* Delete action placeholder */}
                                        <td className="text-center px-4 pt-3 flex gap-3 items-center">
                                            <PencilIcon className="size-4 text-orange-300 cursor-pointer"
                                                        onClick={() => editMerchant(m)}/>
                                            <TrashIcon className="size-4 text-red-500 cursor-pointer"
                                                       onClick={() => deleteMerchant(m)}/>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>

            <Popup open={isMerchantPopupOpen} onClose={closeMerchantPopup} title="Add Merchant">
                <MerchantForm accountId={accountId} onCreated={closeMerchantPopup} onUpdated={closeMerchantPopup}
                              merchant={selectedMerchant}/>
            </Popup>

            <Popup open={isDeletePopupOpen} onClose={closeDeletePopup} title="Delete Merchant">
                <DeleteConfirmation objId={selectedMerchant?.id} objType="merchant" onConfirm={closeDeletePopup}
                                    onCancel={closeDeletePopup}/>
            </Popup>
        </div>
    );
}
