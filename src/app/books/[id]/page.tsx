import { BookWorkspace } from "@/components/book/BookWorkspace";

type Props = { params: Promise<{ id: string }> };

export default async function BookPage({ params }: Props) {
  const { id } = await params;
  return <BookWorkspace bookId={id} />;
}
