// Students take the quiz here and the server saves the attempt
"use client";
import { useParams } from "next/navigation";
import QuizTaker from "../QuizTaker";
export default function TakeQuiz() {
  const { cid, qid } = useParams();
  return <QuizTaker courseId={String(cid)} quizId={String(qid)} preview={false} />;
}
