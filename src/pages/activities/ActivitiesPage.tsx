import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { activitiesApi, Activity, ApiList } from "../../api/resources/activities.api";
import { normalizeList } from "../../utils/helper-functions";
import type { NormalizedApiError } from "../../api/http";
import ActivityForm from "./ActivityForm";
import { Popup } from "../../components/Popup";
import {PencilIcon, TrashIcon} from "@heroicons/react/16/solid";
import {DeleteConfirmation} from "../../components/DeleteConfirmation";

export default function ActivitiesPage() {
    /*
    To be updated later..
    It should be stored in the context state upon login
     */
    const accountId = 1;

    // Store raw API items, loading state, and error
    const [items, setItems] = useState<ApiList<Activity>>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string>("");
    // Popup related variables
    const [isActivityPopupOpen, setIsActivityPopupOpen] = useState(false);
    const [isDeletePopupOpen, setIsDeletePopupOpen] = useState(false);
    // Actions related
    const [selectedActivity, setSelectedActivity] = useState<Activity>();

    // Always work with a plain Activity[] in the UI
    const normalized = useMemo(() => normalizeList(items), [items]);

    // Fetch activities for the current account
    // @ts-ignore
    async function load() {
        if (!accountId) return;

        setLoading(true);
        setError("");

        try {
            const data = await activitiesApi.listByAccount(accountId);
            setItems(data.data.activities);
        } catch (e) {
            const err = e as NormalizedApiError;
            setError(err?.normalizedMessage || "Failed to load activities");
        } finally {
            setLoading(false);
        }
    }

    // Load activities when accountId changes
    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [accountId]);

    function openActivityPopup() {
        setIsActivityPopupOpen(true);
    }

    function closeActivityPopup() {
        setIsActivityPopupOpen(false);
        load();
    }

    function openDeletePopup() {
        setIsDeletePopupOpen(true);
    }

    function closeDeletePopup() {
        setIsDeletePopupOpen(false);
        load();
    }

    function editActivity(activity: Activity) {
        setIsActivityPopupOpen(true);
        setSelectedActivity(activity);
    }

    function deleteActivity(activity: Activity) {
        setIsDeletePopupOpen(true);
        setSelectedActivity(activity);
    }

    // @ts-ignore
    // @ts-ignore
    return (
        <div>
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">Activities</h1>
                    <p className="text-slate-600 text-sm">
                        Account ID: <span className="font-medium">{accountId}</span>
                    </p>
                </div>

                <button onClick={openActivityPopup} className="text-sm px-3 py-1.5 rounded-md bg-slate-900 text-white">
                    Add Activity
                </button>
            </div>

            <Popup open={isActivityPopupOpen} onClose={closeActivityPopup} title="Add Activity">
                <ActivityForm accountId={accountId} onCreated={closeActivityPopup} onUpdated={closeActivityPopup} activity={selectedActivity} />
            </Popup>

            <Popup open={isDeletePopupOpen} onClose={closeDeletePopup} title="Delete Activity">
                <DeleteConfirmation objId={selectedActivity?.id} objType="activity" onConfirm={closeDeletePopup} onCancel={closeDeletePopup} />
            </Popup>

            <div className="bg-white border rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b flex items-center justify-between">
                    <h2 className="font-semibold">All Activities</h2>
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
                    <div className="p-4 text-sm text-slate-600">No activities yet.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="bg-slate-50 text-slate-700">
                            <tr className="text-left">
                                <th className="px-4 py-3">#</th>
                                <th className="px-4 py-3">Amount</th>
                                <th className="px-4 py-3">Category</th>
                                <th className="px-4 py-3">Merchant</th>
                                <th className="px-4 py-3">Note</th>
                                <th className="px-4 py-3">Created</th>
                                <th className="px-4 py-3">Actions</th>
                            </tr>
                            </thead>
                            <tbody className="divide-y">
                            {normalized.map((a, i) => (
                                <tr key={a.id} className="text-slate-800">
                                    <td className="px-4 py-3">{i + 1}</td>
                                    <td className="px-4 py-3">{a.amount}</td>
                                    <td className="px-4 py-3">{a.category ?? "-"}</td>
                                    <td className="px-4 py-3">{a.merchant ?? "-"}</td>
                                    <td className="px-4 py-3">{a.note ?? ""}</td>
                                    <td className="px-4 py-3">
                                        {a.created_at
                                            ? new Date(a.created_at).toLocaleString("en-CA", {
                                                timeZone: "America/Toronto",
                                                year: "numeric",
                                                month: "short",
                                                day: "2-digit",
                                            })
                                            : "-"}
                                    </td>
                                    {/* Delete action placeholder */}
                                    <td className="text-center px-4 pt-3 flex gap-3 items-center">
                                        <PencilIcon className="size-4 text-orange-300 cursor-pointer" onClick={() => editActivity(a)} />
                                        <TrashIcon className="size-4 text-red-500 cursor-pointer" onClick={() => deleteActivity(a)} />
                                    </td>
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
