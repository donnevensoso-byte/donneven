"use client";

import { useActionState } from "react";
import { submitVerification, updateProfile } from "@/app/actions/profile";
import { COMMUNE_NAMES, LANGUAGES } from "@/lib/guyane";
import { FormMessage } from "../FormMessage";
import { SubmitButton } from "../SubmitButton";

type U = { firstName: string; lastName: string; phone: string | null; commune: string; address: string | null; bio: string | null; languages: string };

export function LanguagePicker({ value }: { value: string }) {
  const selected = value.split(",");
  return (
    <fieldset>
      <legend className="label">Langues parlées</legend>
      <div className="flex flex-wrap gap-2">
        {LANGUAGES.map((l) => (
          <label key={l.code} className="cursor-pointer rounded-full border border-slate-300 bg-white px-3 py-1.5 text-sm has-[:checked]:border-brand-600 has-[:checked]:bg-brand-50 has-[:checked]:font-semibold">
            <input type="checkbox" name="languages" value={l.code} defaultChecked={selected.includes(l.code)} className="sr-only" />
            {l.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ProfileForm({ user }: { user: U }) {
  const [state, action] = useActionState(updateProfile, null);
  return (
    <form action={action} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <label><span className="label">Prénom</span><input name="firstName" defaultValue={user.firstName} className="input" required /></label>
        <label><span className="label">Nom</span><input name="lastName" defaultValue={user.lastName} className="input" required /></label>
        <label><span className="label">Téléphone (privé)</span><input name="phone" defaultValue={user.phone ?? ""} className="input" placeholder="+594 694 12 34 56" /></label>
        <label>
          <span className="label">Commune</span>
          <select name="commune" defaultValue={user.commune} className="input">
            {COMMUNE_NAMES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
      </div>
      <label className="block"><span className="label">Adresse (privée, transmise après paiement)</span><input name="address" defaultValue={user.address ?? ""} className="input" /></label>
      <label className="block"><span className="label">À propos de moi</span><textarea name="bio" defaultValue={user.bio ?? ""} className="input min-h-20" /></label>
      <LanguagePicker value={user.languages} />
      <label className="block"><span className="label">Photo de profil</span><input type="file" name="avatar" accept="image/jpeg,image/png,image/webp" className="input" /></label>
      <FormMessage state={state} />
      <SubmitButton pendingLabel="Enregistrement…">Enregistrer</SubmitButton>
    </form>
  );
}

export function VerificationForm() {
  const [state, action] = useActionState(submitVerification, null);
  return (
    <form action={action} className="space-y-3">
      <label className="block">
        <span className="label">Pièce d&apos;identité (carte, passeport, titre de séjour)</span>
        <input type="file" name="idFile" accept="image/jpeg,image/png,image/webp,application/pdf" className="input" />
      </label>
      <label className="block">
        <span className="label">Justificatif de domicile (facture EDF, eau, internet…)</span>
        <input type="file" name="addressFile" accept="image/jpeg,image/png,image/webp,application/pdf" className="input" />
      </label>
      <label className="block">
        <span className="label">IBAN (pour recevoir vos paiements ou remboursements)</span>
        <input name="iban" className="input font-mono" autoCapitalize="characters" autoCorrect="off" spellCheck={false} autoComplete="off" placeholder="FR76 1234 5678 9012 3456 7890 123" />
      </label>
      <p className="text-xs text-slate-500">Documents chiffrés et visibles uniquement par l&apos;équipe de vérification. Supprimés après contrôle.</p>
      <FormMessage state={state} />
      <SubmitButton className="btn-outline" pendingLabel="Envoi…">Envoyer pour vérification</SubmitButton>
    </form>
  );
}
