import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { routes } from "@/config/routes";

export function useSearchForm() {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = keyword.trim();
    if (value) router.push(routes.search(value));
  };

  return { keyword, setKeyword, onSubmit };
}
