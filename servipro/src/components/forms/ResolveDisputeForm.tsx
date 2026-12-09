"use client";

import { useActionState, useState } from "react";
import { resolveDispute } from "@/app/actions/admin";
import { FormMessage } from "../FormMessage";
import { SubmitButton } from "../SubmitButton";

export function ResolveDisputeForm({ disputeId, reason }: { disputeId: string; reason: string }) {
  const [state, action] = useActionState(resolveDispute.bind(null, disputeId), null);
  const [choice, setChoice] = useState("REFUND_PARTIAL");
  if (state?.success) return <FormMessage state={state} />;
  return (
    <form action={action} className="space-y-2">
      <div className="flex flex-wrap gap-2 text-sm">
        {[
          ["REFUND_FULL", "Rembourser 100 %"],
          ["REFUND_PARTIAL", "Remboursement partiel"],
          ["RELEASE", "Verser au prestataire"],
        ].map(([v, l]) => (
          <label key={v} className="flex items-center gap-1.5 rounded-full border border-pierre px-3 py-1 has-[:checked]:border-violet has-[:checked]:bg-toile">
            <input type="radio" name="resolution" value={v} checked={choice === v} onChange={() => setChoice(v)} className="accent-violet" />{l}
          </label>
        ))}
      </div>
      {choice === "REFUND_PARTIAL" && <input name="partial" inputMode="decimal" className="input max-w-40" placeholder="Montant (€)" />}
      {choice === "REFUND_FULL" && reason === "NO_SHOW" && (
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="noShow" defaultChecked className="accent-violet" />Absence confirmée (pénalise la fiabilité)</label>
      )}
      <input name="note" className="input" placeholder="Message aux deux parties (facultatif)" />
      <FormMessage state={state} />
      <SubmitButton className="btn-primary" pendingLabel="…">Rendre la décision</SubmitButton>
    </form>
  );
}
