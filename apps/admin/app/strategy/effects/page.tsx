import { TodoBoardView, type TodoQuery } from "@/components/todo/todo-board";

export const dynamic = "force-dynamic";
export const metadata = { title: "効果の判定待ち — stats47 admin" };

/** 効果の判定待ち (improvements.md)。打った施策が効いたかを KPI ごとに見るので、戦略の領域に置く */
export default async function EffectsPage({ searchParams }: { searchParams: Promise<TodoQuery> }) {
  return <TodoBoardView layer="improvements" q={await searchParams} />;
}
