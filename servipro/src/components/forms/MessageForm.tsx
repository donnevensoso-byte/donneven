"use client";

import { useActionState, useEffect, useRef } from "react";
import { SendHorizontal } from "lucide-react";
import { sendMessage } from "@/app/actions/messages";
import { FormMessage } from "../FormMessage";
import { SubmitButton } from "../SubmitButton";

export function MessageForm({ offerId }: { offerId: string }) {
  const [state, action] = useActionState(sendMessage, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!state?.error) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="space-y-2">
      <input type="hidden" name="offerId" value={offerId} />
      <div className="flex gap-2">
        <textarea name="body" required rows={2} enterKeyHint="send" className="input flex-1 resize-none" placeholder="Votre message…" />
        <SubmitButton className="btn-primary self-end px-4" pendingLabel="…" aria-label="Envoyer">
          <SendHorizontal className="h-4 w-4" />
        </SubmitButton>
      </div>
      <FormMessage state={state} />
    </form>
  );
}
