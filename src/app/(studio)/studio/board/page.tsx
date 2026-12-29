"use client";

import { BoardHeader, BoardView, useBoardPage } from "@/features/board";

export default function StudioBoardPage() {
  const board = useBoardPage();
  if (!board) return null;
  return (
    <div className="min-h-screen flex flex-col bg-surface-0">
      <BoardHeader />
      <main className="flex flex-1 flex-col">
        <BoardView board={board} />
      </main>
    </div>
  );
}
