import { initials } from "@/lib/format";

const TONES = ["bg-toile text-encre", "bg-ardoise text-white", "bg-violet-voile text-encre", "bg-encre text-white"];

export function Avatar({ user, size = 40 }: { user: { firstName: string; lastName?: string; avatarUrl?: string | null }; size?: number }) {
  const style = { width: size, height: size, fontSize: size * 0.38 };
  if (user.avatarUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={user.avatarUrl} alt={user.firstName} style={style} className="shrink-0 rounded-full object-cover" />;
  }
  const tone = TONES[(user.firstName.charCodeAt(0) + (user.lastName?.charCodeAt(0) ?? 0)) % TONES.length];
  return (
    <span style={style} className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ${tone}`}>
      {initials(user.firstName, user.lastName ?? "")}
    </span>
  );
}
