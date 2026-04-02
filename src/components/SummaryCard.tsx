// @ts-ignore
import React from "react";
import {Summary} from "../api/resources/summaries.api";
import {WalletIcon, BanknotesIcon, ArrowPathRoundedSquareIcon, CalculatorIcon} from "@heroicons/react/16/solid";


type Props = {
    key: number;
    summary: Summary;
};

export function SummaryCard({ summary, key }: Props) {

    function getStatus() {
        const limit = 0.8 * summary.budget;

        if (summary.total_spent <= limit) {
            return {label: "On Track", stylingClass: "text-green-700 bg-green-100 border-green-600"};
        } else if (summary.total_spent < limit && summary.total_spent > summary.budget) {
            return {label: "At Risk", stylingClass: "text-orange-700 bg-orange-100 border-orange-600"};
        } else {
            return {label: "Over Budget", stylingClass: "text-red-700 bg-red-100 border-red-600"};
        }
    }

    return (
        <div className="p-3 border rounded-xl m-2">
            <div className="top flex justify-between items-center">
                <div className="flex items-center gap-2">
                    {
                        summary.type === "Income" ? (
                            <WalletIcon className="text-green-600 w-6"/>
                        ) : summary.type === "Expense" ? (
                            <BanknotesIcon className="text-red-600 w-6"/>
                        ) : (
                            <ArrowPathRoundedSquareIcon className="text-orange-400 w-6"/>
                        )
                    }

                    <div>
                        <div className="font-semibold">{summary.title}</div>
                        <div
                            className="font-light text-xs">{`${summary.transactions_count} ${summary.transactions_count > 1 ? 'Transactions' : 'Transaction'} `}</div>
                    </div>
                </div>

                { summary.type !== "Income" ? (
                    <div className="font-semibold">
                        {`$${summary.total_spent} / $${summary.budget}`}
                    </div>
                ) : (
                    <div className="font-semibold">
                        ${summary.total_spent}
                    </div>
                )}
            </div>

            {summary.type !== "Income" && (
                <>
                    <div className="h-1 border-b w-full mt-2 mb-3"></div>

                    <div className="bottom flex justify-between items-center">
                        <div className={`text-xs font-semibold border py-1 px-2 rounded-xl ${getStatus().stylingClass}`}>{getStatus().label}</div>

                        {summary.budget ? (
                            <div
                                className={`text-xs font-bold ${summary.total_spent > summary.budget ? 'text-red-600' : 'text-green-600'}`}>
                                {((summary.total_spent / summary.budget) * 100).toFixed(2)}%
                            </div>
                        ) : null}
                    </div>
                </>

            )}

        </div>
    );
}
