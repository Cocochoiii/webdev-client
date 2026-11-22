// Quiz Details sums up one quiz and offers Preview, Edit, or Start
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import * as client from "../client";
import { type Attempt, type Quiz } from "../client";
import { availability, formatDate, isFacultyRole } from "../dates";
import { useAccountContext } from "../../../../account/AccountContext";
const labels: { [key: string]: string } = {
  GRADED_QUIZ: "Graded Quiz",
  PRACTICE_QUIZ: "Practice Quiz",
  GRADED_SURVEY: "Graded Survey",
  UNGRADED_SURVEY: "Ungraded Survey",
  QUIZZES: "Quizzes",
  EXAMS: "Exams",
  ASSIGNMENTS: "Assignments",
  PROJECT: "Project",
};
const yesNo = (value: boolean) => (value ? "Yes" : "No");
export default function QuizDetails() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const { currentUser } = useAccountContext();
  const isFaculty = isFacultyRole(currentUser?.role);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const fetchQuiz = async () => {
    setQuiz(await client.findQuizById(quizId));
    if (currentUser && !isFaculty) {
      setAttempts(await client.findMyAttemptsForQuiz(quizId));
    }
  };
  useEffect(() => {
    fetchQuiz();
  }, [quizId, currentUser]);
  if (!quiz) return null;
  const allowed = quiz.multipleAttempts ? quiz.howManyAttempts : 1;
  const attemptsLeft = allowed - attempts.length;
  const lastAttempt = attempts[attempts.length - 1];
  const open = availability(quiz) === "Available";
  const rows = [
    ["Quiz Type", labels[quiz.quizType]],
    ["Points", String(quiz.points)],
    ["Assignment Group", labels[quiz.assignmentGroup]],
    ["Shuffle Answers", yesNo(quiz.shuffleAnswers)],
    ["Time Limit", `${quiz.timeLimit} Minutes`],
    ["Multiple Attempts", yesNo(quiz.multipleAttempts)],
    ["How Many Attempts", String(allowed)],
    ["Show Correct Answers", quiz.showCorrectAnswers],
    ["Access Code", quiz.accessCode || "None"],
    ["One Question at a Time", yesNo(quiz.oneQuestionAtATime)],
    ["Webcam Required", yesNo(quiz.webcamRequired)],
    ["Lock Questions After Answering", yesNo(quiz.lockQuestionsAfterAnswering)],
  ];
  return (
    <div id="wd-quiz-details" className="max-w-3xl">
      {isFaculty && (
        <div className="mb-3 flex justify-center gap-2">
          <Link
            id="wd-quiz-preview"
            href={`/courses/${courseId}/quizzes/${quizId}/preview`}
            className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-900 no-underline"
          >
            Preview
          </Link>
          <Link
            id="wd-quiz-edit"
            href={`/courses/${courseId}/quizzes/${quizId}/edit`}
            className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm text-neutral-900 no-underline"
          >
            Edit
          </Link>
        </div>
      )}
      <hr />
      <h2 id="wd-quiz-title" className="my-3 text-2xl font-semibold">
        {quiz.title}
      </h2>
      {quiz.description && (
        <div
          id="wd-quiz-description"
          className="mb-3 text-neutral-700"
          dangerouslySetInnerHTML={{ __html: quiz.description }}
        />
      )}
      {isFaculty && (
        <table id="wd-quiz-properties" className="mb-4 text-sm">
          <tbody>
            {rows.map(([label, value]) => (
              <tr key={label}>
                <td className="py-1 pr-4 text-right font-semibold">{label}</td>
                <td className="py-1">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <table id="wd-quiz-dates" className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-neutral-300">
            <th className="p-2 text-left">Due</th>
            <th className="p-2 text-left">Available from</th>
            <th className="p-2 text-left">Until</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="p-2">{formatDate(quiz.dueDate)}</td>
            <td className="p-2">{formatDate(quiz.availableDate)}</td>
            <td className="p-2">{formatDate(quiz.untilDate)}</td>
          </tr>
        </tbody>
      </table>
      {!isFaculty && (
        <div id="wd-quiz-student" className="mt-4 rounded border border-neutral-300 p-3">
          <p className="mb-1">
            {quiz.points} points | {quiz.questions.length} questions |{" "}
            {quiz.timeLimit} minutes | <b>{availability(quiz)}</b>
          </p>
          {lastAttempt && (
            <p id="wd-quiz-last-score" className="mb-1">
              Last attempt: {lastAttempt.score} / {lastAttempt.points} on{" "}
              {formatDate(lastAttempt.submittedAt)}
            </p>
          )}
          <p className="mb-3 text-sm text-neutral-600">
            Attempts left: {attemptsLeft > 0 ? attemptsLeft : 0} of {allowed}
          </p>
          <Link
            id="wd-start-quiz"
            href={`/courses/${courseId}/quizzes/${quizId}/take`}
            className={`rounded px-4 py-2 text-sm font-medium text-white no-underline ${
              open ? "bg-red-600" : "bg-neutral-400"
            }`}
          >
            {attemptsLeft > 0 && open ? "Start Quiz" : "View Last Attempt"}
          </Link>
        </div>
      )}
    </div>
  );
}
