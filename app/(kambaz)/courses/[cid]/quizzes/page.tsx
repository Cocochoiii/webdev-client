// The Quizzes screen lists this course's quizzes with a row menu
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { FaBan, FaCheckCircle, FaPlus, FaRocket } from "react-icons/fa";
import { IoEllipsisVertical } from "react-icons/io5";
import * as client from "./client";
import { type Attempt, type Quiz } from "./client";
import { availability, formatDate, isFacultyRole } from "./dates";
import { useAccountContext } from "../../../account/AccountContext";
const sortOptions = [
  { value: "name", label: "By name" },
  { value: "due", label: "By due date" },
  { value: "available", label: "By available date" },
];
export default function Quizzes() {
  const { cid } = useParams();
  const courseId = String(cid);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const isFaculty = isFacultyRole(currentUser?.role);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [sortBy, setSortBy] = useState("name");
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const fetchQuizzes = async () => {
    try {
      const quizzes: Quiz[] = await client.findQuizzesForCourse(courseId);
      setQuizzes(isFaculty ? quizzes : quizzes.filter((q) => q.published));
      if (currentUser && !isFaculty) {
        setAttempts(await client.findMyAttempts());
      }
    } catch {
      setErrorMessage("Unable to load the quizzes. Is the server running?");
    }
  };
  useEffect(() => {
    fetchQuizzes();
  }, [courseId, currentUser]);
  const addQuiz = async () => {
    const quiz = await client.createQuizForCourse(courseId, { title: "New Quiz" });
    router.push(`/courses/${courseId}/quizzes/${quiz._id}/edit`);
  };
  const removeQuiz = async (quizId: string) => {
    await client.deleteQuiz(quizId);
    setQuizzes(quizzes.filter((q) => q._id !== quizId));
    setOpenMenu(null);
  };
  const togglePublished = async (quiz: Quiz) => {
    const saved = await client.updateQuiz({ ...quiz, published: !quiz.published });
    setQuizzes(quizzes.map((q) => (q._id === quiz._id ? saved : q)));
    setOpenMenu(null);
  };
  const lastScore = (quizId: string) => {
    const mine = attempts.filter((a) => a.quiz === quizId);
    if (mine.length === 0) return null;
    return mine[mine.length - 1];
  };
  const sorted = [...quizzes].sort((a, b) => {
    if (sortBy === "due") return (a.dueDate ?? "").localeCompare(b.dueDate ?? "");
    if (sortBy === "available") {
      return (a.availableDate ?? "").localeCompare(b.availableDate ?? "");
    }
    return a.title.localeCompare(b.title);
  });
  return (
    <div id="wd-quizzes">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <select
          id="wd-sort-quizzes"
          className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              Sort {option.label.toLowerCase()}
            </option>
          ))}
        </select>
        {isFaculty && (
          <button
            id="wd-add-quiz"
            type="button"
            className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
            onClick={addQuiz}
          >
            <FaPlus /> Quiz
          </button>
        )}
      </div>
      {errorMessage && (
        <p id="wd-quizzes-error" className="mb-3 rounded bg-red-100 px-3 py-2 text-red-800">
          {errorMessage}
        </p>
      )}
      <h3
        id="wd-quizzes-title"
        className="mb-3 rounded bg-neutral-200 p-3 text-lg"
      >
        Assignment Quizzes
      </h3>
      {quizzes.length === 0 && (
        <p id="wd-no-quizzes" className="text-neutral-600">
          {isFaculty
            ? "No quizzes yet. Click + Quiz to add one."
            : "No quizzes are available right now."}
        </p>
      )}
      <ul id="wd-quiz-list" className="m-0 list-none p-0">
        {sorted.map((quiz) => (
          <li
            key={quiz._id}
            className="wd-quiz-list-item relative mb-3 flex gap-3 border border-neutral-300 border-l-[3px] border-l-green-600 bg-white p-3"
          >
            <FaRocket className="mt-1 shrink-0 text-xl text-green-700" />
            <div className="min-w-0 flex-1">
              <Link
                href={`/courses/${courseId}/quizzes/${quiz._id}`}
                className="wd-quiz-link font-semibold text-neutral-900 no-underline"
              >
                {quiz.title}
              </Link>
              <div className="mt-1 text-sm text-neutral-600">
                <b>{availability(quiz)}</b> | <b>Due</b> {formatDate(quiz.dueDate)} |{" "}
                {quiz.points} pts | {quiz.questions.length} Questions
                {!isFaculty && lastScore(quiz._id) && (
                  <span className="wd-quiz-score">
                    {" "}| Score {lastScore(quiz._id)?.score} / {lastScore(quiz._id)?.points}
                  </span>
                )}
              </div>
            </div>
            <div className="flex shrink-0 items-start gap-2">
              {quiz.published ? (
                <FaCheckCircle
                  className={`wd-quiz-published mt-1 text-green-600 ${isFaculty ? "cursor-pointer" : ""}`}
                  onClick={() => isFaculty && togglePublished(quiz)}
                  title="Published"
                />
              ) : (
                <FaBan
                  className={`wd-quiz-unpublished mt-1 text-neutral-500 ${isFaculty ? "cursor-pointer" : ""}`}
                  onClick={() => isFaculty && togglePublished(quiz)}
                  title="Unpublished"
                />
              )}
              {isFaculty && (
                <IoEllipsisVertical
                  className="wd-quiz-menu mt-1 cursor-pointer text-xl"
                  onClick={() => setOpenMenu(openMenu === quiz._id ? null : quiz._id)}
                />
              )}
            </div>
            {openMenu === quiz._id && (
              <div className="wd-quiz-context-menu absolute top-10 right-3 z-10 w-40 rounded border border-neutral-300 bg-white py-1 text-sm shadow">
                <Link
                  href={`/courses/${courseId}/quizzes/${quiz._id}`}
                  className="block px-3 py-1.5 text-neutral-900 no-underline hover:bg-neutral-100"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  className="block w-full px-3 py-1.5 text-left hover:bg-neutral-100"
                  onClick={() => removeQuiz(quiz._id)}
                >
                  Delete
                </button>
                <button
                  type="button"
                  className="block w-full px-3 py-1.5 text-left hover:bg-neutral-100"
                  onClick={() => togglePublished(quiz)}
                >
                  {quiz.published ? "Unpublish" : "Publish"}
                </button>
                <hr className="my-1" />
                <span className="block px-3 py-1 text-xs text-neutral-500">Sort</span>
                {sortOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`block w-full px-3 py-1.5 text-left hover:bg-neutral-100 ${
                      sortBy === option.value ? "font-semibold" : ""
                    }`}
                    onClick={() => {
                      setSortBy(option.value);
                      setOpenMenu(null);
                    }}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
