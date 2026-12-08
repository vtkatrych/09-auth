"use client";
import NoteList from "@/components/NoteList/NoteList";
import Pagination from "@/components/Pagination/Pagination";
import SearchBox from "@/components/SearchBox/SearchBox";
import css from "./Notes.module.css";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { useState } from "react";
import { useDebounce } from "use-debounce";
import Link from "next/link";

import { fetchNotes } from "@/lib/api/clientApi";
import { QUERY_KEY_NOTES } from "@/constants";

interface NotesClientProps {
  tag?: string;
}

const App = ({ tag }: NotesClientProps) => {
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 1000);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const { data, error, isLoading, isSuccess, isError } = useQuery({
    queryFn: () => fetchNotes(debouncedSearch, currentPage, tag),
    queryKey: [QUERY_KEY_NOTES, debouncedSearch, currentPage, tag],
    placeholderData: keepPreviousData,
  });

  const handleSearch = (search: string) => {
    setCurrentPage(1);
    setSearch(search);
  };

  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox search={search} onSearch={handleSearch}></SearchBox>
        {isSuccess && data.totalPages > 1 && (
          <Pagination
            totalPages={data.totalPages}
            currentPage={currentPage}
            onPageChange={setCurrentPage}
          />
        )}
        <Link href="/notes/action/create" className={css.button}>
          Create note +
        </Link>
      </header>
      {isLoading && <p className={css.loading}>Loading...</p>}
      {isError && <p className={css.error}>{error.message}</p>}
      {isSuccess && <NoteList notes={data.notes} />}
    </div>
  );
};

export default App;
