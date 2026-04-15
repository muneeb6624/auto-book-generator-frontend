export type TriStatus = "yes" | "no" | "no_notes_needed";

export type Book = {
  id: string;
  title: string;
  notes_on_outline_before: string | null;
  outline: string | null;
  notes_on_outline_after: string | null;
  status_outline_notes: TriStatus | null;
  outline_status: string;
  final_review_notes: string | null;
  final_review_notes_status: TriStatus | null;
  book_output_status: string;
  created_at: string;
  updated_at: string;
};

export type Chapter = {
  id: string;
  book_id: string;
  chapter_index: number;
  title: string;
  status: string;
  chapter_notes_status: TriStatus | null;
  summary: string | null;
  body: string | null;
  chapter_notes: string | null;
  updated_at: string;
};

export type BookListItem = Pick<
  Book,
  "id" | "title" | "outline_status" | "book_output_status" | "created_at" | "updated_at"
>;
