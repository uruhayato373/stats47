import { TodoBoardView, type TodoQuery } from "@/components/todo/todo-board";

export const dynamic = "force-dynamic";
export const metadata = { title: "年間計画 — stats47 admin" };

/** 年間計画 (.claude/todo の annual 層)。層ごとの URL は components/todo/todo-board.tsx の LAYER_PATH */
export default async function Page({ searchParams }: { searchParams: Promise<TodoQuery> }) {
  return <TodoBoardView layer="annual" q={await searchParams} />;
}
