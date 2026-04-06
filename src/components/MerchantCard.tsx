// @ts-ignore
import React from "react";
import {
    WalletIcon,
    BanknotesIcon,
    ArrowPathRoundedSquareIcon,
    PencilIcon, TrashIcon
} from "@heroicons/react/16/solid";
import {Merchant} from "../api/resources/merchants.api";


type Props = {
    key: number;
    merchant: Merchant;
    onEdit: (m: Merchant) => void;
    onDelete: (m: Merchant) => void;
};

export function MerchantCard({ merchant, key, onEdit, onDelete }: Props) {

    return (
        <div className="py-3 px-3 border rounded-xl my-1 mx-1 flex justify-between items-center">
            <div className="w-6/12">
                <div className="font-semibold">{merchant.name}</div>
            </div>

            <div className="flex gap-2">
                <PencilIcon
                    className="size-4 text-orange-300"
                    onClick={(e) => {
                        e.stopPropagation();
                        onEdit(merchant);
                    }}
                />
                <TrashIcon
                    className="size-4 text-red-500"
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete(merchant);
                    }}
                />
            </div>
        </div>
    );
}
