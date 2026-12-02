"use client";

import { useActionState, useState } from "react";
import { makeOffer } from "@/app/actions/jobs";
import { quote } from "@/lib/pricing";
import { euros } from "@/lib/format";
import { PriceBreakdown } from "../PriceBreakdown";
import { FormMessage } from "../FormMessage";
import { SubmitButton } from "../SubmitButton";
import { APP_NAME } from "@/lib/constants";

const toCents = (s: string) => Math.round(Number(s.replace(",", ".") || 0) * 100);

export function OfferForm(props: {
  jobId: string;
  defaultRate: number;
  defaultMinutes: number;
  suggestedTravel: number;
  minHourly: number;
  existing?: { hourlyRate: number; minutes: number; travelFee: number; materialsFee: number; message: string };
}) {
  const [state, action] = useActionState(makeOffer, null);
  const e = props.existing;
  const [rate, setRate] = useState(String((e?.hourlyRate ?? props.defaultRate) / 100));
  const [hours, setHours] = useState(String((e?.minutes ?? props.defaultMinutes) / 60));
  const [travel, setTravel] = useState(String((e?.travelFee ?? props.suggestedTravel) / 100));
  const [materials, setMaterials] = useState(String((e?.materialsFee ?? 0) / 100));
  const minutes = Math.round(Number(hours.replace(",", ".") || 0) * 60);
  const q = quote({ hourlyRate: toCents(rate), minutes, travelFee: toCents(travel), materialsFee: toCents(materials) });
  const q2 = { ...q, hourlyRate: toCents(rate), minutes };
  const tooLow = toCents(rate) < props.minHourly;

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="jobId" value={props.jobId} />
      <div className="grid grid-cols-2 gap-3">
        <label>
          <span className="label">Tarif horaire (€)</span>
          <input name="hourlyRate" inputMode="decimal" className="input" value={rate} onChange={(ev) => setRate(ev.target.value)} required />
        </label>
        <label>
          <span className="label">Durée (heures)</span>
          <input name="hours" inputMode="decimal" className="input" value={hours} onChange={(ev) => setHours(ev.target.value)} required />
        </label>
        <label>
          <span className="label">Déplacement (€)</span>
          <input name="travelFee" inputMode="decimal" className="input" value={travel} onChange={(ev) => setTravel(ev.target.value)} />
        </label>
        <label>
          <span className="label">Fournitures (€)</span>
          <input name="materialsFee" inputMode="decimal" className="input" value={materials} onChange={(ev) => setMaterials(ev.target.value)} />
        </label>
      </div>
      {tooLow && <p className="text-sm text-red-600">Tarif minimum : {euros(props.minHourly)}/h.</p>}
      <label className="block">
        <span className="label">Message au client</span>
        <textarea
          name="message"
          className="input min-h-24"
          defaultValue={e?.message}
          placeholder="Présentez-vous, votre expérience, votre matériel, vos disponibilités…"
          required
          minLength={10}
        />
        <span className="mt-1 block text-xs text-slate-500">Les numéros et e-mails sont masqués automatiquement : échangez via la messagerie {APP_NAME}.</span>
      </label>
      <div className="rounded-xl bg-slate-50 p-3">
        <PriceBreakdown q={q2} view="provider" />
        <p className="mt-2 text-xs text-slate-500">Le client verra le prix total (frais de service de 8 % en plus, à sa charge).</p>
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full py-3" disabled={tooLow} pendingLabel="Envoi…">{e ? "Mettre à jour mon offre" : "Envoyer mon offre"}</SubmitButton>
    </form>
  );
}
