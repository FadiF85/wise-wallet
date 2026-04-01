// @ts-ignore
import React, { useEffect, useMemo, useState } from "react";
import {transactionsApi, Transaction, TransactionGetPayload} from "../../api/resources/transactions.api";
import {formatDate, normalizeList} from "../../utils/helper-functions";
import type { NormalizedApiError } from "../../api/http";
import TransactionForm from "./TransactionForm";
import { Popup } from "../../components/Popup";
import {PencilIcon, TrashIcon} from "@heroicons/react/16/solid";
import {DeleteConfirmation} from "../../components/DeleteConfirmation";
import {MyAccordion} from "../../components/Accordion";
import {getFormattedDate} from "flowbite-react/dist/components/Datepicker/helpers";

export default function TransactionsPage() {
    /*
    To be updated later..
    It should be stored in the context state upon login
     */
    const accountId = 1;
    const currentDate = new Date();
    const defaultMonth = currentDate.getMonth() + 1;
    const defaultYear = currentDate.getFullYear();

    // Store raw API items, loading state, and error
    const [items, setItems] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>("");
    // Popup related variables
    const [isTransactionPopupOpen, setIsTransactionPopupOpen] = useState(false);
    const [isDeletePopupOpen, setIsDeletePopupOpen] = useState(false);
    // Actions related
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | undefined>();
    // Filtration related
    const [currentMonth, setCurrentMonth] = useState<number>(defaultMonth);
    const [currentYear, setCurrentYear] = useState<number>(defaultYear);

    // Always work with a plain Transaction[] in the UI
    const normalized = useMemo((): Transaction[] => normalizeList(items), [items]);

    // Fetch Transactions for the current account
    // @ts-ignore
    async function load() {
        if (!accountId) return;

        setLoading(true);
        setError("");
        setSelectedTransaction(undefined)

        try {
            const payload: TransactionGetPayload = {
                account_id: 1,
                year: currentYear,
                month: currentMonth
            };
            const data = await transactionsApi.listByAccount(payload);
            let mappedTransactions: Transaction[] = data.data.transactions.map(t => {
                let transactionDate = new Date(`${t.transaction_date}T00:00:00`);
                return {...t, transaction_date: formatDate(transactionDate, true, true, true)};
            });
            setItems(mappedTransactions);
        } catch (e) {
            const err = e as NormalizedApiError;
            setError(err?.normalizedMessage || "Failed to load Transactions");
        } finally {
            setLoading(false);
        }
    }

    // Load Transactions when accountId changes
    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [accountId, currentMonth, currentYear]);

    function openTransactionPopup() {
        setIsTransactionPopupOpen(true);
    }

    function closeTransactionPopup() {
        setIsTransactionPopupOpen(false);
        load();
    }

    function closeDeletePopup() {
        setIsDeletePopupOpen(false);
        load();
    }

    function editTransaction(Transaction: Transaction) {
        setIsTransactionPopupOpen(true);
        setSelectedTransaction(Transaction);
    }

    function deleteTransaction(Transaction: Transaction) {
        setIsDeletePopupOpen(true);
        setSelectedTransaction(Transaction);
    }

    function getIndexClass(transaction: Transaction) {
        if (transaction.type === "Income") {
            return "green";
        } else if (transaction.type === "Bill" || transaction.type === "Subscription") {
            return "orange";
        } else {
            return "red";
        }
    }

    function filterByMonthAndYear(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        const { name, value } = e.target;
        if (name === "month") {
            setCurrentMonth(Number(value));
        }
        if (name === "year") {
            setCurrentYear(Number(value));
        }
    }

    function resetFilters(): void {
        setCurrentMonth(defaultMonth);
        setCurrentYear(defaultYear);
        load();
    }

    // @ts-ignore
    return (
        <div>
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">Transactions</h1>
                    <p className="text-slate-600 text-sm">
                        Account ID: <span className="font-medium">{accountId}</span>
                    </p>
                </div>

                <button onClick={openTransactionPopup}
                        className="text-sm px-3 py-1.5 rounded-md bg-slate-900 text-white">
                    Add Transaction
                </button>
            </div>

            <Popup open={isTransactionPopupOpen} onClose={closeTransactionPopup} title="Add Transaction"
                   children={
                       <TransactionForm accountId={accountId} onCreated={closeTransactionPopup}
                                        onUpdated={closeTransactionPopup} transaction={selectedTransaction}/>
                   }>
            </Popup>

            <Popup open={isDeletePopupOpen} onClose={closeDeletePopup} title="Delete Transaction"
                   children={
                       <DeleteConfirmation objId={selectedTransaction?.id} objType="transaction" onConfirm={closeDeletePopup}
                                           onCancel={closeDeletePopup}/>
                   }>
            </Popup>

            <div className="bg-white border rounded-xl p-3 mb-2">
                <h2 className="font-semibold ">Filter Transactions</h2>

                <div className="filters-wrapepr grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div className="md:col-span-2 my-2">
                        <label className="block text-xs font-medium text-slate-700 mb-1">Filter by Year and
                            Month</label>

                        <div className="flex gap-1">
                            <select name="year"
                                    className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm bg-white"
                                    onChange={filterByMonthAndYear}>
                                <option value="2026" selected>2026</option>
                            </select>

                            <select name="month"
                                    className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm bg-white"
                                    onChange={filterByMonthAndYear}>
                                <option value="">Select Month</option>
                                <option value="03">March</option>
                                <option value="04">April</option>
                            </select>
                        </div>
                    </div>
                </div>

                <button onClick={resetFilters} className="text-sm px-3 py-1.5 rounded-md border hover:bg-slate-50 w-full">
                    Reset Filters
                </button>
            </div>

            <div className="bg-white border rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b flex items-center justify-between">
                    <h2 className="font-semibold">All Transactions</h2>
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
                    <div className="p-4 text-sm text-slate-600">No Transactions yet.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <div className="mobile-transactions">
                            {normalized.map((a, i) => (
                                <MyAccordion key={i}
                                             title={<div className="accordion-title transactions">
                                                 <div className="left-col">
                                                     <div className={`item index ${getIndexClass(a)}`}>
                                                         <div className="item-label">{i + 1}</div>
                                                     </div>
                                                     <div className="item amount">${a.amount}</div>
                                                     <div className="category-and-date">
                                                         <div className="item category">{a.category}</div>
                                                         <div className="item date">{a.transaction_date ?? "-"}</div>
                                                     </div>
                                                 </div>

                                                 <div className="right-col">
                                                     <PencilIcon className="size-4 text-orange-300 cursor-pointer"
                                                                 onClick={() => editTransaction(a)}/>
                                                     <TrashIcon className="size-4 text-red-500 cursor-pointer"
                                                                onClick={() => deleteTransaction(a)}/>
                                                 </div>
                                             </div>}

                                             body={
                                                 <div className="accordion-content transactions">
                                                     <div className="item">
                                                         <div className="item-label">Merchant:</div>
                                                         <div className="item-content">{a.merchant ?? "-"}</div>
                                                     </div>

                                                     <div className="item">
                                                         <div className="item-label">Payment Method:</div>
                                                         <div className="item-content">{a.payment_method ?? "-"}</div>
                                                     </div>

                                                     <div className="item notes">
                                                         <div className="item-label">Notes:</div>
                                                         <div className="item-content">{a.note ?? "-"}</div>
                                                     </div>
                                                 </div>
                                             }
                                />
                            ))}
                        </div>

                        <table className="min-w-full text-sm desktop-transactions">
                            <thead className="bg-slate-50 text-slate-700">
                            <tr className="text-left">
                                <th className="px-4 py-3 w-0/12 text-center">#</th>
                                <th className="px-4 py-3 w-1/12">Amount</th>
                                <th className="px-4 py-3 w-2/12">Category</th>
                                <th className="px-4 py-3 w-2/12">Merchant</th>
                                <th className="px-4 py-3 w-2/12">Date</th>
                                <th className="px-4 py-3 w-2/12">Payment Method</th>
                                <th className="px-4 py-3 w-2/12">Note</th>
                                <th className="px-4 py-3 w-1/12">Actions</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y">
                            {normalized.map((a, i) => (
                                <tr key={a.id} className="text-slate-800">
                                    <td className={`index px-4 py-3 text-white text-center ${getIndexClass(a)}`}>{i + 1}</td>
                                    <td className="px-4 py-3">${a.amount}</td>
                                    <td className="px-4 py-3">{a.category ?? "-"}</td>
                                    <td className="px-4 py-3">{a.merchant ?? "-"}</td>
                                    <td className="px-4 py-3">{a.transaction_date ?? "-"}</td>
                                    <td className="px-4 py-3">{a.payment_method ?? "-"}</td>
                                    <td className="px-4 py-3">{a.note ?? "-"}</td>
                                    {/* Delete action placeholder */}
                                    <td className="text-center px-4 pt-3 flex gap-3 items-center">
                                        <PencilIcon className="size-4 text-orange-300 cursor-pointer"
                                                    onClick={() => editTransaction(a)}/>
                                        <TrashIcon className="size-4 text-red-500 cursor-pointer"
                                                   onClick={() => deleteTransaction(a)}/>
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
