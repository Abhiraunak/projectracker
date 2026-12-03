"use client";

import { FiArchive, FiChevronDown, FiChevronUp, FiClipboard, FiCreditCard } from "react-icons/fi";
import type { TeamRow } from "@/lib/labour/simple";
import { money, mono, shortDay } from "../shared";
import { BillsPanel } from "./BillsPanel";
import { DaysPanel } from "./DaysPanel";

/** What a row shows under To pay: what is left, "Paid ahead", or a dash when there is nothing yet */
function toPayText(p: TeamRow) {
    if (p.owed === 0 && p.paid === 0) return { text: "–", tone: "text-[#8C8C8C]" };
    if (p.toPay < 0) return { text: `Paid ahead ${money(-p.toPay)}`, tone: "text-[#0F6E56]" };
    return { text: money(p.toPay), tone: "text-[#854F0B]" };
}
export function PersonRows({
    projectId,
    p,
    here,
    onToggle,
    onMark,
    onOpenDay,
    onArchive,
    archiving,
}: {
    projectId: string;
    p: TeamRow;
    here: "days" | "pays" | null;
    onToggle: (w: "days" | "pays") => void;
    onMark: () => void;
    onOpenDay: (d: { date: string; taskId: string | null }) => void;
    onArchive: () => void;
    archiving: boolean;
}) {
    const due = toPayText(p);
    const btn = (w: "days" | "pays", text: string, Icon: typeof FiClipboard) => (
        <button
            type="button"
            onClick={() => onToggle(w)}
            aria-expanded={here === w}
            className={`${mono.secondary} min-h-10 flex-1 justify-center px-3 text-sm md:min-h-9 md:flex-none ${here === w ? "border-[#111111] bg-[#F7F7F5]" : ""}`}
        >
            <Icon aria-hidden /> {text} {here === w ? <FiChevronUp aria-hidden /> : <FiChevronDown aria-hidden />}
        </button>
    );
    return (
        <>
            <tr className={`grid grid-cols-4 items-start gap-x-3 gap-y-2 border-t border-[#EFEFED] px-4 py-3 md:table-row md:p-0 ${here ? "bg-[#FAFAF9]" : ""}`}>
                <td className="order-1 col-span-3 p-0 md:order-0 md:px-5 md:py-3">
                    <span className="font-semibold text-[#111111]">{p.name}</span>
                    {p.kind && (
                        <span className={`ml-2 rounded-full px-2 py-0.5 text-[11px] ${p.kind === "team" ? "bg-[#E6F1FB] text-[#185FA5]" : "bg-[#EEEDFE] text-[#534AB7]"}`}>
                            {p.kind === "team" ? "Team" : "One person"}
                        </span>
                    )}
                    {p.last && (
                        <span className="block text-xs text-[#8C8C8C]">
                            Last {shortDay(p.last)}
                            {p.days ? ` · ${p.days} ${p.days === 1 ? "day" : "days"}` : ""}
                            {p.bills ? ` · ${p.bills} ${p.bills === 1 ? "bill" : "bills"}` : ""}
                        </span>
                    )}
                </td>
                <td className="order-3 col-span-2 p-0 tabular-nums md:order-0 md:px-2 md:py-3 md:text-right">
                    <span className="block text-[11px] font-normal text-[#8C8C8C] md:hidden">Attendance amount</span>
                    {p.kind === null ? "–" : money(p.earned)}
                </td>
                <td className="order-3 col-span-2 p-0 tabular-nums text-[#185FA5] md:order-0 md:px-2 md:py-3 md:text-right">
                    <span className="block text-[11px] font-normal text-[#8C8C8C] md:hidden">Billed</span>
                    {p.bills ? money(p.billed) : "–"}
                </td>
                <td className="order-3 col-span-2 p-0 tabular-nums text-[#0F6E56] md:order-0 md:px-2 md:py-3 md:text-right">
                    <span className="block text-[11px] font-normal text-[#8C8C8C] md:hidden">Paid</span>
                    {money(p.paid)}
                </td>
                <td className={`order-3 col-span-2 p-0 font-semibold tabular-nums md:order-0 md:px-2 md:py-3 md:text-right ${due.tone}`}>
                    <span className="block text-[11px] font-normal text-[#8C8C8C] md:hidden">To pay</span>
                    {due.text}
                </td>
                <td className="order-4 col-span-4 p-0 md:order-0 md:px-2 md:py-3 md:text-right">
                    <span className="flex gap-1.5 md:inline-flex">
                        {btn("pays", "Bills", FiCreditCard)}
                        {btn("days", "Attendance", FiClipboard)}
                    </span>
                </td>
                <td className="order-2 p-0 text-right md:order-0 md:pr-4">
                    <button type="button" onClick={onArchive} disabled={archiving} className={mono.icon} aria-label={`Archive ${p.name}`} title="Archive (with all their days, bills and payments)">
                        <FiArchive aria-hidden />
                    </button>
                </td>
            </tr>
            {here && (
                <tr className="block md:table-row">
                    <td colSpan={7} className="block bg-[#FAFAF9] px-3 pb-4 pt-1 md:table-cell md:px-5">
                        {here === "days" ? <DaysPanel projectId={projectId} name={p.name} onMark={onMark} onOpenDay={onOpenDay} /> : <BillsPanel projectId={projectId} p={p} />}
                    </td>
                </tr>
            )}
        </>
    );
}