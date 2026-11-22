// Quiz Preview lets faculty take the quiz without saving an attempt
"use client";
import { useParams } from "next/navigation";
import QuizTaker from "../QuizTaker";
export default function QuizPreview() {
  const { cid, qid } = useParams();
  return <QuizTaker courseId={String(cid)} quizId={String(qid)} preview />;
}
