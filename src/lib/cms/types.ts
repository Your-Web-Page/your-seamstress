/** A type title from the project-types collection. */
export type ProjectType = string;
/** A category title from the post-categories collection. */
export type PostCategory = string;

export interface PostCategoryEntry {
  id: string;
  title: string;
  slug: string;
}

export type MediaImageSize = 'square' | 'large' | 'og';

export interface MediaImageVariant {
  url?: string | null;
  width?: number | null;
  height?: number | null;
}

export interface MediaAsset {
  url: string;
  alt: string;
  sizes?: Partial<Record<MediaImageSize, MediaImageVariant>>;
}

export interface Service {
  id: string;
  slug: string;
  title: string;
  image: MediaAsset | null;
  short: string;
  intro: string;
  /** Same copy as `intro`, kept as Lexical for rich rendering. */
  introContent?: unknown;
  overview: string[];
  included: string[];
  forWho: string[];
  steps: { title: string; description: string }[];
  content?: unknown | null;
  meta?: { title?: string | null; description?: string | null; image?: MediaAsset | null };
  updatedAt?: string;
}

export interface Project {
  id: string;
  slug: string;
  title: string;
  type: ProjectType;
  tags: string[];
  image: MediaAsset | null;
  role: string;
  summary: string;
  summaryContent?: unknown;
  challenge: string;
  challengeContent?: unknown;
  approach: string;
  approachContent?: unknown;
  outcomes: string[];
  meta?: { title?: string | null; description?: string | null; image?: MediaAsset | null };
  updatedAt?: string;
}

export interface PostSection {
  heading?: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface PostAuthor {
  name: string;
}

export interface PostEntry {
  id: string;
  slug: string;
  title: string;
  author?: PostAuthor;
  image: MediaAsset | null;
  excerpt: string;
  category: PostCategory;
  tags: string[];
  sections?: PostSection[];
  publishDate: string;
  isoDate: string;
  readTime: number;
  content?: unknown;
  meta?: { title?: string | null; description?: string | null; image?: MediaAsset | null };
  updatedAt?: string;
}

export interface FaqItem {
  id: string;
  /** The FAQ document id, used when a page block selects specific questions. */
  docId: string;
  question: string;
  answer: string;
  /** Same answer as `answer`, kept as Lexical for rich rendering. */
  answerContent?: unknown;
  featuredOnHome?: boolean;
}

export interface FaqGroup {
  title: string;
  items: FaqItem[];
}

export interface TestimonialSource {
  id: string;
  name: string;
  sortOrder: number;
}

export interface Testimonial {
  id: string;
  /** The testimonial document id, used when a page block selects specific quotes. */
  docId: string;
  quote: string;
  authorName: string;
  source: TestimonialSource | null;
  location: string;
  approved: boolean;
}
