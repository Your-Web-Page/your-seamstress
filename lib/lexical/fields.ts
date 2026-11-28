/** Editorial page-builder fields that use Lexical and the macro editor. */
export const PAGE_RICH_TEXT_FIELDS = new Set([
  'content',
  'eyebrow',
  'title',
  'highlight',
  'lead',
  'heading',
  'notice',
  'text',
  'description',
  'feedback',
  'reviewedNote',
  'commitmentLabel',
  'commitmentHeading',
  'featuresLabel',
  'featuresHeading',
  'limitationsLabel',
  'limitationsHeading',
  'feedbackLabel',
  'feedbackHeading',
  'reviewedLabel',
  'address',
]);

/** A single text row inside a repeatable list, such as a fact or service bullet. */
export const TEXT_ROW_FIELDS = new Set(['text']);

/** Service step headings and copy. */
export const STEP_RICH_TEXT_FIELDS = new Set(['title', 'description']);
