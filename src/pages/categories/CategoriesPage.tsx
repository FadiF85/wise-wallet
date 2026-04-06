import { useEffect, useMemo, useState } from "react";
import { categoriesApi, Category } from "../../api/resources/categories.api";
import { normalizeList } from "../../utils/helper-functions";
import type { NormalizedApiError } from "../../api/http";
import {Popup} from "../../components/Popup";
import CategoryForm from "./CategoryForm";
import {PencilIcon, TrashIcon} from "@heroicons/react/16/solid";
import {DeleteConfirmation} from "../../components/DeleteConfirmation";
import {CategoryCard} from "../../components/CtegoryCard";

export default function CategoriesPage() {
    /*
    To be updated later..
    It should be stored in the context state upon login
     */
    const accountId = 1;

    // Store raw API items, loading state, and error
    const [items, setItems] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>("");

    // Popup related variables
    const [isCategoryPopupOpen, setIsCategoryPopupOpen] = useState(false);
    const [isDeletePopupOpen, setIsDeletePopupOpen] = useState(false);

    // Actions related
    const [selectedCategory, setSelectedCategory] = useState<Category | undefined>();

    const normalized = useMemo((): Category[] => normalizeList(items), [items]);

    // Fetch categories for the current account
    // @ts-ignore
    async function load() {
        if (!accountId) return;

        setLoading(true);
        setError("");
        setSelectedCategory(undefined);

        try {
            const data = await categoriesApi.listByAccount(accountId);
            setItems(data.data.categories);
        } catch (e) {
            const err = e as NormalizedApiError;
            setError(err?.normalizedMessage || "Failed to load categories");
        } finally {
            setLoading(false);
        }
    }

    // Load transactions when accountId changes
    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [accountId]);

    function openCategoryPopup() {
        setIsCategoryPopupOpen(true);
    }

    function closeCategoryPopup() {
        setIsCategoryPopupOpen(false);
        load();
    }

    function editCategory(category: Category) {
        setIsCategoryPopupOpen(true);
        setSelectedCategory(category);
    }

    function deleteCategory(category: Category) {
        setIsDeletePopupOpen(true);
        setSelectedCategory(category);
    }

    function closeDeletePopup() {
        setIsDeletePopupOpen(false);
        load();
    }

    // @ts-ignore
    return (
        <div>
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">Categories</h1>
                    <p className="text-slate-600 text-sm">
                        Account ID: <span className="font-medium">{accountId}</span>
                    </p>
                </div>

                <button onClick={openCategoryPopup} className="text-sm px-3 py-1.5 rounded-md bg-slate-900 text-white">
                    Add Category
                </button>

            </div>

            <div className="bg-white border rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b flex items-center justify-between">
                <h2 className="font-semibold">All Categories</h2>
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
                    <div className="p-4 text-sm text-slate-600">No categories yet.</div>
                ) : (
                    <>
                        <div className="mobile-lists">
                            {normalized.map((c, index) => (
                                <CategoryCard key={index} category={c} onEdit={() => editCategory(c)} onDelete={() => deleteCategory(c)} />
                            ))}
                        </div>

                        <div className="overflow-x-auto desktop-lists">
                            <table className="min-w-full text-sm">
                                <thead className="bg-slate-50 text-slate-700">
                                <tr className="text-left">
                                    <th className="px-4 py-3 w-0/12">#</th>
                                    <th className="px-4 py-3 w-4/12">Title</th>
                                    <th className="px-4 py-3 w-2/12">Budget</th>
                                    <th className="px-4 py-3 w-2/12">Type</th>
                                    <th className="px-4 py-3 w-2/12">Frequency</th>
                                    <th className="px-4 py-3 w-2/12">Actions</th>
                                </tr>
                                </thead>
                                <tbody className="divide-y">
                                {normalized.map((c, i) => (
                                    <tr key={c.id} className="text-slate-800">
                                        <td className="px-4 py-3">{i + 1}</td>
                                        <td className="px-4 py-3">{c.title}</td>
                                        <td className="px-4 py-3">{(c.budget && c.budget !== 0) ? `$${c.budget}` : "-"}</td>
                                        <td className="px-4 py-3">{c.type ?? "-"}</td>
                                        <td className="px-4 py-3">{c.frequency ?? "-"}</td>
                                        {/* Delete action placeholder */}
                                        <td className="text-center px-4 pt-3 flex gap-3 items-center">
                                            <PencilIcon className="size-4 text-orange-300 cursor-pointer"
                                                        onClick={() => editCategory(c)}/>
                                            <TrashIcon className="size-4 text-red-500 cursor-pointer"
                                                       onClick={() => deleteCategory(c)}/>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}
            </div>

            <Popup open={isCategoryPopupOpen} onClose={closeCategoryPopup} title="Add Category">
                <CategoryForm accountId={accountId} onCreated={closeCategoryPopup} onUpdated={closeCategoryPopup}
                              category={selectedCategory}/>
            </Popup>

            <Popup open={isDeletePopupOpen} onClose={closeDeletePopup} title="Delete Category">
                <DeleteConfirmation objId={selectedCategory?.id} objType="category" onConfirm={closeDeletePopup}
                                    onCancel={closeDeletePopup}/>
            </Popup>
        </div>
    );
}
