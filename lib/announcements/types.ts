/**
 * Shape of GET /api/announcements/active (payload-backend
 * `src/endpoints/announcements/getActiveAnnouncements.ts`, type `PublicAnnouncement` in
 * `src/lib/announcements/select.ts`). Option lists mirror `src/lib/announcements/constants.ts`
 * there; an unknown value from a newer backend falls back to a default instead of breaking.
 */

export type AnnouncementVariant = "info" | "success" | "warning" | "critical" | "promo" | "neutral";
export type AnnouncementPlacement = "bar" | "modal";
export type AnnouncementTemplate =
  | "standard"
  | "discount"
  | "model_launch"
  | "model_update"
  | "feature_launch"
  | "maintenance";
export type DismissMode = "session" | "days" | "forever";
export type DisplayFrequency = "every_visit" | "once" | "daily" | "weekly" | "custom";

export type AnnouncementCta = {
  label: string;
  url: string;
  openInNewTab: boolean;
  external: boolean;
};

export type Announcement = {
  id: string;
  revision: number;
  placement: AnnouncementPlacement;
  variant: AnnouncementVariant;
  template: AnnouncementTemplate;
  title: string;
  message: string;
  icon: string | null;
  /** Optional tag beside the title; null/absent = no tag. */
  badge?: string | null;
  endAt: string | null;
  primaryCta: AnnouncementCta | null;
  secondaryCta: AnnouncementCta | null;
  couponCode: string | null;
  showCountdown: boolean;
  image: { url: string; alt: string } | null;
  dismissible: boolean;
  dismissMode: DismissMode;
  dismissDurationDays: number | null;
  frequency: DisplayFrequency;
  frequencyDays: number | null;
};

export type ActiveAnnouncementsResponse = {
  announcements: Announcement[];
  serverTime: string;
};
