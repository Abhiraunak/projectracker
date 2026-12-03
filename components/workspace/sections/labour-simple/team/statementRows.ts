import type { Bill, BillPay } from "@/lib/labour/simple";
import { longDay, money, r2, shortDay } from "../shared";

export const periodText = (from: string, to: string) => `${shortDay(from)} – ${from.slice(0, 4) === to.slice(0, 4) ? shortDay(to) : longDay(to)}`;

export type StatementRow = { key: string; date: string; what: string; bill: number; paid: number; left: number };

/** Bills (on their To date) and payments by date, oldest first, with what was left after each */
export function statementRows(bills: Bill[], pays: BillPay[]): StatementRow[] {
    const events = [
        ...bills.map((b) => ({ key: `b${b.id}`, date: b.to, what: `Bill ${periodText(b.from, b.to)}`, bill: b.amount, paid: 0 })),
        ...pays.map((x) => ({ key: `p${x.id}`, date: x.date, what: x.remark ? `Payment · ${x.remark}` : "Payment", bill: 0, paid: x.amount })),
    ].sort((a, b) => (a.date !== b.date ? (a.date < b.date ? -1 : 1) : a.bill ? -1 : 1)); // same day: the bill first
    // What was left after each line: the line before it, plus this bill, minus this payment
    return events.reduce<StatementRow[]>((acc, e) => [...acc, { ...e, left: r2((acc.length ? acc[acc.length - 1].left : 0) + e.bill - e.paid) }], []);
}

export const leftText = (left: number) => (left < 0 ? `Ahead ${money(-left)}` : money(left));