// @ts-ignore
import React, { useEffect, useMemo, useState } from "react";
import {transactionsApi, Transaction, TransactionGetPayload} from "../../api/resources/transactions.api";
import {formatDate, normalizeList} from "../../utils/helper-functions";
import type { NormalizedApiError } from "../../api/http";
import TransactionForm from "./TransactionForm";
import { Popup } from "../../components/Popup";
import {PencilIcon, TrashIcon} from "@heroicons/react/16/solid";
import {DeleteConfirmation} from "../../components/DeleteConfirmation";
import {TransactionCard} from "../../components/TransactionCard";
import {useAppData} from "../../context/AppDataContext";


export default function TransactionsPage() {
    const { categories, merchants,
        loadingCategories, reloadCategories, reloadMerchants
    } = useAppData();
    /*
    To be updated later..
    It should be stored in the context state upon login
     */
    const accountId = 1;
    const currentDate = new Date();
    const defaultMonth = currentDate.getMonth() + 1;
    const defaultYear = currentDate.getFullYear();
    const defaultCategory = 0;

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
    const [currentCategory, setCurrentCategory] = useState<number>(defaultCategory);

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
                month: currentMonth,
                category_id: currentCategory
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
    }, [accountId, currentMonth, currentYear, currentCategory]);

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

    function filterTransactions(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
        const { name, value } = e.target;
        if (name === "month") {
            setCurrentMonth(Number(value));
        }
        if (name === "year") {
            setCurrentYear(Number(value));
        }
        if (name === "category" && value !== 0) {
            setCurrentCategory(Number(value));
        }
    }

    function resetFilters(): void {
        setCurrentMonth(defaultMonth);
        setCurrentYear(defaultYear);
        setCurrentCategory(defaultYear);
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

                <div className="filters-wrapepr grid grid-cols-2 md:grid-cols-4 gap-3 my-3">
                    <div className="md:col-span-1">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Filter by Year and
                            Month</label>

                        <div className="flex gap-1">
                            <select name="year" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm bg-white" onChange={filterTransactions}>
                                <option value="2026" selected>2026</option>
                            </select>

                            <select name="month" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm bg-white" onChange={filterTransactions}>
                                <option value="">Select Month</option>
                                <option value="01">January</option>
                                <option value="02">February</option>
                                <option value="03">March</option>
                                <option value="04">April</option>
                                <option value="05">May</option>
                                <option value="06">June</option>
                                <option value="07">July</option>
                                <option value="08">August</option>
                                <option value="09">September</option>
                                <option value="10">October</option>
                                <option value="11">November</option>
                                <option value="12">December</option>
                            </select>
                        </div>
                    </div>

                    <div className="md:col-span-1">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Filter by Category</label>

                        <div className="flex gap-1">
                            <select name="category" className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm bg-white" onChange={filterTransactions}>
                                <option value="">Select Category</option>
                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.title}
                                    </option>
                                ))}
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
                    <div className="mobile-lists">
                            {normalized.map((t, i) => (
                                <TransactionCard key={t.id} transaction={t} onEdit={() => editTransaction(t)} onDelete={() => deleteTransaction(t)} />
                            ))}
                        </div>

                        <div className="desktop-lists">
                            <table className="min-w-full text-sm">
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
                    </div>
                )}
            </div>
        </div>
    );
}
