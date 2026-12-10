// The Questions tab lists the questions and edits one at a time
"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaPencilAlt, FaPlus, FaTrash } from "react-icons/fa";
import QuizEditorTabs from "../Tabs";
import QuestionEditor from "./QuestionEditor";
import * as client from "../../../client";
import { type Question, type Quiz } from "../../../client";
import { isFacultyRole } from "../../../dates";
import { useAccountContext } from "../../../../../../account/AccountContext";
const typeLabels: { [key: string]: string } = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True/False",
  FILL_IN_BLANK: "Fill in the Blank",
};
export default function QuizQuestionsEditor() {
  const { cid, qid } = useParams();
  const courseId = String(cid);
  const quizId = String(qid);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const isFaculty = isFacultyRole(currentUser?.role);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newIds, setNewIds] = useState<string[]>([]);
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
  if (!quiz) return null;
  const total = quiz.questions.reduce((sum, q) => sum + q.points, 0);
  const saveQuiz = async (questions: Question[]) => {
    const saved = await client.updateQuiz({ ...quiz, questions });
    setQuiz(saved);
  };
  const addQuestion = () => {
    const question: Question = {
      _id: crypto.randomUUID(),
      title: `Question ${quiz.questions.length + 1}`,
      type: "MULTIPLE_CHOICE",
      points: 1,
      question: "",
      choices: [
        { _id: crypto.randomUUID(), text: "", correct: true },
        { _id: crypto.randomUUID(), text: "", correct: false },
      ],
      correctAnswer: true,
      answers: [""],
    };
    setQuiz({ ...quiz, questions: [...quiz.questions, question] });
    setNewIds([...newIds, question._id]);
  };
  const saveQuestion = async (question: Question) => {
    const questions = quiz.questions.map((q) => (q._id === question._id ? question : q));
    await saveQuiz(questions);
    setNewIds(newIds.filter((id) => id !== question._id));
    setEditingId(null);
  };
  const cancelQuestion = (questionId: string) => {
    if (newIds.includes(questionId)) {
      setQuiz({ ...quiz, questions: quiz.questions.filter((q) => q._id !== questionId) });
      setNewIds(newIds.filter((id) => id !== questionId));
    }
    setEditingId(null);
  };
  const deleteQuestion = async (questionId: string) => {
    await saveQuiz(quiz.questions.filter((q) => q._id !== questionId));
  };
  return (
    <div id="wd-quiz-questions-editor" className="max-w-3xl">
      <QuizEditorTabs courseId={courseId} quizId={quizId} />
      <p className="mb-3 text-right text-sm text-neutral-600">
        Points <b id="wd-questions-points">{total}</b>
      </p>
      {quiz.questions.length === 0 && (
        <p className="mb-3 text-neutral-600">No questions yet. Click New Question to add one.</p>
      )}
      {newIds.length > 0 && (
        <p className="mb-3 text-sm text-neutral-600">
          New questions are not saved until you click Update Question or Save.
        </p>
      )}
      <ul id="wd-question-list" className="m-0 list-none p-0">
        {quiz.questions.map((question, index) =>
          editingId === question._id ? (
            <li key={question._id}>
              <QuestionEditor
                question={question}
                onSave={saveQuestion}
                onCancel={() => cancelQuestion(question._id)}
              />
            </li>
          ) : (
            <li
              key={question._id}
              className="wd-question-preview mb-3 rounded border border-neutral-300 bg-white"
            >
              <div className="flex items-center justify-between border-b border-neutral-200 bg-neutral-100 px-3 py-2">
                <span className="font-semibold">
                  {index + 1}. {question.title}{" "}
                  <span className="text-sm font-normal text-neutral-600">
                    ({typeLabels[question.type]})
                  </span>
                </span>
                <span className="flex items-center gap-3 text-sm">
                  {question.points} pts
                  <FaPencilAlt
                    className="wd-edit-question cursor-pointer text-blue-600"
                    onClick={() => setEditingId(question._id)}
                    title="Edit"
                  />
                  <FaTrash
                    className="wd-delete-question cursor-pointer text-red-600"
                    onClick={() => deleteQuestion(question._id)}
                    title="Delete"
                  />
                </span>
              </div>
              <div className="px-3 py-2 text-sm">
                <div dangerouslySetInnerHTML={{ __html: question.question || "<i>No text yet</i>" }} />
                {question.type === "MULTIPLE_CHOICE" && (
                  <ul className="mt-2 list-disc ps-5">
                    {question.choices.map((choice) => (
                      <li key={choice._id} className={choice.correct ? "font-semibold text-green-700" : ""}>
                        {choice.text || <i>empty</i>}
                      </li>
                    ))}
                  </ul>
                )}
                {question.type === "TRUE_FALSE" && (
                  <p className="mt-2">Correct answer: {question.correctAnswer ? "True" : "False"}</p>
                )}
                {question.type === "FILL_IN_BLANK" && (
                  <p className="mt-2">Accepted answers: {question.answers.join(", ")}</p>
                )}
              </div>
            </li>
          ),
        )}
      </ul>
      <div className="my-3 text-center">
        <button
          type="button"
          id="wd-new-question"
          onClick={addQuestion}
          className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
        >
          <FaPlus /> New Question
        </button>
      </div>
      <hr className="my-4" />
      <div className="flex justify-end gap-2">
        <button
          type="button"
          id="wd-questions-cancel"
          onClick={() => router.push(`/courses/${courseId}/quizzes`)}
          className="rounded border border-neutral-300 bg-white px-4 py-2 text-sm"
        >
          Cancel
        </button>
        <button
          type="button"
          id="wd-questions-save"
          onClick={async () => {
            await saveQuiz(quiz.questions);
            router.push(`/courses/${courseId}/quizzes/${quizId}`);
          }}
          className="rounded bg-red-600 px-4 py-2 text-sm font-medium text-white"
        >
          Save
        </button>
      </div>
    </div>
  );
}
