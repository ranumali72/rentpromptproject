// Shared FAQ types used by AiGamesFaq. Page-specific content lives in its own data file
// (e.g. sayWhatYouSeeFaqData.ts).

export interface AiGamesFaqLink {
  label: string
  href: string
}

export interface AiGamesFaqItem {
  question: string
  answer: string
  links?: AiGamesFaqLink[]
}

