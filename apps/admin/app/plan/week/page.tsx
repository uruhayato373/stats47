import { TodoBoardView, type TodoQuery } from "@/components/todo/todo-board";

export const dynamic = "force-dynamic";
export const metadata = { title: "今週の計画 — stats47 admin" };

/** 今週の計画 (.claude/todo の weekly 層)。層ごとの URL は components/todo/todo-board.tsx の LAYER_PATH */
export default async function Page({ searchParams }: { searchParams: Promise<TodoQuery> }) {
  return <TodoBoardView layer="weekly" q={await searchParams} />;
}
