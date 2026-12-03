"use client";

import { PrintArea } from "@/components/utilites/PrintArea";
import { useProjectHub } from "@/hooks/useProjectHub";
import { longDay, money, r2, todayYmd } from "../shared";
import { type StatementRow, leftText } from "./statementRows";

const pth = "border-b-2 border-black py-2 pr-3 text-left font-semibold";
const ptd = "border-b border-stone-300 py-1.5 pr-3 align-top";
/** The paper copy: project and person at the top, every line oldest first, and the totals at the bottom */
export function StatementPrint({ projectId, name, rows, onDone }: { projectId: string; name: string; rows: StatementRow[]; onDone: () => void }) {
    const hub = useProjectHub(projectId);
    const project = hub.data?.project;
    const billed = r2(rows.reduce((s, r) => s + r.bill, 0));
    const paid = r2(rows.reduce((s, r) => s + r.paid, 0));
    const left = r2(billed - paid);
    const today = todayYmd();
    return (
        <PrintArea id="labour-statement-print" title={`${name} statement ${longDay(today)}`} onDone={onDone}>
            {/* "Page 1 of 3" at the foot of every page; the table's heading row repeats on each page by itself */}
            <style>{`@page { @bottom-right { content: "Page " counter(page) " of " counter(pages); font-size: 9pt; color: #555; } }`}</style>
            <div className="flex items-end justify-between border-b-2 border-black pb-3">
                <div>
                    <p className="text-xl font-bold">Labour statement: {name}</p>
                    <p className="mt-0.5 text-sm">
                        {project?.number && <span className="font-mono">{project.number} · </span>}
                        {project?.title ?? ""}
                        {project?.firmName ? ` · ${project.firmName}` : ""}
                    </p>
                </div>
                <p className="text-sm">Printed {longDay(today)}</p>
            </div>

            <table className="mt-5 w-full border-collapse text-sm">
                <thead>
                    <tr>
                        <th className={pth}>Date</th>
                        <th className={pth}>What</th>
                        <th className={`${pth} text-right`}>Bill</th>
                        <th className={`${pth} text-right`}>Paid</th>
                        <th className={`${pth} pr-0 text-right`}>Left</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((r) => (
                        <tr key={r.key}>
                            <td className={`${ptd} whitespace-nowrap`}>{longDay(r.date)}</td>
                            <td className={ptd}>{r.what}</td>
                            <td className={`${ptd} whitespace-nowrap text-right tabular-nums`}>{r.bill ? money(r.bill) : ""}</td>
                            <td className={`${ptd} whitespace-nowrap text-right tabular-nums`}>{r.paid ? money(r.paid) : ""}</td>
                            <td className={`${ptd} whitespace-nowrap pr-0 text-right font-semibold tabular-nums`}>{leftText(r.left)}</td>
                        </tr>
                    ))}
                </tbody>
                <tfoot>
                    <tr className="font-bold">
                        <td className="border-t-2 border-black py-2 pr-3" colSpan={2}>Total</td>
                        <td className="border-t-2 border-black py-2 pr-3 text-right tabular-nums">{money(billed)}</td>
                        <td className="border-t-2 border-black py-2 pr-3 text-right tabular-nums">{money(paid)}</td>
                        <td className="border-t-2 border-black py-2 text-right tabular-nums">{left < 0 ? `Ahead ${money(-left)}` : `${money(left)} to pay`}</td>
                    </tr>
                </tfoot>
            </table>

            <div className="mt-16 flex justify-between text-sm">
                <p className="w-48 border-t border-black pt-1 text-center">Received by</p>
                <p className="w-48 border-t border-black pt-1 text-center">Paid by</p>
            </div>
        </PrintArea>
    );
}