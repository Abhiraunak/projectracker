"use client";

import { useState } from "react";
import { FiClipboard, FiPlus } from "react-icons/fi";
import { useArchivePerson, useTeam } from "@/hooks/useLabourSimple";
import { describeError } from "@/lib/api";
import { money, mono } from "./shared";
import { BillForm } from "./team/BillForm";
import { PersonRows } from "./team/PersonRows";

/**
 * Team heads and individuals, one row each, like materials and their deliveries:
 *   Attendance amount · Billed · Paid · To pay (bills minus payments; with no bills, the attendance amount minus payments)
 * Bills ▾ opens their bills (each a period's amount, From – To) and their payments (the day paid), side by side;
 * payments count against all bills together, and a statement shows what was left after each.
 * Attendance ▾ opens their marked days (tap one to open its sheet).
 * The box archives the person with all their days, bills and payments.
 */
export function TeamList({
    projectId,
    onMark,
    onMarkNew,
    onOpenDay,
}: {
    projectId: string;
    onMark: (name: string, solo: boolean) => void;
    onMarkNew: () => void;
    onOpenDay: (d: { date: string; contractor: string; taskId: string | null; solo: boolean }) => void;
}) {
    const list = useTeam(projectId);
    const archive = useArchivePerson(projectId);
    const [open, setOpen] = useState<{ name: string; what: "days" | "pays" } | null>(null);
    const [adding, setAdding] = useState(false);

    const toggle = (name: string, what: "days" | "pays") =>
        setOpen((o) => (o && o.name.toLowerCase() === name.toLowerCase() && o.what === what ? null : { name, what }));

    return (
        <section className={`${mono.card} overflow-hidden`}>
            <div className="flex flex-wrap items-center gap-2 px-4 py-4 sm:px-5">
                <h3 className="mr-auto text-[15px] font-semibold text-[#111111]">Team heads and individuals</h3>
                <button type="button" onClick={onMarkNew} className={`${mono.primary} min-h-10 text-sm`}>
                    <FiClipboard aria-hidden /> Mark attendance
                </button>
                <button type="button" onClick={() => setAdding((a) => !a)} className={`${mono.secondary} min-h-10 text-sm`}>
                    <FiPlus aria-hidden /> Add person
                </button>
            </div>
            {adding && (
                <div className="mx-3 mb-4 sm:mx-5">
                    <BillForm projectId={projectId} withName onDone={() => setAdding(false)} />
                </div>
            )}

            {list.isError ? (
                <p role="alert" className="px-5 pb-4 text-sm text-[#B3261E]">{describeError(list.error)}</p>
            ) : !list.data ? (
                <p className="px-5 pb-4 text-sm text-[#8C8C8C]">Loading…</p>
            ) : list.data.items.length === 0 ? (
                <p className="border-t border-[#EFEFED] px-5 py-6 text-center text-sm text-[#666666]">
                    Nobody yet. Press Mark attendance, or Add person to add a bill for someone.
                </p>
            ) : (
                <div className="md:overflow-x-auto">
                    {/* phones: each person is a small card (labels above the amounts); wider screens: the table */}
                    <table className="block w-full text-sm md:table md:min-w-216">
                        <thead className="hidden md:table-header-group">
                            <tr className="border-y border-[#EFEFED] bg-[#F7F7F5] text-xs text-[#666666]">
                                <th scope="col" className="px-5 py-2 text-left font-medium">Name</th>
                                <th scope="col" className="w-32 px-2 py-2 text-right font-medium">Attendance amount</th>
                                <th scope="col" className="w-28 px-2 py-2 text-right font-medium">Billed</th>
                                <th scope="col" className="w-28 px-2 py-2 text-right font-medium">Paid</th>
                                <th scope="col" className="w-32 px-2 py-2 text-right font-medium">To pay</th>
                                <th scope="col" className="w-72 px-2 py-2"><span className="sr-only">Open</span></th>
                                <th scope="col" className="w-14 pr-4"><span className="sr-only">Archive</span></th>
                            </tr>
                        </thead>
                        <tbody className="block md:table-row-group">
                            {list.data.items.map((p) => {
                                const here = open && open.name.toLowerCase() === p.name.toLowerCase() ? open.what : null;
                                return (
                                    <PersonRows
                                        key={p.name.toLowerCase()}
                                        projectId={projectId}
                                        p={p}
                                        here={here}
                                        onToggle={(w) => toggle(p.name, w)}
                                        onMark={() => onMark(p.name, p.kind === "one")}
                                        onOpenDay={(d) => onOpenDay({ ...d, contractor: p.name, solo: p.kind === "one" })}
                                        onArchive={() => archive.mutate({ name: p.name, archive: true })}
                                        archiving={archive.isPending && archive.variables?.name === p.name}
                                    />
                                );
                            })}
                        </tbody>
                        <tfoot className="block md:table-footer-group">
                            <tr className="grid grid-cols-2 gap-x-3 gap-y-2 border-t border-[#EFEFED] bg-[#F7F7F5] px-4 py-3 md:table-row md:p-0">
                                <td className="col-span-2 p-0 font-semibold md:px-5 md:py-2.5">Total</td>
                                <td className="p-0 font-semibold tabular-nums md:px-2 md:py-2.5 md:text-right">
                                    <span className="block text-[11px] font-normal text-[#8C8C8C] md:hidden">Attendance amount</span>
                                    {money(list.data.totals.earned)}
                                </td>
                                <td className="p-0 font-semibold tabular-nums text-[#185FA5] md:px-2 md:py-2.5 md:text-right">
                                    <span className="block text-[11px] font-normal text-[#8C8C8C] md:hidden">Billed</span>
                                    {money(list.data.totals.billed)}
                                </td>
                                <td className="p-0 font-semibold tabular-nums text-[#0F6E56] md:px-2 md:py-2.5 md:text-right">
                                    <span className="block text-[11px] font-normal text-[#8C8C8C] md:hidden">Paid</span>
                                    {money(list.data.totals.paid)}
                                </td>
                                <td className="p-0 font-semibold tabular-nums text-[#854F0B] md:px-2 md:py-2.5 md:text-right">
                                    <span className="block text-[11px] font-normal text-[#8C8C8C] md:hidden">To pay</span>
                                    {money(list.data.totals.toPay)}
                                    {list.data.totals.ahead > 0 && <span className="block text-xs font-medium text-[#0F6E56]">Paid ahead {money(list.data.totals.ahead)}</span>}
                                </td>
                                <td colSpan={2} className="hidden md:table-cell" />
                            </tr>
                        </tfoot>
                    </table>
                </div>
            )}
            {archive.isError && <p role="alert" className="px-5 pb-4 text-sm text-[#B3261E]">{describeError(archive.error)}</p>}
        </section>
    );
}