import { Suspense } from "react";
import { Metadata } from "next";
import { fetchNotes } from "@/lib/api/serverApi";
import NotesClient from "./Notes.client";
import { QUERY_KEY_NOTES, BASE_URL } from "@/constants";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";

interface NoteFilterProps {
  params: Promise<{ slug: string[] }>;
}

export async function generateMetadata({
  params,
}: NoteFilterProps): Promise<Metadata> {
  const { slug } = await params;
  const tag = slug[0];
  const isAll = tag.toLowerCase() === "all";
  const title = isAll ? "All notes" : `${tag} notes`;
  const description = isAll ? "All notes" : `All ${tag} notes`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${BASE_URL}notes/filter/${tag}`,
      images: [
        {
          url: "https://ac.goit.global/fullstack/react/notehub-og-meta.jpg",
          width: 1200,
          height: 630,
          alt: "Note Hub Logo",
        },
      ],
    },
  };
}

async function NotesData({ params }: NoteFilterProps) {
  const queryClient = new QueryClient();
  const { slug } = await params;
  const tag = slug[0].toLowerCase() === "all" ? undefined : slug[0];

  await queryClient.prefetchQuery({
    queryKey: [QUERY_KEY_NOTES, "", 1, tag],
    queryFn: () => fetchNotes("", 1, tag),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NotesClient tag={tag} />
    </HydrationBoundary>
  );
}

export default function NotesPage({ params }: NoteFilterProps) {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <NotesData params={params} />
    </Suspense>
  );
}
