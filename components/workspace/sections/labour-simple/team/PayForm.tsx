"use client";

import { useState, type KeyboardEvent } from "react";
import { FiX } from "react-icons/fi";
import { useSaveTeamPayment } from "@/hooks/useLabourSimple";
import { describeError } from "@/lib/api";
import type { BillPay } from "@/lib/labour/simple";
import { DatePick } from "../DatePick";
import { field, label, mono, num, todayYmd } from "../shared";

/** A payment: the date paid and the amount (the box suggests what is left to pay) */
export function PayForm({ projectId, name, left, editing, onDone }: { projectId: string; name: string; left: number; editing: BillPay | null; onDone: () => void }) {
    const save = useSaveTeamPayment(projectId);
    const [date, setDate] = useState(editing?.date ?? todayYmd());
    const [amount, setAmount] = useState(editing ? String(editing.amount) : "");
    const [remark, setRemark] = useState(editing?.remark ?? "");
    const [problem, setProblem] = useState<string | null>(null);
    const submit = () => {
        if (num(amount) <= 0) {
            setProblem("Enter the amount paid.");
            return;
        }
        save.mutate(
            { id: editing?.id, body: { name, date, amount: num(amount), remark: remark.trim() } },
            {
                onSuccess: () => {
                    setAmount("");
                    setRemark("");
                    setProblem(null);
                    onDone();
                },
            },
        );
    };
    return (
        <div className="px-4 py-3">
            {editing && <p className="mb-2 text-xs font-semibold text-[#185FA5]">Change payment</p>}
            <div className="grid grid-cols-2 gap-2.5 sm:items-end">
                <div className={label}>
                    <span>Date paid</span>
                    <DatePick value={date} onChange={setDate} label="Date paid" size="sm" />
                </div>
                <label className={label}>
                    Amount
                    <input
                        value={amount}
                        onChange={(e) => {
                            setAmount(e.target.value);
                            setProblem(null);
                        }}
                        onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                            if (e.key === "Enter") submit();
                        }}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="any"
                        placeholder={left > 0 ? String(left) : "₹ 0"}
                        className={`${field} text-right tabular-nums`}
                    />
                </label>
                <label className={`${label} col-span-2`}>
                    Note (optional)
                    <input value={remark} onChange={(e) => setRemark(e.target.value)} maxLength={500} className={field} />
                </label>
                <span className="col-span-2 flex gap-1.5">
                    <button type="button" onClick={submit} disabled={save.isPending} className={`${mono.primary} min-h-10 text-sm`}>
                        {save.isPending ? "Saving…" : editing ? "Save" : "Add payment"}
                    </button>
                    {editing && (
                        <button type="button" onClick={onDone} className={mono.icon} aria-label="Cancel" title="Cancel">
                            <FiX aria-hidden />
                        </button>
                    )}
                </span>
            </div>
            {(problem || save.isError) && <p role="alert" className="mt-1.5 text-sm text-[#B3261E]">{problem ?? describeError(save.error)}</p>}
        </div>
    );
}