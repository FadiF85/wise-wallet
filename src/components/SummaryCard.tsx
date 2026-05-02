// @ts-ignore
import React from "react";
import {Summary} from "../api/resources/summaries.api";

type Props = {
    key: number;
    summary: Summary;
};

export function SummaryCard({ summary, key }: Props) {

    function getStatus() {
        const limit = 0.8 * summary.budget;

        if (summary.total_spent <= limit) {
            return {label: "On Track", stylingClass: "text-green-700 bg-green-100 border-green-600"};
        } else if (summary.total_spent > limit && summary.total_spent <= summary.budget) {
            return {label: "At Risk", stylingClass: "text-orange-600 bg-orange-100 border-orange-300"};
        } else {
            return {label: "Over Budget", stylingClass: "text-red-700 bg-red-100 border-red-600"};
        }
    }

    return (
        <div className="py-2 px-2 border rounded-xl my-1">
            <div className="top flex justify-between items-start">
                <div>
                    <div className="font-bold text-sm">{summary.title}</div>
                    <div className="font-light text-xs">{`${summary.transactions_count} ${summary.transactions_count > 1 ? 'Transactions' : 'Transaction'} `}</div>
                </div>

                { summary.type !== "Income" && summary.type !== "Savings & Investments" ? (
                    <div>
                        <div className="font-semibold text-sm text-center">
                            {`$${summary.total_spent} / $${summary.budget}`}
                        </div>

                        <div className="bottom flex justify-between items-center">
                            <div
                                className={`text-xs font-semibold border py-0.5 px-1 rounded-xl ${getStatus().stylingClass}`}>
                                <span>{`${getStatus().label} - (${((summary.total_spent / summary.budget) * 100).toFixed(2)}%)`}</span>
                            </div>
                        </div>
                    </div>

                ) : (
                    <div className="font-semibold">
                        ${summary.total_spent}
                    </div>
                )}
            </div>


        </div>
    );
}
