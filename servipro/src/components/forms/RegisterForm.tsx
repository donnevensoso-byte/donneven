"use client";

import { useActionState } from "react";
import Link from "next/link";
import { register } from "@/app/actions/auth";
import { COMMUNE_NAMES } from "@/lib/guyane";
import { FormMessage } from "../FormMessage";
import { SubmitButton } from "../SubmitButton";

export function RegisterForm({ suite, role = "client" }: { suite?: string; role?: string }) {
  const [state, action] = useActionState(register, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="suite" value={suite ?? ""} />
      <fieldset className="grid grid-cols-2 gap-2">
        <legend className="label">Je souhaite</legend>
        {[
          ["client", "Trouver de l'aide"],
          ["prestataire", "Proposer mes services"],
        ].map(([value, label]) => (
          <label key={value} className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50 has-[:checked]:font-semibold">
            <input type="radio" name="role" value={value} defaultChecked={role === value} className="accent-brand-600" />
            {label}
          </label>
        ))}
      </fieldset>
      <div className="grid grid-cols-2 gap-3">
        <label><span className="label">Prénom</span><input name="firstName" required autoComplete="given-name" className="input" /></label>
        <label><span className="label">Nom</span><input name="lastName" required autoComplete="family-name" className="input" /></label>
      </div>
      <label className="block"><span className="label">E-mail</span><input type="email" name="email" required autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false} className="input" /></label>
      <div className="grid grid-cols-2 gap-3">
        <label>
          <span className="label">Commune</span>
          <select name="commune" className="input" defaultValue="Cayenne">
            {COMMUNE_NAMES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label>
          <span className="label">Téléphone</span>
          <input type="tel" name="phone" autoComplete="tel" className="input" placeholder="+594 694 12 34 56" />
        </label>
      </div>
      <label className="block">
        <span className="label">Mot de passe</span>
        <input type="password" name="password" required minLength={8} autoComplete="new-password" className="input" />
        <span className="mt-1 block text-xs text-slate-500">8 caractères minimum. Votre numéro n&apos;est jamais affiché publiquement.</span>
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="cgu" required className="mt-1 accent-brand-600" />
        <span>J&apos;accepte les <Link href="/cgu" className="text-brand-700 underline" target="_blank">conditions générales</Link> et la politique de confidentialité.</span>
      </label>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full py-3" pendingLabel="Création…">Créer mon compte</SubmitButton>
    </form>
  );
}
