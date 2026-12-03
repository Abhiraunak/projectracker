"use client";

import { useState } from "react";
import { FiPrinter } from "react-icons/fi";
import type { Bill, BillPay } from "@/lib/labour/simple";
import { money, shortDay } from "../shared";
import { StatementPrint } from "./StatementPrint";
import { statementRows, leftText } from "./statementRows";

/** The statement on screen (newest first), with a Print button for the paper copy */
export function Statement({ projectId, name, bills, pays }: { projectId: string; name: string; bills: Bill[]; pays: BillPay[] }) {
    const [printing, setPrinting] = useState(false);
    const oldestFirst = statementRows(bills, pays);
    const rows = [...oldestFirst].reverse();
    return (
        <div className="overflow-hidden rounded-xl border border-[#E8E8E6] bg-white">
            <div className="flex items-center justify-between gap-2 bg-[#F7F7F5] px-4 py-2">
                <p className="text-sm font-semibold text-[#111111]">
                    Statement <span className="hidden text-xs font-normal text-[#666666] sm:inline">· bills and payments by date, with what was left after each</span>
                </p>
                <button
                    type="button"
                    onClick={() => setPrinting(true)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#E8E8E6] bg-white px-2.5 py-1 text-xs font-medium text-[#111111] hover:bg-[#F1F1EF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
                >
                    <FiPrinter aria-hidden /> Print
                </button>
            </div>
            <table className="w-full text-sm">
                <thead>
                    <tr className="text-xs text-[#666666]">
                        <th scope="col" className="px-3 py-2 text-left font-medium sm:px-4">Date</th>
                        <th scope="col" className="px-2 py-2 text-left font-medium">What</th>
                        <th scope="col" className="hidden px-2 py-2 text-right font-medium sm:table-cell">Bill</th>
                        <th scope="col" className="hidden px-2 py-2 text-right font-medium sm:table-cell">Paid</th>
                        <th scope="col" className="px-3 py-2 text-right font-medium sm:px-4">Left</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEFED]">
                    {rows.map((r) => (
                        <tr key={r.key}>
                            <td className="whitespace-nowrap px-3 py-2 sm:px-4">{shortDay(r.date)}</td>
                            <td className="px-2 py-2">
                                {r.what}
                                <span className={`block text-xs tabular-nums sm:hidden ${r.bill ? "text-[#185FA5]" : "text-[#0F6E56]"}`}>{r.bill ? `Bill ${money(r.bill)}` : `Paid ${money(r.paid)}`}</span>
                            </td>
                            <td className="hidden px-2 py-2 text-right tabular-nums sm:table-cell">{r.bill ? money(r.bill) : ""}</td>
                            <td className="hidden px-2 py-2 text-right tabular-nums text-[#0F6E56] sm:table-cell">{r.paid ? money(r.paid) : ""}</td>
                            <td className={`whitespace-nowrap px-3 py-2 sm:px-4 text-right font-semibold tabular-nums ${r.left < 0 ? "text-[#0F6E56]" : "text-[#854F0B]"}`}>
                                {leftText(r.left)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {printing && <StatementPrint projectId={projectId} name={name} rows={oldestFirst} onDone={() => setPrinting(false)} />}
        </div>
    );
}