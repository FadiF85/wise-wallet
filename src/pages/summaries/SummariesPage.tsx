// @ts-ignore
import React, { useEffect, useMemo, useState } from "react";
import {formatDate, normalizeList} from "../../utils/helper-functions";
import type { NormalizedApiError } from "../../api/http";
import {Summary, summariesApi} from "../../api/resources/summaries.api";
import {SummaryCard} from "../../components/SummaryCard";
import {WalletIcon, BanknotesIcon, ArrowPathRoundedSquareIcon, CalculatorIcon} from "@heroicons/react/16/solid";


export default function SummariesPage() {
    /*
    To be updated later..
    It should be stored in the context state upon login
     */
    const accountId = 1;

    // Store raw API items, loading state, and error
    const [items, setItems] = useState<Summary[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>("");
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [totalExpenses, setTotalExpenses] = useState<number>(0);
    const [totalIncome, setTotalIncome] = useState<number>(0);
    const [totalBills, setTotalBills] = useState<number>(0);
    const [totalSubscriptions, setTotalSubscriptions] = useState<number>(0);

    // Computed constants
    const totalBalance = totalIncome - totalExpenses - totalBills - totalSubscriptions;


    // Always work with a plain Transaction[] in the UI
    const normalized = useMemo((): Summary[] => normalizeList(items), [items]);

    // Fetch Transactions for the current account
    // @ts-ignore
    async function load() {
        if (!accountId) return;

        setLoading(true);
        setError("");

        try {
            const data = await summariesApi.listByAccount(accountId);
            setItems(data.data.summary);

            // Get the totals
            let income = data.data.summary.reduce((accumulator, currentValue) => {
                if (currentValue.type === "Income") {
                    return accumulator + Number(currentValue.total_spent);
                }
                return accumulator;
            }, 0.00);
            setTotalIncome(income);

            let expenses = data.data.summary.reduce((accumulator, currentValue) => {
                if (currentValue.type === "Expense") {
                    return accumulator + Number(currentValue.total_spent);
                }
                return accumulator;
            }, 0.00);
            setTotalExpenses(expenses);

            let bills = data.data.summary.reduce((accumulator, currentValue) => {
                if (currentValue.type === "Bill") {
                    return accumulator + Number(currentValue.total_spent);
                }
                return accumulator;
            }, 0.00);
            setTotalBills(bills);

            let subscriptions = data.data.summary.reduce((accumulator, currentValue) => {
                if (currentValue.type === "Subscription") {
                    return accumulator + Number(currentValue.total_spent);
                }
                return accumulator;
            }, 0.00);
            setTotalSubscriptions(subscriptions);

        } catch (e) {
            const err = e as NormalizedApiError;
            setError(err?.normalizedMessage || "Failed to load summaries");
        } finally {
            setLoading(false);
        }
    }

    // Load Transactions when accountId changes
    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [accountId]);


    function getIndexClass(type: string) {
        if (type === "Income") {
            return "green-bg";
        } else if (type === "Bill" || type === "Subscription") {
            return "orange-bg";
        } else {
            return "red-bg";
        }
    }


    // @ts-ignore
    return (
        <div>
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">{formatDate(selectedDate, true, true, false)} Summary</h1>
                </div>
            </div>

            <div className="bg-white border rounded-xl p-3 mb-2">
                <div>
                    {totalIncome > 0 && (
                        <div className="flex justify-between my-3">
                            <div className="flex items-center gap-1">
                                <WalletIcon className="text-green-600 w-5"/>
                                <span className="font-semibold">Income</span>
                            </div>

                            <span className="text-green-600 font-semibold">${totalIncome.toFixed(2)}</span>
                        </div>
                    )}

                    {totalExpenses > 0 && (
                        <div className="flex justify-between my-3">
                            <div className="flex items-center gap-1">
                                <BanknotesIcon className="text-red-600 w-5"/>
                                <span className="font-semibold">Expenses</span>
                            </div>

                            <span className="text-red-600 font-semibold">${totalExpenses.toFixed(2)}</span>
                        </div>
                    )}

                    {totalBills > 0 && (
                        <div className="flex justify-between my-3">
                            <div className="flex items-center gap-1">
                                <ArrowPathRoundedSquareIcon className="text-orange-400 w-5"/>
                                <span className="font-semibold">Bills</span>
                            </div>

                            <span className="text-orange-400 font-semibold">${totalBills.toFixed(2)}</span>
                        </div>
                    )}

                    {totalSubscriptions > 0 && (
                        <div className="flex justify-between my-3">
                            <div className="flex items-center gap-1">
                                <ArrowPathRoundedSquareIcon className="text-orange-400 w-5"/>
                                <span className="font-semibold">Subscriptions</span>
                            </div>

                            <span className="text-orange-400 font-semibold">${totalSubscriptions.toFixed(2)}</span>
                        </div>
                    )}

                    <div className="h-1 border-b w-full"></div>

                    <div className="flex justify-between my-3">
                        <div className="flex items-center gap-1">
                            <CalculatorIcon className={`w-5 ${totalBalance < totalIncome ? 'text-green-600' : 'text-red-600'}`}/>
                            <span className="font-semibold">Balance</span>
                        </div>

                        <span className={`font-semibold ${totalBalance < totalIncome ? 'text-green-600' : 'text-red-600'}`}>${totalBalance.toFixed(2)}</span>
                    </div>
                </div>
            </div>

            <div className="bg-white border rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b flex items-center justify-between">
                    <h2 className="font-semibold">Transactions by Category</h2>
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
                        <div className="mobile-summaries">
                            {normalized.map((s, i) => (
                                <SummaryCard index={i} summary={s} key={s.id}/>
                            ))}
                        </div>

                        <div className="overflow-x-auto desktop-summaries">
                            <table className="min-w-full text-sm">
                                <thead className="bg-slate-50 text-slate-700">
                                <tr className="text-left">
                                    <th className="px-4 py-3 w-0/12">#</th>
                                    <th className="px-4 py-3 w-2/12">Category</th>
                                    <th className="px-4 py-3 w-2/12">Budget</th>
                                    <th className="px-4 py-3 w-2/12">Total Spend</th>
                                    <th className="px-4 py-3">Spent Percentage</th>
                                    <th className="px-4 py-3">Transactions Count</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y">
                                {normalized.map((s, i) => (
                                    <tr key={s.id} className="text-slate-800">
                                        <td className={`px-4 py-3 w-0 text-white ${getIndexClass(s.type)}`}>{i + 1}</td>
                                        <td className="px-4 py-3">{s.title}</td>
                                        <td className="px-4 py-3">{s.budget ? `$${s.budget}` : '-'}</td>
                                        <td className="px-4 py-3">${s.total_spent}</td>
                                        <td className={`px-4 py-3 ${s.total_spent > s.budget ? 'text-red-600' : 'text-green-600'}`}>
                                            {s.budget ? `${((s.total_spent / s.budget) * 100).toFixed(2)}%` : ''}
                                        </td>
                                        <td className="px-4 py-3">{s.transactions_count}</td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    </>

                )}
            </div>
        </div>
    );
}
