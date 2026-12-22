"use client";

import dynamic from "next/dynamic";

const DragonflyScene = dynamic(() => import("./DragonflyScene"), { ssr: false });

export default function DragonflyBackground() {
  return <DragonflyScene />;
}

