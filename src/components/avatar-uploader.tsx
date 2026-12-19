"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Camera, LoaderCircle } from "lucide-react";
import { updateAvatarAction } from "@/app/actions/account";
import { Avatar } from "./ui";

/**
 * Réduit la photo dans le navigateur avant l'envoi (1024 px, JPEG) :
 * une photo de téléphone fait souvent 4 à 8 Mo, trop lourd sur une connexion mobile.
 * Si le navigateur ne sait pas lire le fichier, on envoie l'original et le serveur s'en charge.
 */
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    return blob && blob.size > 0 ? blob : file;
  } catch {
    return file;
  }
}

/** Photo de profil cliquable : un appui ouvre l'appareil photo ou la galerie, l'envoi est immédiat. */
export function AvatarUploader({ name, imageId, size = 96 }: { name: string; imageId: string | null; size?: number }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [preview, setPreview] = useState<string>();
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(undefined);
    setSaved(false);
    setPreview(URL.createObjectURL(file));
    startTransition(async () => {
      const data = new FormData();
      data.append("avatar", await shrink(file), "photo.jpg");
      const result = await updateAvatarAction(data);
      if (result.error) {
        setError(result.error);
        setPreview(undefined);
        return;
      }
      setSaved(true);
      router.refresh();
    });
  }

  const hasPhoto = Boolean(preview || imageId);
  return (
    <div className="flex shrink-0 flex-col items-center gap-1">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={pending}
        className="group flex flex-col items-center gap-1.5 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
      >
        <span className="relative">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="rounded-full object-cover" style={{ width: size, height: size }} />
          ) : (
            <Avatar name={name} imageId={imageId} size={size} />
          )}
          <span
            className="absolute right-0 bottom-0 inline-flex items-center justify-center rounded-full border-2 border-white bg-brand-600 text-white shadow transition group-hover:bg-brand-700"
            style={{ width: Math.max(28, size * 0.34), height: Math.max(28, size * 0.34) }}
            aria-hidden
          >
            {pending ? <LoaderCircle className="size-4 animate-spin" /> : <Camera className="size-4" />}
          </span>
        </span>
        <span className="text-center text-xs font-semibold text-brand-700">{hasPhoto ? "Changer la photo" : "Ajouter une photo"}</span>
      </button>
      <input ref={inputRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label="Photo de profil" onChange={onChange} />
      <p className="min-h-4 text-center text-xs font-semibold" aria-live="polite">
        {error ? <span className="text-flame-500">{error}</span> : pending ? <span className="text-muted">Envoi…</span> : saved ? <span className="text-brand-700">Photo enregistrée ✓</span> : null}
      </p>
    </div>
  );
}
