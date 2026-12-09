export type FormState = { error?: string; success?: string; fieldErrors?: Record<string, string[] | undefined> } | null;

export function FormMessage({ state }: { state: FormState }) {
  if (!state) return null;
  if (state.error)
    return <p role="alert" className="message-formulaire rounded-xl bg-alerte-50 px-4 py-3 text-sm text-alerte-700">{state.error}</p>;
  if (state.success)
    return <p role="status" className="message-formulaire rounded-xl border border-violet bg-papier px-4 py-3 text-sm text-encre">{state.success}</p>;
  return null;
}
