import {MyAccordion} from "./Accordion";
import {Transaction} from "../api/resources/transactions.api";
import {
    WalletIcon,
    BanknotesIcon,
    ArrowPathRoundedSquareIcon,
    PencilIcon, TrashIcon
} from "@heroicons/react/16/solid";


type Props = {
    key: number;
    transaction: Transaction;
    onEdit: (t: Transaction) => void;
    onDelete: (t: Transaction) => void;
};

export function TransactionCard({ key, transaction, onEdit, onDelete }: Props) {

    const amount = Number(transaction.amount || 0).toFixed(2);

    return (
        <MyAccordion
            title={
                <div className="flex items-center justify-between py-3 pl-2 w-full">
                    <div className="flex items-center justify-between w-10/12">

                        <div className="flex justify-between items-center w-6/12">
                            <div className="flex items-end gap-2">
                                {transaction.type === "Income" ? (
                                    <WalletIcon className="w-6 text-green-600"/>
                                ) : transaction.type === "Bill" || transaction.type === "Subscription" ? (
                                    <ArrowPathRoundedSquareIcon className="w-6 text-orange-400"/>
                                ) : (
                                    <BanknotesIcon className="w-6 text-red-600"/>
                                )}

                                <div className="font-bold">${amount}</div>
                            </div>
                        </div>

                        <div className="text-center w-6/12">
                            <div className="text-sm font-semibold">{ transaction.category }</div>
                            <div className="text-xs font-light italic">{ transaction.transaction_date }</div>
                        </div>
                    </div>


                    <div className="right-col flex items-center gap-1">
                        <PencilIcon
                            className="size-4 text-orange-300"
                            onClick={(e) => {
                                e.stopPropagation();
                                onEdit(transaction);
                            }}
                        />
                        <TrashIcon
                            className="size-4 text-red-500"
                            onClick={(e) => {
                                e.stopPropagation();
                                onDelete(transaction);
                            }}
                        />
                    </div>
                </div>
            }

            body={
                <div className="flex items-center justify-between flex-wrap">
                    <div className="p-3 w-6/12">
                        <span className="text-xs font-semibold mr-1">Merchant: </span>
                        <span className="text-xs">{transaction.merchant ? transaction.merchant : "-"}</span>
                    </div>
                    <div className="p-3 w-6/12">
                        <span className="text-xs font-semibold mr-1">Payment Method: </span>
                        <span className="text-xs">{transaction.payment_method ? transaction.payment_method : "-"}</span>
                    </div>
                    <div className="p-3 w-full">
                        <span className="text-xs font-semibold mr-1">Notes: </span>
                        <span className="text-xs">{transaction.note ? transaction.note : "-"}</span>
                    </div>
                </div>
            }
        />
    );
}
