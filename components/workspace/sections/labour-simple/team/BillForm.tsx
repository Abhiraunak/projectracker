"use client";

import { useState, type KeyboardEvent } from "react";
import { FiPaperclip, FiX } from "react-icons/fi";
import { useSaveBill } from "@/hooks/useLabourSimple";
import { describeError } from "@/lib/api";
import type { Bill, PersonDetail } from "@/lib/labour/simple";
import { DatePick } from "../DatePick";
import { field, label, mondayOf, money, mono, num, r2, todayYmd } from "../shared";

/**
 * A bill: From, To and the amount for those dates. Under it, the attendance marked in those dates, with "Use this".
 * With `withName` (Add person) it also asks the name, and saving it puts that person on the list.
 */
export function BillForm({
    projectId,
    name,
    withName,
    editing,
    days = [],
    onDone,
}: {
    projectId: string;
    name?: string;
    withName?: boolean;
    editing?: Bill | null;
    days?: PersonDetail["days"];
    onDone: () => void;
}) {
    const save = useSaveBill(projectId);
    const today = todayYmd();
    const [who, setWho] = useState("");
    const [from, setFrom] = useState(editing?.from ?? mondayOf(today));
    const [to, setTo] = useState(editing?.to ?? today);
    const [amount, setAmount] = useState(editing ? String(editing.amount) : "");
    const [note, setNote] = useState(editing?.note ?? "");
    const [file, setFile] = useState<File | null>(null); // the bill paper to attach
    const [dropFile, setDropFile] = useState(false); // take the current paper off
    const hasFile = !!editing?.fileUrl && !dropFile && !file;
    const [problem, setProblem] = useState<string | null>(null);
    // Worked out, not stored: the attendance marked for this person in From – To
    const marked = r2(days.filter((x) => x.date >= from && x.date <= to).reduce((s, x) => s + x.amount, 0));

    const submit = () => {
        const person = (withName ? who : (name ?? "")).trim();
        if (!person) {
            setProblem("Enter the name.");
            return;
        }
        if (from > to) {
            setProblem("From must be on or before To.");
            return;
        }
        if (num(amount) <= 0) {
            setProblem("Enter the bill amount.");
            return;
        }
        save.mutate(
            { id: editing?.id, body: { name: person, from, to, amount: num(amount), note: note.trim() }, file, removeFile: dropFile },
            {
                onSuccess: () => {
                    setAmount("");
                    setWho("");
                    setNote("");
                    setFile(null);
                    setDropFile(false);
                    setProblem(null);
                    onDone();
                },
            },
        );
    };
    const enter = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault();
            submit();
        }
    };

    return (
        <div className={withName ? "rounded-xl border border-[#E8E8E6] bg-white p-3" : "px-4 py-3"}>
            {(editing || withName) && <p className="mb-2 text-xs font-semibold text-[#185FA5]">{editing ? "Change bill" : "Add person with a bill"}</p>}
            <div className={`grid gap-2.5 sm:items-end ${withName ? "sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_11rem_11rem_minmax(0,1fr)_auto]" : "grid-cols-2"}`}>
                {withName && (
                    <label className={`${label} sm:col-span-2 lg:col-span-1`}>
                        Name
                        <input
                            value={who}
                            onChange={(e) => {
                                setWho(e.target.value);
                                setProblem(null);
                            }}
                            onKeyDown={enter}
                            autoFocus
                            maxLength={120}
                            placeholder="Hablu head mistry"
                            className={`${field} h-11 text-base`}
                        />
                    </label>
                )}
                <div className={label}>
                    <span>From</span>
                    <DatePick
                        value={from}
                        onChange={(v) => {
                            setFrom(v);
                            setProblem(null);
                        }}
                        label="From"
                    />
                </div>
                <div className={label}>
                    <span>To</span>
                    <DatePick
                        value={to}
                        onChange={(v) => {
                            setTo(v);
                            setProblem(null);
                        }}
                        label="To"
                    />
                </div>
                <label className={label}>
                    Bill amount
                    <input
                        value={amount}
                        onChange={(e) => {
                            setAmount(e.target.value);
                            setProblem(null);
                        }}
                        onKeyDown={enter}
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="any"
                        placeholder="₹ 0"
                        className={`${field} h-11 text-base tabular-nums`}
                    />
                </label>
                <span className={`flex gap-1.5 ${withName ? "" : "items-end"}`}>
                    <button type="button" onClick={submit} disabled={save.isPending} className={`${mono.primary} min-w-28`}>
                        {save.isPending ? "Saving…" : editing ? "Save" : "Add bill"}
                    </button>
                    {(editing || withName) && (
                        <button type="button" onClick={onDone} className={mono.icon} aria-label="Cancel" title="Cancel">
                            <FiX aria-hidden />
                        </button>
                    )}
                </span>
            </div>
            {/* The bill paper: a photo or PDF, optional */}
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#444441]">
                {hasFile ? (
                    <>
                        <a href={editing!.fileUrl!} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-1.5 font-medium text-[#185FA5] underline underline-offset-2">
                            <FiPaperclip aria-hidden /> View bill
                        </a>
                        <label className="cursor-pointer text-[#666666] underline underline-offset-2">
                            Replace
                            <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                        </label>
                        <button type="button" onClick={() => setDropFile(true)} className="text-[#B3261E] underline underline-offset-2">
                            Remove
                        </button>
                    </>
                ) : (
                    <label className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-[#D3D1C7] px-3 hover:bg-[#F7F7F5]">
                        <FiPaperclip aria-hidden className="text-[#8C8C8C]" />
                        <span className="max-w-56 truncate">{file ? file.name : "Attach bill · photo or PDF (optional)"}</span>
                        <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                    </label>
                )}
                {file && (
                    <button type="button" onClick={() => setFile(null)} aria-label="Remove this file" className="rounded p-1 text-[#8C8C8C] hover:bg-[#F1F1EF]">
                        <FiX aria-hidden />
                    </button>
                )}
                {dropFile && !file && <span className="text-xs text-[#8C8C8C]">The bill paper will be removed when you save.</span>}
            </div>
            {!withName && (
                <p className="mt-2 text-xs text-[#666666]">
                    Attendance marked in these dates: <b className="tabular-nums text-[#111111]">{money(marked)}</b>
                    {marked > 0 && (
                        <>
                            {" · "}
                            <button type="button" onClick={() => setAmount(String(marked))} className="font-medium text-[#185FA5] underline underline-offset-2">
                                Use this
                            </button>
                        </>
                    )}
                </p>
            )}
            {(problem || save.isError) && (
                <p role="alert" className="mt-2 text-sm text-[#B3261E]">
                    {problem ?? describeError(save.error)}
                </p>
            )}
        </div>
    );
}