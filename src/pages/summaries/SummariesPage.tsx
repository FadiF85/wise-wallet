// @ts-ignore
import React, { useEffect, useMemo, useState } from "react";
import {formatDate, fullMonths, normalizeList} from "../../utils/helper-functions";
import type { NormalizedApiError } from "../../api/http";
import {Summary, summariesApi, SummaryPayload} from "../../api/resources/summaries.api";
import {
    WalletIcon,
    BanknotesIcon,
    ArrowPathRoundedSquareIcon,
    CalculatorIcon,
    PencilIcon, TrashIcon
} from "@heroicons/react/16/solid";
import {MyAccordion} from "../../components/Accordion";
import {SummaryCard} from "../../components/SummaryCard";


export default function SummariesPage() {
    /*
    To be updated later..
    It should be stored in the context state upon login
     */
    const accountId = 1;
    const currentDate = new Date();
    const defaultMonth = currentDate.getMonth() + 1;
    const defaultYear = currentDate.getFullYear();

    // Store raw API items, loading state, and error
    const [items, setItems] = useState<Summary[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>("");
    const [totalExpenses, setTotalExpenses] = useState<number>(0);
    const [expensesCategories, setExpensesCategories] = useState<Summary[]>([]);
    const [totalIncome, setTotalIncome] = useState<number>(0);
    const [incomeCategories, setIncomeCategories] = useState<Summary[]>([]);
    const [totalBills, setTotalBills] = useState<number>(0);
    const [billsCategories, setBillsCategories] = useState<Summary[]>([]);
    const [totalSubscriptions, setTotalSubscriptions] = useState<number>(0);
    const [subscriptionsCategories, setSubscriptionsCategories] = useState<Summary[]>([]);

    // Filtration related
    const [currentMonth, setCurrentMonth] = useState<number>(defaultMonth);
    const [currentYear, setCurrentYear] = useState<number>(defaultYear);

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
            const payload: SummaryPayload = {
                account_id: 1,
                year: currentYear,
                month: currentMonth
            };
            const data = await summariesApi.listByAccount(payload);
            setItems(data.data.summary);

            console.log("payload", payload);

            // Get the totals
            let incomeCategories = data.data.summary.filter(s => s.type === "Income");
            if (incomeCategories.length > 0) {
                incomeCategories.sort((a, b) => a.title.localeCompare(b.title));
                setIncomeCategories(incomeCategories);

                let income = incomeCategories.reduce((accumulator, currentValue) => {
                    return accumulator + Number(currentValue.total_spent);
                }, 0.00);
                setTotalIncome(income);
            } else {
                setIncomeCategories([]);
                setTotalIncome(0);
            }


            let eCategories = data.data.summary.filter(s => s.type === "Expense");
            if (eCategories.length > 0) {
                eCategories.sort((a, b) => a.title.localeCompare(b.title));
                setExpensesCategories(eCategories);
                let expenses = eCategories.reduce((accumulator, currentValue) => {
                    return accumulator + Number(currentValue.total_spent);
                }, 0.00);
                setTotalExpenses(expenses);
            } else {
                setExpensesCategories([]);
                setTotalExpenses(0);
            }

            let bCategories = data.data.summary.filter(s => s.type === "Bill");
            if (bCategories.length > 0) {
                bCategories.sort((a, b) => a.title.localeCompare(b.title));
                setBillsCategories(bCategories);

                let bills = bCategories.reduce((accumulator, currentValue) => {
                    return accumulator + Number(currentValue.total_spent);
                }, 0.00);
                setTotalBills(bills);
            } else {
                setBillsCategories([]);
                setTotalBills(0);
            }


            let sCategories = data.data.summary.filter(s => s.type === "Subscription");
            if (sCategories.length > 0) {
                sCategories.sort((a, b) => a.title.localeCompare(b.title));
                setSubscriptionsCategories(sCategories);

                let subscriptions = sCategories.reduce((accumulator, currentValue) => {
                    return accumulator + Number(currentValue.total_spent);
                }, 0.00);
                setTotalSubscriptions(subscriptions);
            } else {
                setSubscriptionsCategories([]);
                setTotalSubscriptions(0);
            }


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
    }, [accountId, currentMonth, currentYear]);


    function getIndexClass(type: string) {
        if (type === "Income") {
            return "green-bg";
        } else if (type === "Bill" || type === "Subscription") {
            return "orange-bg";
        } else {
            return "red-bg";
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
        console.log("default month", defaultMonth);
        setCurrentMonth(defaultMonth);
        setCurrentYear(defaultYear);
        load();
    }


    // @ts-ignore
    return (
        <div>
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">{`${fullMonths[currentMonth - 1]} ${currentYear}`} Summary</h1>
                </div>
            </div>

            <div className="bg-white border rounded-xl p-3 mb-2">
                <h2 className="font-semibold ">Filter Summaries</h2>

                <div className="filters-wrapepr grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div className="md:col-span-2 my-2">
                        <label className="block text-xs font-medium text-slate-700 mb-1">Filter by Year and
                            Month</label>

                        <div className="flex gap-1">
                            <select name="year"
                                    className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm bg-white"
                                    onChange={filterByMonthAndYear} value={currentYear}>
                                <option value="2026">2026</option>
                            </select>

                            <select name="month"
                                    className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm bg-white"
                                    onChange={filterByMonthAndYear} value={`${currentMonth >= 10 ? currentYear : '0' + currentMonth.toString()}`}>
                                <option value="">Select Month</option>
                                <option value="03">March</option>
                                <option value="04">April</option>
                            </select>
                        </div>
                    </div>
                </div>

                <button onClick={resetFilters}
                        className="text-sm px-3 py-1.5 rounded-md border hover:bg-slate-50 w-full">
                    Reset Filters
                </button>
            </div>

            <div className="bg-white border rounded-xl p-3 mb-2 mobile-lists">
                <div>
                    {totalIncome > 0 && (
                        <MyAccordion
                            title={
                                <div className="flex justify-between my-3 w-full pr-1 pl-2">
                                    <div className="flex items-end gap-2">
                                        <WalletIcon className="text-green-600 w-5"/>
                                        <span className="font-semibold">Income</span>
                                    </div>
                                    <span className="text-green-600 font-semibold">${totalIncome.toFixed(2)}</span>
                                </div>
                            }
                            body={
                                <div>
                                    {incomeCategories.length > 0 && incomeCategories.map((c, i) => (
                                        <SummaryCard summary={c} key={c.id}/>
                                    ))}
                                </div>
                            }
                        />
                    )}


                    {totalExpenses > 0 && (
                        <MyAccordion
                            title={
                                <div className="flex justify-between my-3 w-full pr-1 pl-2">
                                    <div className="flex items-end gap-2">
                                        <BanknotesIcon className="text-red-600 w-5"/>
                                        <span className="font-semibold">Expenses</span>
                                    </div>
                                    <span className="text-red-600 font-semibold">${totalExpenses.toFixed(2)}</span>
                                </div>
                            }
                            body={
                                <div>
                                    {expensesCategories.length > 0 && expensesCategories.map((c, i) => (
                                        <SummaryCard summary={c} key={c.id}/>
                                    ))}
                                </div>
                            }
                        />
                    )}

                    {totalBills > 0 && (
                        <MyAccordion
                            title={
                                <div className="flex justify-between my-3 w-full pr-1 pl-2">
                                    <div className="flex items-end gap-2">
                                        <ArrowPathRoundedSquareIcon className="text-orange-400 w-5"/>
                                        <span className="font-semibold">Bills</span>
                                    </div>
                                    <span className="text-orange-400 font-semibold">${totalBills.toFixed(2)}</span>
                                </div>
                            }
                            body={
                                <div>
                                    {billsCategories.length > 0 && billsCategories.map((c, i) => (
                                        <SummaryCard summary={c} key={c.id}/>
                                    ))}
                                </div>
                            }
                        />
                    )}

                    {totalSubscriptions > 0 && (
                        <MyAccordion
                            title={
                                <div className="flex justify-between my-3 w-full pr-1 pl-2">
                                    <div className="flex items-end gap-2">
                                        <ArrowPathRoundedSquareIcon className="text-orange-400 w-5"/>
                                        <span className="font-semibold">Subscriptions</span>
                                    </div>
                                    <span
                                        className="text-orange-400 font-semibold">${totalSubscriptions.toFixed(2)}</span>
                                </div>
                            }
                            body={
                                <div>
                                    {subscriptionsCategories.length > 0 && subscriptionsCategories.map((c, i) => (
                                        <SummaryCard summary={c} key={c.id}/>
                                    ))}
                                </div>
                            }
                        />
                    )}

                    <div className="flex justify-between my-3">
                        <div className="flex items-end gap-2">
                            <CalculatorIcon
                                className={`w-5 ${totalBalance < totalIncome ? 'text-green-600' : 'text-red-600'}`}/>
                            <span className="font-semibold">Balance</span>
                        </div>

                        <span
                            className={`font-semibold ${totalBalance < totalIncome ? 'text-green-600' : 'text-red-600'}`}>${totalBalance.toFixed(2)}</span>
                    </div>
                </div>
            </div>


            <div className="bg-white border rounded-xl overflow-hidden desktop-lists">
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
                    <div className="overflow-x-auto">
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
                )}
            </div>
        </div>
    );
}
