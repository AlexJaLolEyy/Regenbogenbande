"use client";

import { Activity } from "react";

export function AnalyticsTabPanels({
  tab,
  me,
  group,
}: {
  tab: "me" | "group";
  me: React.ReactNode;
  group: React.ReactNode;
}) {
  return (
    <>
      <Activity mode={tab === "me" ? "visible" : "hidden"}>{me}</Activity>
      <Activity mode={tab === "group" ? "visible" : "hidden"}>{group}</Activity>
    </>
  );
}