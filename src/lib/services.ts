// // src/lib/services.ts
// import { MALTA_SERVICES_DATA, ServiceData } from "@/data/services";

// /**
//  * Returns all Malta residency and citizenship services in display order.
//  */
// export function getAllServices(): ServiceData[] {
//   return MALTA_SERVICES_DATA;
// }

// /**
//  * Looks up a single service by its URL slug.
//  */
// export function getServiceBySlug(slug: string): ServiceData | undefined {
//   return MALTA_SERVICES_DATA.find((service) => service.slug === slug);
// }

// /**
//  * Returns all valid service slugs for Next.js generateStaticParams().
//  */
// export function getAllServiceSlugs(): { slug: string }[] {
//   return MALTA_SERVICES_DATA.map((service) => ({
//     slug: service.slug,
//   }));
// }

// /**
//  * Resolves related ServiceData items for a given service.
//  */
// export function getRelatedServices(
//   currentSlug: string,
//   relatedSlugs?: string[]
// ): ServiceData[] {
//   if (relatedSlugs && relatedSlugs.length > 0) {
//     const resolved = relatedSlugs
//       .map((slug) => getServiceBySlug(slug))
//       .filter((item): item is ServiceData => Boolean(item) && item.slug !== currentSlug);
//     if (resolved.length > 0) {
//       return resolved;
//     }
//   }
//   return MALTA_SERVICES_DATA.filter((service) => service.slug !== currentSlug);
// }


// updated code
// src/lib/services.ts
// import { MALTA_SERVICES_DATA, ServiceData } from "@/data/services";

// /**
//  * Returns all Malta residency and citizenship services in display order.
//  */
// export function getAllServices(): ServiceData[] {
//   return MALTA_SERVICES_DATA;
// }

// /**
//  * Looks up a single service by its URL slug.
//  */
// export function getServiceBySlug(slug: string): ServiceData | undefined {
//   return MALTA_SERVICES_DATA.find((service) => service.slug === slug);
// }

// /**
//  * Returns all valid service slugs for Next.js generateStaticParams().
//  */
// export function getAllServiceSlugs(): { slug: string }[] {
//   return MALTA_SERVICES_DATA.map((service) => ({
//     slug: service.slug,
//   }));
// }

// /**
//  * Resolves related ServiceData items for a given service.
//  */
// export function getRelatedServices(
//   currentSlug: string,
//   relatedSlugs?: string[]
// ): ServiceData[] {
//   if (relatedSlugs && relatedSlugs.length > 0) {
//     const resolved = relatedSlugs
//       .map((slug) => getServiceBySlug(slug))
//       .filter((item): item is ServiceData => item !== undefined && item.slug !== currentSlug);
//     if (resolved.length > 0) {
//       return resolved;
//     }
//   }
//   return MALTA_SERVICES_DATA.filter((service) => service.slug !== currentSlug);
// }

// new code 27-11-26
// src/lib/services.ts
import { MALTA_SERVICES_DATA, ServiceData } from "@/data/services";

/**
 * Returns all Malta residency, citizenship, real estate, and education services
 * normalized so optional arrays like highlights are always safe to consume.
 */
export function getAllServices(): ServiceData[] {
  return MALTA_SERVICES_DATA.map((service) => ({
    ...service,
    highlights: Array.isArray(service.highlights) ? service.highlights : [],
  }));
}

/**
 * Looks up a single service by its URL slug.
 */
export function getServiceBySlug(slug: string): ServiceData | undefined {
  const normalizedSlug = slug.trim().toLowerCase();
  const found = MALTA_SERVICES_DATA.find(
    (service) => service.slug.trim().toLowerCase() === normalizedSlug
  );

  if (!found) return undefined;

  return {
    ...found,
    highlights: Array.isArray(found.highlights) ? found.highlights : [],
  };
}

/**
 * Returns featured services across all entries in MALTA_SERVICES_DATA.
 */
export function getFeaturedServices(): ServiceData[] {
  return getAllServices().filter((service) => service.featured);
}

/**
 * Returns all valid service slugs for Next.js generateStaticParams().
 */
export function getAllServiceSlugs(): { slug: string }[] {
  return MALTA_SERVICES_DATA.map((service) => ({
    slug: service.slug,
  }));
}

/**
 * Resolves related ServiceData items for any given service across all entries.
 */
export function getRelatedServices(
  currentSlug: string,
  relatedSlugs?: string[]
): ServiceData[] {
  const normalizedCurrent = currentSlug.trim().toLowerCase();
  const sourceService = getServiceBySlug(normalizedCurrent);
  const candidateSlugs =
    relatedSlugs && relatedSlugs.length > 0
      ? relatedSlugs
      : sourceService?.relatedServices ?? [];

  if (candidateSlugs.length > 0) {
    const seen = new Set<string>();
    const resolved: ServiceData[] = [];

    for (const rawSlug of candidateSlugs) {
      const match = getServiceBySlug(rawSlug);
      if (
        match &&
        match.slug.trim().toLowerCase() !== normalizedCurrent &&
        !seen.has(match.slug)
      ) {
        seen.add(match.slug);
        resolved.push(match);
      }
    }

    if (resolved.length > 0) {
      return resolved;
    }
  }

  return getAllServices().filter(
    (service) => service.slug.trim().toLowerCase() !== normalizedCurrent
  );
}
