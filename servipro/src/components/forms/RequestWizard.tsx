"use client";

import { useActionState, useMemo, useState } from "react";
import { Check, ChevronLeft, Info, Lock } from "lucide-react";
import { createJob } from "@/app/actions/jobs";
import { CATEGORIES, getCategory, describeAnswers, normalizeAnswers, type Answers, type CategoryId } from "@/lib/categories";
import { estimate, formatDuration } from "@/lib/estimate";
import { COMMUNES } from "@/lib/guyane";
import { TIME_SLOTS, RECURRENCES } from "@/lib/dates";
import { euros } from "@/lib/format";
import { clientFee } from "@/lib/pricing";
import { CategoryBadge } from "../CategoryIcon";
import { FormMessage } from "../FormMessage";
import { SubmitButton } from "../SubmitButton";
import { APP_NAME } from "@/lib/constants";

const STEPS = ["Service", "Détails", "Date et lieu", "Description", "Récapitulatif"];

export function RequestWizard(props: {
  initialCategory?: string;
  initialCommune: string;
  address: string;
  minDate: string;
  serenity: boolean;
  invited?: { id: string; name: string };
}) {
  const [state, action] = useActionState(createJob, null);
  const [step, setStep] = useState(props.initialCategory && getCategory(props.initialCategory) ? 1 : 0);
  const [categoryId, setCategoryId] = useState<CategoryId>((getCategory(props.initialCategory)?.id ?? "menage") as CategoryId);
  const category = getCategory(categoryId)!;
  const [sub, setSub] = useState(category.subcategories[0].id);
  const [answers, setAnswers] = useState<Answers>(() => normalizeAnswers(category, {}));
  const [date, setDate] = useState(props.minDate);
  const [slot, setSlot] = useState("MATIN");
  const [recurrence, setRecurrence] = useState("NONE");
  const [commune, setCommune] = useState(props.initialCommune);
  const [address, setAddress] = useState(props.address);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const est = useMemo(() => estimate(categoryId, sub, answers), [categoryId, sub, answers]);
  const low = Math.round((category.minHourly * est.minutes) / 60) * est.helpers;
  const high = Math.round((category.suggestedHourly * 1.15 * est.minutes) / 60) * est.helpers;
  const subName = category.subcategories.find((s) => s.id === sub)?.name ?? category.name;
  const roadless = COMMUNES.find((c) => c.name === commune)?.roadAccess === false;

  function pickCategory(id: CategoryId) {
    const c = getCategory(id)!;
    setCategoryId(id);
    setSub(c.subcategories[0].id);
    setAnswers(normalizeAnswers(c, {}));
    setStep(1);
  }

  const canNext = [true, true, Boolean(date && commune && address.length >= 5), description.trim().length >= 10, true][step];

  return (
    <form action={action} className="space-y-6">
      {/* Valeurs envoyées quel que soit l'écran affiché */}
      <input type="hidden" name="category" value={categoryId} />
      <input type="hidden" name="subcategory" value={sub} />
      <input type="hidden" name="answers" value={JSON.stringify(answers)} />
      {props.invited && <input type="hidden" name="invitedProviderId" value={props.invited.id} />}

      <ol className="flex gap-1.5" aria-label="Étapes">
        {STEPS.map((s, i) => (
          <li key={s} className="flex-1">
            <div className={`h-1.5 rounded-full ${i <= step ? "bg-brand-500" : "bg-slate-200"}`} />
            <span className={`mt-1 hidden text-[11px] sm:block ${i === step ? "font-semibold text-brand-700" : "text-slate-500"}`}>{s}</span>
          </li>
        ))}
      </ol>

      {props.invited && (
        <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-900">
          Demande envoyée en priorité à <strong>{props.invited.name}</strong>. D&apos;autres prestataires pourront aussi vous faire une offre.
        </p>
      )}

      {/* 1. Service */}
      <section hidden={step !== 0} className="space-y-4">
        <h2 className="heading text-2xl">Quel service vous faut-il ?</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {CATEGORIES.map((c) => (
            <button
              type="button"
              key={c.id}
              onClick={() => pickCategory(c.id)}
              className={`card flex items-center gap-3 p-3 text-left text-sm font-semibold transition hover:border-brand-400 ${c.id === categoryId ? "border-brand-500 ring-2 ring-brand-100" : ""}`}
            >
              <CategoryBadge category={c.id} size={36} />
              {c.name}
            </button>
          ))}
        </div>
      </section>

      {/* 2. Détails */}
      <section hidden={step !== 1} className="space-y-5">
        <div className="flex items-center gap-3">
          <CategoryBadge category={categoryId} />
          <div>
            <h2 className="heading text-2xl">{category.name}</h2>
            <button type="button" onClick={() => setStep(0)} className="text-sm text-brand-700 underline">Changer de service</button>
          </div>
        </div>
        <fieldset>
          <legend className="label">Type de prestation</legend>
          <div className="flex flex-wrap gap-2">
            {category.subcategories.map((s) => (
              <button
                type="button"
                key={s.id}
                onClick={() => setSub(s.id)}
                className={`rounded-full border px-3.5 py-1.5 text-sm ${s.id === sub ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 bg-white"}`}
              >
                {s.name}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-4 sm:grid-cols-2">
          {category.questions.map((q) => (
            <div key={q.id}>
              {q.type === "checkbox" ? (
                <label className="flex h-full items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm">
                  <input type="checkbox" className="accent-brand-600" checked={answers[q.id] === true} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.checked })} />
                  {q.label}
                </label>
              ) : q.type === "select" ? (
                <label>
                  <span className="label">{q.label}</span>
                  <select className="input" value={String(answers[q.id])} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}>
                    {q.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </label>
              ) : (
                <label>
                  <span className="label">{q.label}{q.unit ? ` (${q.unit})` : ""}</span>
                  <input
                    type="number"
                    className="input"
                    min={q.min}
                    max={q.max}
                    step={q.step ?? 1}
                    value={String(answers[q.id])}
                    onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value === "" ? q.min : Number(e.target.value) })}
                  />
                </label>
              )}
            </div>
          ))}
        </div>
        {category.notice && (
          <p className="flex gap-2 rounded-xl bg-sky-50 p-3 text-sm text-sky-900"><Info className="mt-0.5 h-4 w-4 shrink-0" />{category.notice}</p>
        )}
        <EstimateBox minutes={est.minutes} helpers={est.helpers} low={low} high={high} note={est.note} sap={category.sap} />
      </section>

      {/* 3. Date et lieu */}
      <section hidden={step !== 2} className="space-y-4">
        <h2 className="heading text-2xl">Quand et où ?</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label>
            <span className="label">Date</span>
            <input type="date" name="date" className="input" min={props.minDate} value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>
          <label>
            <span className="label">Créneau</span>
            <select name="timeSlot" className="input" value={slot} onChange={(e) => setSlot(e.target.value)}>
              {TIME_SLOTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
          <label>
            <span className="label">Fréquence</span>
            <select name="recurrence" className="input" value={recurrence} onChange={(e) => setRecurrence(e.target.value)}>
              {RECURRENCES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
            </select>
            {recurrence !== "NONE" && !props.serenity && (
              <span className="mt-1 block text-xs text-brand-700">Avec le Pass Sérénité, les prochaines missions sont planifiées et payées automatiquement, sans frais.</span>
            )}
          </label>
          <label>
            <span className="label">Commune</span>
            <select name="commune" className="input" value={commune} onChange={(e) => setCommune(e.target.value)}>
              {COMMUNES.map((c) => <option key={c.name} value={c.name}>{c.name}{c.roadAccess === false ? " (fleuve / avion)" : ""}</option>)}
            </select>
          </label>
        </div>
        {roadless && (
          <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
            {commune} n&apos;est pas reliée par la route : seuls les prestataires présents sur place recevront votre demande.
          </p>
        )}
        <label className="block">
          <span className="label">Adresse précise</span>
          <input name="address" className="input" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="N°, rue, lotissement, repère…" required minLength={5} />
          <span className="mt-1 flex items-center gap-1 text-xs text-slate-500"><Lock className="h-3 w-3" />Visible uniquement par le prestataire choisi, après paiement.</span>
        </label>
      </section>

      {/* 4. Description */}
      <section hidden={step !== 3} className="space-y-4">
        <h2 className="heading text-2xl">Décrivez votre demande</h2>
        <label className="block">
          <span className="label">Titre</span>
          <input name="title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={subName} maxLength={90} />
        </label>
        <label className="block">
          <span className="label">Détails utiles</span>
          <textarea
            name="description"
            className="input min-h-32"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Accès, matériel sur place, animaux, contraintes… Plus c'est précis, plus les offres seront justes."
            required
            minLength={10}
          />
        </label>
        <label className="block">
          <span className="label">Photos (facultatif, 5 maximum)</span>
          <input type="file" name="photos" accept="image/jpeg,image/png,image/webp" multiple capture="environment" className="input" />
        </label>
      </section>

      {/* 5. Récapitulatif */}
      <section hidden={step !== 4} className="space-y-4">
        <h2 className="heading text-2xl">Tout est bon ?</h2>
        <div className="card divide-y divide-slate-100 text-sm">
          <Recap label="Service" value={`${category.name} · ${subName}`} />
          <Recap label="Détails" value={describeAnswers(category, answers).join(" · ") || "—"} />
          <Recap label="Quand" value={`${new Date(`${date}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })} · ${TIME_SLOTS.find((s) => s.id === slot)?.label}`} />
          <Recap label="Où" value={commune} />
          <Recap label="Titre" value={title || subName} />
        </div>
        <EstimateBox minutes={est.minutes} helpers={est.helpers} low={low} high={high} sap={category.sap} serenity={props.serenity} />
        <ul className="space-y-1.5 text-sm text-slate-600">
          {["Publier est gratuit et sans engagement.", "Vous ne payez qu'en acceptant une offre, et le prestataire n'est payé qu'après votre validation.", "Votre numéro et votre adresse restent privés."].map((t) => (
            <li key={t} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />{t}</li>
          ))}
        </ul>
        <FormMessage state={state} />
      </section>

      <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] z-10 flex gap-3 bg-fond/95 py-3 md:bottom-0">
        {step > 0 && (
          <button type="button" className="btn-outline" onClick={() => setStep(step - 1)}>
            <ChevronLeft className="h-4 w-4" /> Retour
          </button>
        )}
        {step < 4 ? (
          <button type="button" className="btn-primary flex-1 py-3" disabled={!canNext} onClick={() => setStep(step + 1)}>
            Continuer
          </button>
        ) : (
          <SubmitButton className="btn-accent flex-1 py-3" pendingLabel="Publication…">Publier ma demande</SubmitButton>
        )}
      </div>
    </form>
  );
}

function EstimateBox(p: { minutes: number; helpers: number; low: number; high: number; note?: string; sap: boolean; serenity?: boolean }) {
  const feeHigh = clientFee(p.high, p.serenity);
  return (
    <div className="rounded-2xl bg-marine p-4 text-white">
      <p className="text-xs font-semibold uppercase tracking-wide text-brand-200">Estimation {APP_NAME}</p>
      <div className="mt-2 flex flex-wrap items-end gap-x-6 gap-y-2">
        <div>
          <p className="font-display text-3xl font-bold">{formatDuration(p.minutes)}</p>
          <p className="text-xs text-brand-200">{p.helpers > 1 ? `${p.helpers} personnes conseillées` : "durée estimée"}</p>
        </div>
        <div>
          <p className="font-display text-3xl font-bold text-ciel-300">{euros(p.low)} – {euros(p.high)}</p>
          <p className="text-xs text-brand-200">main-d&apos;œuvre, hors déplacement · frais de service {p.serenity ? "offerts (Pass)" : `max. ${euros(feeHigh)}`}</p>
        </div>
      </div>
      {p.sap && <p className="mt-2 text-xs text-ciel-200">Éligible au crédit d&apos;impôt de 50 % avec un prestataire déclaré.</p>}
      {p.note && <p className="mt-2 text-xs text-brand-100">{p.note}</p>}
    </div>
  );
}

function Recap({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-4 px-4 py-2.5">
      <span className="w-20 shrink-0 text-slate-500">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
