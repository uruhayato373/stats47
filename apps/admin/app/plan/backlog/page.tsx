import { TodoBoardView, type TodoQuery } from "@/components/todo/todo-board";

export const dynamic = "force-dynamic";
export const metadata = { title: "やること（未着手） — stats47 admin" };

/** やること（未着手） (.claude/todo の backlog 層)。層ごとの URL は components/todo/todo-board.tsx の LAYER_PATH */
export default async function Page({ searchParams }: { searchParams: Promise<TodoQuery> }) {
  return <TodoBoardView layer="backlog" q={await searchParams} />;
}
