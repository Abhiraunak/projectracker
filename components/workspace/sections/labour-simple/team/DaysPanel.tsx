"use client";

import { FiPlus } from "react-icons/fi";
import { usePerson } from "@/hooks/useLabourSimple";
import { describeError } from "@/lib/api";
import { longDay, money, mono, weekday } from "../shared";

export function DaysPanel({ projectId, name, onMark, onOpenDay }: { projectId: string; name: string; onMark: () => void; onOpenDay: (d: { date: string; taskId: string | null }) => void }) {
    const d = usePerson(projectId, name);
    return (
        <div className="space-y-2">
            <button type="button" onClick={onMark} className={`${mono.primary} min-h-10 text-sm`}>
                <FiPlus aria-hidden /> Mark attendance
            </button>
            {d.isError ? (
                <p role="alert" className="text-sm text-[#B3261E]">{describeError(d.error)}</p>
            ) : !d.data ? (
                <p className="text-sm text-[#8C8C8C]">Loading…</p>
            ) : d.data.days.length === 0 ? (
                <p className="text-sm text-[#666666]">No attendance marked yet.</p>
            ) : (
                <div className="overflow-hidden rounded-xl border border-[#E8E8E6] bg-white">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-[#F7F7F5] text-xs text-[#666666]">
                                <th scope="col" className="px-4 py-2 text-left font-medium">Date</th>
                                <th scope="col" className="px-2 py-2 text-left font-medium">Work</th>
                                <th scope="col" className="hidden px-2 py-2 text-right font-medium sm:table-cell">Labour</th>
                                <th scope="col" className="hidden px-2 py-2 text-right font-medium sm:table-cell">Hours</th>
                                <th scope="col" className="px-2 py-2 text-right font-medium">Amount</th>
                                <th scope="col" className="hidden w-20 pr-4 sm:table-cell"><span className="sr-only">Open</span></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EFEFED]">
                            {d.data.days.map((x, i) => (
                                <tr key={`${x.date}|${x.taskId ?? ""}|${i}`} onClick={() => onOpenDay({ date: x.date, taskId: x.taskId })} className="cursor-pointer hover:bg-[#FAFAF9]">
                                    <td className="whitespace-nowrap px-3 py-2 sm:px-4">
                                        {weekday(x.date)} {longDay(x.date)}
                                    </td>
                                    <td className="px-2 py-2">
                                        {x.work}
                                        <span className="block text-xs text-[#8C8C8C] sm:hidden">
                                            {x.workers} labour{x.hours ? ` · ${x.hours} h` : ""}
                                            {x.otHours ? ` + ${x.otHours} OT` : ""}
                                        </span>
                                    </td>
                                    <td className="hidden px-2 py-2 text-right tabular-nums sm:table-cell">{x.workers}</td>
                                    <td className="hidden px-2 py-2 text-right tabular-nums sm:table-cell">
                                        {x.hours || "–"}
                                        {x.otHours ? ` + ${x.otHours} OT` : ""}
                                    </td>
                                    <td className="px-3 py-2 text-right font-semibold tabular-nums sm:px-2">{money(x.amount)}</td>
                                    <td className="hidden pr-4 text-right text-sm font-medium text-[#185FA5] sm:table-cell">Open ›</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}