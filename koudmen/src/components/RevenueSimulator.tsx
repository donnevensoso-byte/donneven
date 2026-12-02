"use client";

import { useState } from "react";
import { CATEGORIES, getCategory } from "@/lib/categories";
import { quote } from "@/lib/pricing";
import { euros } from "@/lib/format";

export function RevenueSimulator() {
  const [cat, setCat] = useState("jardinage");
  const c = getCategory(cat)!;
  const [rate, setRate] = useState(c.suggestedHourly / 100);
  const [hours, setHours] = useState(15);
  const q = quote({ hourlyRate: Math.round(rate * 100), minutes: hours * 60 });
  const monthly = Math.round(q.providerPayout * 4.33);
  return (
    <div className="card space-y-4 p-5">
      <h2 className="heading text-xl">Simulez vos revenus</h2>
      <label className="block">
        <span className="label">Service</span>
        <select className="input" value={cat} onChange={(e) => { setCat(e.target.value); setRate(getCategory(e.target.value)!.suggestedHourly / 100); }}>
          {CATEGORIES.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
      </label>
      <label className="block">
        <span className="label">Tarif horaire : {rate} €</span>
        <input type="range" min={c.minHourly / 100} max={60} step={1} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full accent-foret-600" />
      </label>
      <label className="block">
        <span className="label">Heures par semaine : {hours} h</span>
        <input type="range" min={2} max={40} value={hours} onChange={(e) => setHours(Number(e.target.value))} className="w-full accent-foret-600" />
      </label>
      <div className="rounded-2xl bg-foret-800 p-4 text-white">
        <p className="text-sm text-foret-200">Vous recevez environ</p>
        <p className="font-display text-4xl font-bold text-soleil-400">{euros(monthly)} / mois</p>
        <p className="text-xs text-foret-200">après commission de 12 % ({euros(Math.round(q.commission * 4.33))}/mois), hors frais de déplacement facturés en plus et non commissionnés. Avant cotisations sociales.</p>
      </div>
    </div>
  );
}
