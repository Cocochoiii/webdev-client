// Quiz Preview lets faculty take the quiz without saving an attempt
"use client";
import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import QuizTaker from "../QuizTaker";
import { isFacultyRole } from "../../dates";
import { useAccountContext } from "../../../../../account/AccountContext";
export default function QuizPreview() {
  const { cid, qid } = useParams();
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const isFaculty = isFacultyRole(currentUser?.role);
  useEffect(() => {
    if (!isFaculty) {
      router.push(`/courses/${cid}/quizzes`);
    }
  }, [currentUser]);
  if (!isFaculty) return null;
  return <QuizTaker courseId={String(cid)} quizId={String(qid)} preview />;
}
