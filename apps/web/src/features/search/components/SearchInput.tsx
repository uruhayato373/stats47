"use client";

import { useCallback, useState } from "react";

import { Button } from "@stats47/components/atoms/ui/button";
import { Input } from "@stats47/components/atoms/ui/input";
import { Search, X } from "lucide-react";

interface SearchInputProps {
    onSearch: (query: string) => void;
    placeholder?: string;
    defaultValue?: string;
}

/**
 * 検索入力コンポーネント
 */
export function SearchInput({
    onSearch,
    placeholder = "検索...",
    defaultValue = "",
}: SearchInputProps) {
    const [value, setValue] = useState(defaultValue);

    const handleSubmit = useCallback(
        (e: React.FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            // 画面の起動前に打った文字は state に入らないので、入力欄の実際の値を読む
            onSearch(String(new FormData(e.currentTarget).get("q") ?? "").trim());
        },
        [onSearch]
    );

    const handleClear = useCallback(() => {
        setValue("");
        onSearch("");
    }, [onSearch]);

    return (
        // action と name: 画面の起動前に送信しても、ブラウザの通常の送信で検索結果へ進む
        <form action="/search" method="get" onSubmit={handleSubmit} className="relative">
            <div className="relative flex items-center">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                    type="text"
                    name="q"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder={placeholder}
                    className="h-12! pl-10! pr-24!"
                />
                {value && (
                    <button
                        type="button"
                        aria-label="検索語を消す"
                        onClick={handleClear}
                        className="absolute right-20 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
                    >
                        <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                )}
                <Button type="submit" className="absolute right-1 top-1 bottom-1">
                    検索
                </Button>
            </div>
        </form>
    );
}
