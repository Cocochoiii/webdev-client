// The Details tab edits every quiz setting and the dates
"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import QuizEditorTabs from "./Tabs";
import RichText from "../../RichText";
import * as client from "../../client";
import { type Quiz } from "../../client";
import { isFacultyRole } from "../../dates";
import { useAccountContext } from "../../../../../account/AccountContext";
const field = "mb-3 block w-full rounded border border-neutral-300 px-3 py-1.5";
const label = "mb-1 block text-sm font-medium";
export default function QuizDetailsEditor() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const isFaculty = isFacultyRole(currentUser?.role);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const fetchQuiz = async () => {
    if (!isFaculty) {
      router.push(`/courses/${courseId}/quizzes`);
      return;
    }
    setQuiz(await client.findQuizById(quizId));
  };
  useEffect(() => {
    fetchQuiz();
  }, [quizId, currentUser]);
  const save = async (publish: boolean) => {
    if (!quiz) return;
    await client.updateQuiz({ ...quiz, published: publish ? true : quiz.published });
    if (publish) {
      router.push(`/courses/${courseId}/quizzes`);
    } else {
      router.push(`/courses/${courseId}/quizzes/${quizId}`);
    }
  };
  if (!quiz) return null;
  const yesNoSelect = (
    id: string,
    value: boolean,
    text: string,
    onChange: (next: boolean) => void,
  ) => (
    <div>
      <label htmlFor={id} className={label}>
        {text}
      </label>
      <select
        id={id}
        className={`${field} bg-white`}
        value={value ? "yes" : "no"}
        onChange={(e) => onChange(e.target.value === "yes")}
      >
        <option value="yes">Yes</option>
        <option value="no">No</option>
      </select>
    </div>
  );
  return (
    <div id="wd-quiz-editor" className="max-w-2xl">
      <QuizEditorTabs courseId={courseId} quizId={quizId} />
      <input
        id="wd-quiz-title"
        className={field}
        value={quiz.title}
        onChange={(e) => setQuiz({ ...quiz, title: e.target.value })}
      />
      <label className={label}>Quiz Instructions</label>
      <RichText
        id="wd-quiz-description"
        value={quiz.description}
        onChange={(description) => setQuiz({ ...quiz, description })}
      />
      <div className="grid gap-x-4 sm:grid-cols-2">
        <div>
          <label htmlFor="wd-quiz-type" className={label}>
            Quiz Type
          </label>
          <select
            id="wd-quiz-type"
            className={`${field} bg-white`}
            value={quiz.quizType}
            onChange={(e) => setQuiz({ ...quiz, quizType: e.target.value })}
          >
            <option value="GRADED_QUIZ">Graded Quiz</option>
            <option value="PRACTICE_QUIZ">Practice Quiz</option>
            <option value="GRADED_SURVEY">Graded Survey</option>
            <option value="UNGRADED_SURVEY">Ungraded Survey</option>
          </select>
        </div>
        <div>
          <label htmlFor="wd-quiz-group" className={label}>
            Assignment Group
          </label>
          <select
            id="wd-quiz-group"
            className={`${field} bg-white`}
            value={quiz.assignmentGroup}
            onChange={(e) => setQuiz({ ...quiz, assignmentGroup: e.target.value })}
          >
            <option value="QUIZZES">Quizzes</option>
            <option value="EXAMS">Exams</option>
            <option value="ASSIGNMENTS">Assignments</option>
            <option value="PROJECT">Project</option>
          </select>
        </div>
        <div>
          <label htmlFor="wd-quiz-points" className={label}>
            Points
          </label>
          <input id="wd-quiz-points" className={`${field} bg-neutral-100`} value={quiz.points} readOnly />
        </div>
        <div>
          <label htmlFor="wd-quiz-time-limit" className={label}>
            Time Limit (Minutes)
          </label>
          <input
            id="wd-quiz-time-limit"
            type="number"
            className={field}
            value={quiz.timeLimit}
            onChange={(e) => setQuiz({ ...quiz, timeLimit: parseInt(e.target.value) || 0 })}
          />
        </div>
        {yesNoSelect("wd-quiz-shuffle", quiz.shuffleAnswers, "Shuffle Answers", (next) =>
          setQuiz({ ...quiz, shuffleAnswers: next }),
        )}
        {yesNoSelect("wd-quiz-multiple-attempts", quiz.multipleAttempts, "Multiple Attempts", (next) =>
          setQuiz({ ...quiz, multipleAttempts: next }),
        )}
        {quiz.multipleAttempts && (
          <div>
            <label htmlFor="wd-quiz-how-many-attempts" className={label}>
              How Many Attempts
            </label>
            <input
              id="wd-quiz-how-many-attempts"
              type="number"
              min={1}
              className={field}
              value={quiz.howManyAttempts}
              onChange={(e) =>
                setQuiz({ ...quiz, howManyAttempts: parseInt(e.target.value) || 1 })
              }
            />
          </div>
        )}
        <div>
          <label htmlFor="wd-quiz-show-correct" className={label}>
            Show Correct Answers
          </label>
          <select
            id="wd-quiz-show-correct"
            className={`${field} bg-white`}
            value={quiz.showCorrectAnswers}
            onChange={(e) => setQuiz({ ...quiz, showCorrectAnswers: e.target.value })}
          >
            <option value="Immediately">Immediately</option>
            <option value="After Due Date">After Due Date</option>
            <option value="Never">Never</option>
          </select>
        </div>
        <div>
          <label htmlFor="wd-quiz-access-code" className={label}>
            Access Code
          </label>
          <input
            id="wd-quiz-access-code"
            className={field}
            value={quiz.accessCode}
            onChange={(e) => setQuiz({ ...quiz, accessCode: e.target.value })}
          />
        </div>
        {yesNoSelect("wd-quiz-one-question", quiz.oneQuestionAtATime, "One Question at a Time", (next) =>
          setQuiz({ ...quiz, oneQuestionAtATime: next }),
        )}
        {yesNoSelect("wd-quiz-webcam", quiz.webcamRequired, "Webcam Required", (next) =>
          setQuiz({ ...quiz, webcamRequired: next }),
        )}
        {yesNoSelect("wd-quiz-lock", quiz.lockQuestionsAfterAnswering, "Lock Questions After Answering", (next) =>
          setQuiz({ ...quiz, lockQuestionsAfterAnswering: next }),
        )}
      </div>
      <div className="mb-4 rounded border border-neutral-300 p-3">
        <label htmlFor="wd-quiz-due" className={label}>
          Due
        </label>
        <input
          id="wd-quiz-due"
          type="date"
          className={field}
          value={quiz.dueDate ?? ""}
          onChange={(e) => setQuiz({ ...quiz, dueDate: e.target.value })}
        />
        <div className="flex gap-3">
          <div className="min-w-0 flex-1">
            <label htmlFor="wd-quiz-available" className={label}>
              Available from
            </label>
            <input
              id="wd-quiz-available"
              type="date"
              className={field}
              value={quiz.availableDate ?? ""}
              onChange={(e) => setQuiz({ ...quiz, availableDate: e.target.value })}
            />
          </div>
          <div className="min-w-0 flex-1">
            <label htmlFor="wd-quiz-until" className={label}>
              Until
            </label>
            <input
              id="wd-quiz-until"
              type="date"
              className={field}
              value={quiz.untilDate ?? ""}
              onChange={(e) => setQuiz({ ...quiz, untilDate: e.target.value })}
            />
          </div>
        </div>
      </div>
      <hr className="my-4" />
      <div className="flex justify-end gap-2">
        <button
          type="button"
          id="wd-quiz-cancel"
          onClick={() => router.push(`/courses/${courseId}/quizzes`)}
          className="rounded border border-neutral-300 bg-white px-4 py-2 text-sm"
        >
          Cancel
        </button>
        <button
          type="button"
          id="wd-quiz-save-publish"
          onClick={() => save(true)}
          className="rounded border border-neutral-300 bg-white px-4 py-2 text-sm"
        >
          Save and Publish
        </button>
        <button
          type="button"
          id="wd-quiz-save"
          onClick={() => save(false)}
          className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white"
        >
          Save
        </button>
      </div>
    </div>
  );
}
