// QuizTaker shows the questions, grades the answers, and shows the results
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import * as client from "../client";
import { type Answer, type Attempt, type Question, type Quiz } from "../client";
import { availability, formatDate } from "../dates";
import { useAccountContext } from "../../../../account/AccountContext";
type Graded = { answers: Answer[]; score: number; points: number; submittedAt?: string };
export default function QuizTaker({
  courseId,
  quizId,
  preview,
}: {
  courseId: string;
  quizId: string;
  preview: boolean;
}) {
  const { currentUser } = useAccountContext();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [result, setResult] = useState<Graded | null>(null);
  const [current, setCurrent] = useState(0);
  const [code, setCode] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const shuffle = (questions: Question[]) =>
    questions.map((q) => ({
      ...q,
      choices: [...q.choices].sort(() => Math.random() - 0.5),
    }));
  const fetchQuiz = async () => {
    const quiz: Quiz = await client.findQuizById(quizId);
    setQuiz({ ...quiz, questions: quiz.shuffleAnswers ? shuffle(quiz.questions) : quiz.questions });
    if (!preview && currentUser) {
      const attempts: Attempt[] = await client.findMyAttemptsForQuiz(quizId);
      setAttempts(attempts);
      if (attempts.length > 0) setResult(attempts[attempts.length - 1]);
    }
  };
  useEffect(() => {
    fetchQuiz();
  }, [quizId, currentUser]);
  if (!quiz) return null;
  const allowed = quiz.multipleAttempts ? quiz.howManyAttempts : 1;
  const attemptsLeft = allowed - attempts.length;
  const canRetake = preview || (attemptsLeft > 0 && availability(quiz) === "Available");
  const answerFor = (questionId: string) =>
    answers.find((a) => a.question === questionId)?.answer ?? "";
  const setAnswer = (questionId: string, answer: string) =>
    setAnswers([...answers.filter((a) => a.question !== questionId), { question: questionId, answer }]);
  const submit = async () => {
    try {
      const graded = preview
        ? await client.previewQuiz(quizId, answers)
        : await client.submitAttempt(quizId, answers);
      setResult(graded);
      if (!preview) setAttempts([...attempts, graded]);
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message ?? "Unable to submit the quiz");
    }
  };
  const startAgain = () => {
    setAnswers([]);
    setResult(null);
    setCurrent(0);
  };
  const answerText = (question: Question, answer: string) => {
    if (question.type === "MULTIPLE_CHOICE") {
      return question.choices.find((c) => c._id === answer)?.text ?? "No answer";
    }
    return answer || "No answer";
  };
  const correctText = (question: Question) => {
    if (question.type === "MULTIPLE_CHOICE") return question.choices.find((c) => c.correct)?.text;
    if (question.type === "TRUE_FALSE") return question.correctAnswer ? "True" : "False";
    return question.answers.join(", ");
  };
  const renderInputs = (question: Question) => (
    <div className="mt-2">
      {question.type === "MULTIPLE_CHOICE" &&
        question.choices.map((choice) => (
          <label key={choice._id} className="mb-1 flex items-center gap-2">
            <input
              type="radio"
              name={question._id}
              checked={answerFor(question._id) === choice._id}
              onChange={() => setAnswer(question._id, choice._id)}
            />
            {choice.text}
          </label>
        ))}
      {question.type === "TRUE_FALSE" &&
        ["true", "false"].map((value) => (
          <label key={value} className="mb-1 flex items-center gap-2">
            <input
              type="radio"
              name={question._id}
              checked={answerFor(question._id) === value}
              onChange={() => setAnswer(question._id, value)}
            />
            {value === "true" ? "True" : "False"}
          </label>
        ))}
      {question.type === "FILL_IN_BLANK" && (
        <input
          className="w-full max-w-sm rounded border border-neutral-300 px-3 py-1.5"
          placeholder="Your answer"
          value={answerFor(question._id)}
          onChange={(e) => setAnswer(question._id, e.target.value)}
        />
      )}
    </div>
  );
  const questionCard = (question: Question, index: number) => (
    <div key={question._id} className="wd-quiz-question mb-3 rounded border border-neutral-300 bg-white">
      <div className="flex justify-between border-b border-neutral-200 bg-neutral-100 px-3 py-2 font-semibold">
        <span>
          Question {index + 1}: {question.title}
        </span>
        <span className="text-sm font-normal">{question.points} pts</span>
      </div>
      <div className="px-3 py-2">
        <div dangerouslySetInnerHTML={{ __html: question.question }} />
        {renderInputs(question)}
      </div>
    </div>
  );
  if (!preview && !unlocked && quiz.accessCode && !result) {
    return (
      <div id="wd-quiz-access-code" className="max-w-sm">
        <h2 className="mb-3 text-2xl font-semibold">{quiz.title}</h2>
        <p className="mb-2">This quiz needs an access code.</p>
        <input
          className="mb-2 block w-full rounded border border-neutral-300 px-3 py-1.5"
          placeholder="Access code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        {errorMessage && <p className="mb-2 text-red-700">{errorMessage}</p>}
        <button
          type="button"
          className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white"
          onClick={() => {
            if (code === quiz.accessCode) {
              setUnlocked(true);
              setErrorMessage("");
            } else {
              setErrorMessage("That access code is not right.");
            }
          }}
        >
          Submit
        </button>
      </div>
    );
  }
  if (result) {
    return (
      <div id="wd-quiz-results" className="max-w-3xl">
        <h2 className="mb-1 text-2xl font-semibold">{quiz.title}</h2>
        <p id="wd-quiz-score" className="mb-3 text-lg">
          Score: <b>{result.score}</b> / {result.points}
          {result.submittedAt && (
            <span className="ms-2 text-sm text-neutral-600">
              submitted {formatDate(result.submittedAt)}
            </span>
          )}
        </p>
        {quiz.questions.map((question, index) => {
          const given = result.answers.find((a) => a.question === question._id);
          const correct = given?.correct ?? false;
          return (
            <div
              key={question._id}
              className={`wd-quiz-result mb-3 rounded border-2 bg-white ${
                correct ? "border-green-600" : "border-red-600"
              }`}
            >
              <div className="flex items-center justify-between border-b border-neutral-200 bg-neutral-100 px-3 py-2 font-semibold">
                <span className="flex items-center gap-2">
                  {correct ? (
                    <FaCheckCircle className="text-green-600" />
                  ) : (
                    <FaTimesCircle className="text-red-600" />
                  )}
                  Question {index + 1}: {question.title}
                </span>
                <span className="text-sm font-normal">
                  {correct ? question.points : 0} / {question.points} pts
                </span>
              </div>
              <div className="px-3 py-2 text-sm">
                <div dangerouslySetInnerHTML={{ __html: question.question }} />
                <p className="mt-2">
                  Your answer: <b>{answerText(question, given?.answer ?? "")}</b>
                </p>
                {!correct && quiz.showCorrectAnswers !== "Never" && (
                  <p className="text-green-700">Correct answer: {correctText(question)}</p>
                )}
              </div>
            </div>
          );
        })}
        <div className="flex gap-2">
          {canRetake && (
            <button
              type="button"
              id="wd-quiz-retake"
              onClick={startAgain}
              className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white"
            >
              {preview ? "Try Again" : "Take the Quiz Again"}
            </button>
          )}
          {preview && (
            <Link
              id="wd-quiz-edit-link"
              href={`/courses/${courseId}/quizzes/${quizId}/edit/questions`}
              className="rounded border border-neutral-300 bg-white px-4 py-2 text-sm text-neutral-900 no-underline"
            >
              Edit Quiz
            </Link>
          )}
          {!preview && (
            <Link
              href={`/courses/${courseId}/quizzes/${quizId}`}
              className="rounded border border-neutral-300 bg-white px-4 py-2 text-sm text-neutral-900 no-underline"
            >
              Back to Quiz
            </Link>
          )}
        </div>
        {!preview && (
          <p className="mt-2 text-sm text-neutral-600">
            Attempts left: {attemptsLeft > 0 ? attemptsLeft : 0} of {allowed}
          </p>
        )}
      </div>
    );
  }
  if (!canRetake) {
    return (
      <div id="wd-quiz-closed" className="max-w-3xl">
        <h2 className="mb-3 text-2xl font-semibold">{quiz.title}</h2>
        <p>This quiz is {availability(quiz).toLowerCase()} and cannot be taken right now.</p>
      </div>
    );
  }
  const questions = quiz.oneQuestionAtATime ? [quiz.questions[current]] : quiz.questions;
  const last = current === quiz.questions.length - 1;
  return (
    <div id="wd-quiz-taker" className="max-w-3xl">
      <h2 className="mb-1 text-2xl font-semibold">{quiz.title}</h2>
      {preview && (
        <p className="mb-2 rounded bg-red-100 px-3 py-2 text-sm text-red-800">
          This is a preview of the published version of the quiz
        </p>
      )}
      <p className="mb-3 text-sm text-neutral-600">
        {quiz.points} points | {quiz.questions.length} questions | {quiz.timeLimit} minutes
      </p>
      {errorMessage && <p className="mb-2 rounded bg-red-100 px-3 py-2 text-red-800">{errorMessage}</p>}
      {quiz.questions.length === 0 && <p>This quiz has no questions yet.</p>}
      {questions.map((question, index) =>
        question ? questionCard(question, quiz.oneQuestionAtATime ? current : index) : null,
      )}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {quiz.oneQuestionAtATime && !quiz.lockQuestionsAfterAnswering && current > 0 && (
            <button
              type="button"
              onClick={() => setCurrent(current - 1)}
              className="rounded border border-neutral-300 bg-white px-4 py-2 text-sm"
            >
              Previous
            </button>
          )}
          {quiz.oneQuestionAtATime && !last && quiz.questions.length > 0 && (
            <button
              type="button"
              id="wd-quiz-next"
              onClick={() => setCurrent(current + 1)}
              className="rounded border border-neutral-300 bg-white px-4 py-2 text-sm"
            >
              Next
            </button>
          )}
        </div>
        <div className="flex gap-2">
          {preview && (
            <Link
              href={`/courses/${courseId}/quizzes/${quizId}/edit/questions`}
              className="rounded border border-neutral-300 bg-white px-4 py-2 text-sm text-neutral-900 no-underline"
            >
              Edit Quiz
            </Link>
          )}
          {(!quiz.oneQuestionAtATime || last) && quiz.questions.length > 0 && (
            <button
              type="button"
              id="wd-quiz-submit"
              onClick={submit}
              className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white"
            >
              Submit Quiz
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
