import Link from "next/link";
import { Truck } from "lucide-react";
import { communeName, getCategory } from "@/lib/guyane";
import { formatEuros } from "@/lib/money";
import type { ListingCard as Card } from "@/lib/services/listings";
import { imageUrl, ProBadge, Stars } from "./ui";
import { CategoryArt } from "./category-art";

export function ListingCard({ listing, priority = false }: { listing: Card; priority?: boolean }) {
  const category = getCategory(listing.category);
  return (
    <Link href={`/annonces/${listing.id}`} className="group flex flex-col overflow-hidden rounded-card border border-line bg-white transition-colors hover:border-brand-200" data-testid="listing-card">
      <div className="relative aspect-[4/3] overflow-hidden bg-line">
        {listing.coverImageId ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl(listing.coverImageId, "thumb")}
            alt=""
            loading={priority ? "eager" : "lazy"}
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <span className="flex size-full items-center justify-center bg-brand-50">
            <CategoryArt slug={category?.slug} />
          </span>
        )}
        {listing.delivery && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[11px] font-semibold">
            <Truck className="size-3.5 text-brand-700" aria-hidden /> Livraison possible
          </span>
        )}
        {listing.ownerIsPro && <ProBadge className="absolute top-2 right-2" />}
      </div>
      <div className="px-3.5 pt-3 pb-4 sm:px-4">
        <h3 className="line-clamp-2 text-[15px] leading-snug font-bold tracking-[-0.01em] group-hover:underline sm:text-base">{listing.title}</h3>
        <div className="mt-1 flex items-center justify-between gap-2">
          <p className="min-w-0 truncate text-sm text-muted">
            {communeName(listing.commune)}
            {listing.neighborhood ? ` · ${listing.neighborhood}` : ""}
            {listing.distanceKm != null && listing.distanceKm >= 1 ? ` · ${Math.round(listing.distanceKm)} km` : ""}
          </p>
          <span className="shrink-0 whitespace-nowrap"><Stars value={listing.rating} count={listing.reviewCount} /></span>
        </div>
        <p className="mt-1.5 text-sm">
          <span className="text-base font-black text-brand-700">{formatEuros(listing.dayPrice)}</span>
          <span className="text-muted"> / jour</span>
          {listing.weekPrice ? <span className="text-muted"> · {formatEuros(listing.weekPrice)} / sem.</span> : null}
        </p>
      </div>
    </Link>
  );
}

export function ListingGrid({ listings }: { listings: Card[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
      {listings.map((l, i) => (
        <ListingCard key={l.id} listing={l} priority={i < 4} />
      ))}
    </div>
  );
}
