// The two editor tabs switch between quiz details and quiz questions
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
export default function QuizEditorTabs({
  courseId,
  quizId,
}: {
  courseId: string;
  quizId: string;
}) {
  const pathname = usePathname() ?? "";
  const base = `/courses/${courseId}/quizzes/${quizId}/edit`;
  const tabs = [
    { href: base, label: "Details", active: pathname === base },
    { href: `${base}/questions`, label: "Questions", active: pathname.endsWith("/questions") },
  ];
  return (
    <div id="wd-quiz-editor-tabs" className="mb-4 flex border-b border-neutral-300">
      {tabs.map((tab) => (
        <Link
          key={tab.label}
          href={tab.href}
          className={`-mb-px border px-4 py-2 text-sm no-underline ${
            tab.active
              ? "rounded-t border-neutral-300 border-b-white bg-white text-neutral-900"
              : "border-transparent text-red-600"
          }`}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
