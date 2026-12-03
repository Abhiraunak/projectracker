"use client";

import { useState } from "react";
import { FiArchive, FiEdit2, FiPaperclip } from "react-icons/fi";
import { useArchiveBill, useArchivePayment, usePerson } from "@/hooks/useLabourSimple";
import { describeError } from "@/lib/api";
import type { Bill, BillPay, TeamRow } from "@/lib/labour/simple";
import { Tile } from "../Tile";
import { longDay, money, mono, r2, weekday } from "../shared";
import { BillForm } from "./BillForm";
import { PayForm } from "./PayForm";
import { Statement } from "./Statement";
import { periodText } from "./statementRows";

/**
 * A person's bills and payments, two lists side by side:
 *   Bills = the amount for each period (From – To). Payments = the day paid and the amount.
 * Payments count against all bills together: Left to pay = total billed − total paid.
 * Below, the Statement puts both in date order with what was left after each.
 */
export function BillsPanel({ projectId, p }: { projectId: string; p: TeamRow }) {
    const name = p.name;
    const d = usePerson(projectId, name);
    const archiveBill = useArchiveBill(projectId);
    const archivePay = useArchivePayment(projectId);
    const [editing, setEditing] = useState<Bill | null>(null);
    const [changing, setChanging] = useState<BillPay | null>(null);

    const days = d.data?.days ?? [];
    const bills = [...(d.data?.bills ?? [])].sort((a, b) => (a.to < b.to ? 1 : a.to > b.to ? -1 : 0));
    const pays = [...(d.data?.payments ?? [])].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    const billed = r2(bills.reduce((s, b) => s + b.amount, 0));
    const paid = r2(pays.reduce((s, x) => s + x.amount, 0));

    return (
        <div className="space-y-3">
            {/* The person's figures, the same as their row: Left to pay = total billed − total paid (no bills: attendance amount − paid) */}
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <Tile tone="gray" label="Attendance amount" value={money(p.earned)} />
                <Tile tone="blue" label="Total billed" value={money(p.billed)} note={`${p.bills} ${p.bills === 1 ? "bill" : "bills"}`} />
                <Tile tone="green" label="Total paid" value={money(p.paid)} note={`${pays.length} ${pays.length === 1 ? "payment" : "payments"}`} />
                {p.toPay < 0 ? (
                    <Tile tone="lime" label="Paid ahead" value={money(-p.toPay)} />
                ) : (
                    <Tile tone="amber" label="Left to pay" value={money(p.toPay)} note={p.bills ? "Total billed − total paid" : "Attendance − paid"} />
                )}
            </div>

            {d.isError && <p role="alert" className="text-sm text-[#B3261E]">{describeError(d.error)}</p>}
            {(archiveBill.isError || archivePay.isError) && <p role="alert" className="text-sm text-[#B3261E]">{describeError(archiveBill.error ?? archivePay.error)}</p>}

            <div className="grid gap-3 lg:grid-cols-2">
                {/* Bills: the amount for each period */}
                <div className="overflow-hidden rounded-xl border border-[#E8E8E6] bg-white">
                    <p className="flex items-center justify-between bg-[#F7F7F5] px-4 py-2 text-sm font-semibold text-[#111111]">
                        Bills <span className="hidden text-xs font-normal text-[#666666] sm:inline">amount for each period</span>
                        <span className="tabular-nums text-[#185FA5]">{money(billed)}</span>
                    </p>
                    <BillForm key={editing?.id ?? "new"} projectId={projectId} name={name} editing={editing} days={days} onDone={() => setEditing(null)} />
                    {!d.data ? (
                        <p className="px-4 py-3 text-sm text-[#8C8C8C]">Loading…</p>
                    ) : bills.length === 0 ? (
                        <p className="px-4 py-3 text-sm text-[#666666]">No bills yet. Add one above: From, To and the amount.</p>
                    ) : (
                        <table className="w-full text-sm">
                            <tbody className="divide-y divide-[#EFEFED] border-t border-[#EFEFED]">
                                {bills.map((b) => (
                                    <tr key={b.id} className={editing?.id === b.id ? "bg-[#E6F1FB]" : ""}>
                                        <td className="px-4 py-2">
                                            {periodText(b.from, b.to)}
                                            {b.note && <span className="block text-xs text-[#8C8C8C]">{b.note}</span>}
                                            {b.fileUrl && (
                                                <a href={b.fileUrl} target="_blank" rel="noreferrer" className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-[#185FA5] underline underline-offset-2">
                                                    <FiPaperclip aria-hidden /> View bill
                                                </a>
                                            )}
                                        </td>
                                        <td className="px-2 py-2 text-right font-semibold tabular-nums">{money(b.amount)}</td>
                                        <td className="w-20 whitespace-nowrap pr-2 text-right">
                                            <button type="button" onClick={() => setEditing(b)} className={mono.icon} aria-label="Change this bill" title="Change">
                                                <FiEdit2 aria-hidden />
                                            </button>
                                            <button type="button" onClick={() => archiveBill.mutate({ id: b.id, archive: true })} className={mono.icon} aria-label="Archive this bill" title="Archive">
                                                <FiArchive aria-hidden />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Payments: the day paid and the amount, against the total */}
                <div className="overflow-hidden rounded-xl border border-[#E8E8E6] bg-white">
                    <p className="flex items-center justify-between bg-[#F7F7F5] px-4 py-2 text-sm font-semibold text-[#111111]">
                        Payments <span className="hidden text-xs font-normal text-[#666666] sm:inline">day you paid</span>
                        <span className="tabular-nums text-[#0F6E56]">{money(paid)}</span>
                    </p>
                    <PayForm key={changing?.id ?? "new"} projectId={projectId} name={name} left={p.toPay} editing={changing} onDone={() => setChanging(null)} />
                    {!d.data ? (
                        <p className="px-4 py-3 text-sm text-[#8C8C8C]">Loading…</p>
                    ) : pays.length === 0 ? (
                        <p className="px-4 py-3 text-sm text-[#666666]">Nothing paid yet.</p>
                    ) : (
                        <table className="w-full text-sm">
                            <tbody className="divide-y divide-[#EFEFED] border-t border-[#EFEFED]">
                                {pays.map((x) => (
                                    <tr key={x.id} className={changing?.id === x.id ? "bg-[#E6F1FB]" : ""}>
                                        <td className="px-4 py-2">
                                            {weekday(x.date)} {longDay(x.date)}
                                            {x.remark && <span className="block text-xs text-[#8C8C8C]">{x.remark}</span>}
                                        </td>
                                        <td className="px-2 py-2 text-right font-semibold tabular-nums">{money(x.amount)}</td>
                                        <td className="w-20 whitespace-nowrap pr-2 text-right">
                                            <button type="button" onClick={() => setChanging(x)} className={mono.icon} aria-label="Change this payment" title="Change">
                                                <FiEdit2 aria-hidden />
                                            </button>
                                            <button type="button" onClick={() => archivePay.mutate({ id: x.id, archive: true })} className={mono.icon} aria-label="Archive this payment" title="Archive">
                                                <FiArchive aria-hidden />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {d.data && bills.length + pays.length > 0 && <Statement projectId={projectId} name={name} bills={bills} pays={pays} />}
        </div>
    );
}