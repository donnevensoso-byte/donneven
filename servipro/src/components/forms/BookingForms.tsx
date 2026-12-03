"use client";

import { useActionState, useState } from "react";
import { Star } from "lucide-react";
import { cancelBookingAction, leaveReview, openDispute, respondDispute } from "@/app/actions/bookings";
import { FormMessage } from "../FormMessage";
import { SubmitButton } from "../SubmitButton";

export function CancelForm({ bookingId, summary }: { bookingId: string; summary: string }) {
  const [state, action] = useActionState(cancelBookingAction.bind(null, bookingId), null);
  const [open, setOpen] = useState(false);
  if (state?.success) return <FormMessage state={state} />;
  return open ? (
    <form action={action} className="space-y-3 rounded-xl border border-alerte-100 bg-alerte-50 p-3">
      <p className="text-sm">{summary}</p>
      <FormMessage state={state} />
      <div className="flex gap-2">
        <SubmitButton className="btn-danger" pendingLabel="Annulation…">Confirmer l&apos;annulation</SubmitButton>
        <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>Garder la réservation</button>
      </div>
    </form>
  ) : (
    <button type="button" className="text-sm text-alerte-600 hover:underline" onClick={() => setOpen(true)}>Annuler la réservation</button>
  );
}

const REASONS = [
  ["NO_SHOW", "Le prestataire n'est pas venu"],
  ["INCOMPLETE", "Travail incomplet"],
  ["QUALITY", "Travail mal fait"],
  ["DAMAGE", "Casse ou dégât"],
  ["OTHER", "Autre problème"],
];

export function DisputeForm({ bookingId }: { bookingId: string }) {
  const [state, action] = useActionState(openDispute.bind(null, bookingId), null);
  if (state?.success) return <FormMessage state={state} />;
  return (
    <form action={action} className="space-y-3">
      <label className="block">
        <span className="label">Motif</span>
        <select name="reason" className="input">
          {REASONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="label">Que s&apos;est-il passé ?</span>
        <textarea name="description" className="input min-h-24" required minLength={20} />
      </label>
      <label className="block">
        <span className="label">Photos (recommandé)</span>
        <input type="file" name="photos" multiple accept="image/jpeg,image/png,image/webp" capture="environment" className="input" />
      </label>
      <FormMessage state={state} />
      <SubmitButton className="btn-danger w-full" pendingLabel="Envoi…">Signaler et geler le paiement</SubmitButton>
    </form>
  );
}

export function DisputeResponseForm({ bookingId }: { bookingId: string }) {
  const [state, action] = useActionState(respondDispute.bind(null, bookingId), null);
  return (
    <form action={action} className="space-y-2">
      <textarea name="response" className="input min-h-20" placeholder="Votre version des faits, une proposition (repasser, geste commercial)…" required />
      <FormMessage state={state} />
      <SubmitButton className="btn-outline" pendingLabel="Envoi…">Envoyer ma réponse</SubmitButton>
    </form>
  );
}

function StarInput({ name, label }: { name: string; label: string }) {
  const [value, setValue] = useState(0);
  return (
    <div>
      <span className="label">{label}</span>
      <input type="hidden" name={name} value={value || ""} />
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <button type="button" key={i} onClick={() => setValue(i)} aria-label={`${i} étoile${i > 1 ? "s" : ""}`} className="transition-transform duration-150 ease-out active:scale-90">
            <Star className="h-7 w-7" fill={i <= value ? "#222325" : "none"} stroke={i <= value ? "#222325" : "#c5c6c9"} />
          </button>
        ))}
      </div>
    </div>
  );
}

export function ReviewForm({ bookingId, asClient }: { bookingId: string; asClient: boolean }) {
  const [state, action] = useActionState(leaveReview.bind(null, bookingId), null);
  if (state?.success) return <FormMessage state={state} />;
  return (
    <form action={action} className="space-y-3">
      <StarInput name="rating" label="Note globale" />
      {asClient && (
        <div className="grid grid-cols-2 gap-3">
          <StarInput name="punctuality" label="Ponctualité" />
          <StarInput name="quality" label="Qualité du travail" />
        </div>
      )}
      <textarea name="comment" className="input min-h-20" placeholder={asClient ? "Comment s'est passée la mission ?" : "Comment s'est passé l'accueil ?"} required />
      <p className="text-xs text-fumee">Double aveugle : l&apos;autre partie ne verra votre avis qu&apos;après avoir laissé le sien (ou dans 14 jours).</p>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary" pendingLabel="Envoi…">Publier mon avis</SubmitButton>
    </form>
  );
}
