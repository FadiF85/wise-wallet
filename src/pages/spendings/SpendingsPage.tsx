import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { spendingsApi, Spending, ApiList } from "../../api/resources/spendings.api";
import { normalizeList } from "../../utils/helper-functions";
import type { NormalizedApiError } from "../../api/http";
import SpendingForm from "./SpendingForm";
import { Popup } from "../../components/Popup";
import {PencilIcon, TrashIcon} from "@heroicons/react/16/solid";
import {DeleteConfirmation} from "../../components/DeleteConfirmation";
import {MyAccordion} from "../../components/Accordion";

export default function SpendingsPage() {
    /*
    To be updated later..
    It should be stored in the context state upon login
     */
    const accountId = 1;

    // Store raw API items, loading state, and error
    const [items, setItems] = useState<ApiList<Spending>>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>("");
    // Popup related variables
    const [isSpendingPopupOpen, setIsSpendingPopupOpen] = useState(false);
    const [isDeletePopupOpen, setIsDeletePopupOpen] = useState(false);
    // Actions related
    const [selectedSpending, setSelectedSpending] = useState<Spending | undefined>();

    // Always work with a plain Spending[] in the UI
    const normalized = useMemo(() => normalizeList(items), [items]);

    // Fetch spendings for the current account
    // @ts-ignore
    async function load() {
        if (!accountId) return;

        setLoading(true);
        setError("");
        setSelectedSpending(undefined)

        try {
            const data = await spendingsApi.listByAccount(accountId);
            setItems(data.data.spendings);
        } catch (e) {
            const err = e as NormalizedApiError;
            setError(err?.normalizedMessage || "Failed to load spendings");
        } finally {
            setLoading(false);
        }
    }

    // Load spendings when accountId changes
    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [accountId]);

    function openSpendingPopup() {
        setIsSpendingPopupOpen(true);
    }

    function closeSpendingPopup() {
        setIsSpendingPopupOpen(false);
        load();
    }

    function closeDeletePopup() {
        setIsDeletePopupOpen(false);
        load();
    }

    function editSpending(spending: Spending) {
        setIsSpendingPopupOpen(true);
        setSelectedSpending(spending);
    }

    function deleteSpending(spending: Spending) {
        setIsDeletePopupOpen(true);
        setSelectedSpending(spending);
    }

    // @ts-ignore
    // @ts-ignore
    return (
        <div>
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">Spendings</h1>
                    <p className="text-slate-600 text-sm">
                        Account ID: <span className="font-medium">{accountId}</span>
                    </p>
                </div>

                <button onClick={openSpendingPopup} className="text-sm px-3 py-1.5 rounded-md bg-slate-900 text-white">
                    Add Spending
                </button>
            </div>

            <Popup open={isSpendingPopupOpen} onClose={closeSpendingPopup} title="Add Spending">
                <SpendingForm accountId={accountId} onCreated={closeSpendingPopup} onUpdated={closeSpendingPopup} spending={selectedSpending} />
            </Popup>

            <Popup open={isDeletePopupOpen} onClose={closeDeletePopup} title="Delete Spending">
                <DeleteConfirmation objId={selectedSpending?.id} objType="spending" onConfirm={closeDeletePopup} onCancel={closeDeletePopup} />
            </Popup>

            <div className="bg-white border rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b flex items-center justify-between">
                    <h2 className="font-semibold">All Spendings</h2>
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
                    <div className="p-4 text-sm text-slate-600">No spendings yet.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <div className="mobile-spendings">
                            {normalized.map((a, i) => (
                                <MyAccordion key={i}
                                             title={<div className="accordion-title spendings">
                                                 <div className="left-col">
                                                     <div className="item index">
                                                         <div className="item-label">{i + 1}</div>
                                                     </div>
                                                     <div className="item">
                                                         <div className="item-label">Amount: </div>
                                                         <div className="item-content">${a.amount}</div>
                                                     </div>
                                                     <div className="item">
                                                         <div className="item-label">Category: </div>
                                                         <div className="item-content">{a.category}</div>
                                                     </div>
                                                 </div>

                                                 <div className="right-col">
                                                     <PencilIcon className="size-4 text-orange-300 cursor-pointer" onClick={() => editSpending(a)} />
                                                     <TrashIcon className="size-4 text-red-500 cursor-pointer" onClick={() => deleteSpending(a)} />
                                                 </div>
                                             </div>}

                                             body={
                                                 <div className="accordion-content spendings">
                                                     <div className="item">
                                                         <div className="item-label">Merchant:</div>
                                                         <div className="item-content">{a.merchant ?? "-"}</div>
                                                     </div>

                                                     <div className="item">
                                                         <div className="item-label">Payment Method:</div>
                                                         <div className="item-content">{a.payment_method ?? "-"}</div>
                                                     </div>

                                                     <div className="item">
                                                         <div className="item-label">Date:</div>
                                                         <div className="item-content">{a.transaction_date ?? "-"}</div>
                                                     </div>

                                                     <div className="item">
                                                         <div className="item-label">Notes:</div>
                                                         <div className="item-content">{a.note ?? "-"}</div>
                                                     </div>
                                                 </div>
                                             }
                                />
                            ))}
                        </div>

                        <table className="min-w-full text-sm desktop-spendings">
                            <thead className="bg-slate-50 text-slate-700">
                            <tr className="text-left">
                                <th className="px-4 py-3 w-1/12">Amount</th>
                                <th className="px-4 py-3 w-2/12">Category</th>
                                <th className="px-4 py-3 w-2/12">Merchant</th>
                                <th className="px-4 py-3 w-1/12">Date</th>
                                <th className="px-4 py-3 w-2/12">Payment Method</th>
                                <th className="px-4 py-3">Note</th>
                                <th className="px-4 py-3 w-1/12">Actions</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y">
                            {normalized.map((a, i) => (
                                <tr key={a.id} className="text-slate-800">
                                    <td className="px-4 py-3">${a.amount}</td>
                                    <td className="px-4 py-3">{a.category ?? "-"}</td>
                                    <td className="px-4 py-3">{a.merchant ?? "-"}</td>
                                    <td className="px-4 py-3">{a.transaction_date ?? "-"}</td>
                                    <td className="px-4 py-3">{a.payment_method ?? "-"}</td>
                                    <td className="px-4 py-3">{a.note ?? "-"}</td>
                                    {/* Delete action placeholder */}
                                    <td className="text-center px-4 pt-3 flex gap-3 items-center">
                                        <PencilIcon className="size-4 text-orange-300 cursor-pointer" onClick={() => editSpending(a)} />
                                        <TrashIcon className="size-4 text-red-500 cursor-pointer" onClick={() => deleteSpending(a)} />
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
