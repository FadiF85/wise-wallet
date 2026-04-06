// @ts-ignore
import React from "react";
import {
    WalletIcon,
    BanknotesIcon,
    ArrowPathRoundedSquareIcon,
    CalculatorIcon,
    PencilIcon, TrashIcon
} from "@heroicons/react/16/solid";
import {Category} from "../api/resources/categories.api";


type Props = {
    key: number;
    category: Category;
    onEdit: (c: Category) => void;
    onDelete: (c: Category) => void;
};

export function CategoryCard({ category, key, onEdit, onDelete }: Props) {

    return (
        <div className="py-3 px-3 border rounded-xl my-1 mx-1 flex justify-between items-center">
            <div className="w-6/12">
                <div className="font-semibold">{category.title}</div>
                <div className="flex gap-2 items-start mt-1">
                    {category.type === "Income" ? (
                        <WalletIcon className="w-4 text-green-600"/>
                    ) : category.type === "Bill" || category.type === "Subscription" ? (
                        <ArrowPathRoundedSquareIcon className="w-4 text-orange-400"/>
                    ) : (
                        <BanknotesIcon className="w-4 text-red-600"/>
                    )}
                    <span className="text-xs font-semibold">{category.type}</span>
                </div>
            </div>

            {category.budget ? (
                <div>
                    <div className="text-xs font-semibold">Budget</div>
                    <div className="font-semibold">${category.budget}</div>
                </div>
            ) : null }

            <div className="flex gap-2">
                <PencilIcon
                    className="size-4 text-orange-300"
                    onClick={(e) => {
                        e.stopPropagation();
                        onEdit(category);
                    }}
                />
                <TrashIcon
                    className="size-4 text-red-500"
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete(category);
                    }}
                />
            </div>
        </div>
    );
}
