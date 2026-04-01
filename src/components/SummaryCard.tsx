import {Summary} from "../api/resources/summaries.api";

type Props = {
    index: number;
    summary: Summary;
};

export function SummaryCard({ summary, index }: Props) {

    function getIndexClass(type: string) {
        if (type === "Income") {
            return "green-bg";
        } else if (type === "Bill" || type === "Subscription") {
            return "orange-bg";
        } else {
            return "red-bg";
        }
    }

    return (
        <div className="summary-card flex border border-gray-200 justify-between">

            <div className={`w-0/12 px-2 text-center flex flex-col justify-center text-xs text-white ${getIndexClass(summary.type)}`}>{index+1}</div>

            <div className="w-6/12 py-2 pl-1">
                <div className="font-bold">{summary.title}</div>
                <div className="text-xs font-semibold">{`${summary.transactions_count} ${summary.transactions_count > 1 ? 'Transactions' : 'Transaction'} `}</div>
            </div>

            <div className="w-5/12 text-center py-2">
                <div className="font-semibold">{`$${summary.total_spent} / $${summary.budget}`}</div>
                { summary.budget ? (
                    <div
                        className={`text-xs font-bold ${summary.total_spent > summary.budget ? 'text-red-600' : 'text-green-600'}`}>
                        {((summary.total_spent / summary.budget) * 100).toFixed(2)}%
                    </div>
                ) : null }
            </div>

        </div>
    );
}
