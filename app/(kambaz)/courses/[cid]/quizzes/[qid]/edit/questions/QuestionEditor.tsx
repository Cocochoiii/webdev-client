// One question in edit mode with the fields for its question type
"use client";
import { useState } from "react";
import { FaPlus, FaTrash } from "react-icons/fa";
import RichText from "../../../RichText";
import { type Choice, type Question } from "../../../client";
const field = "mb-2 block w-full rounded border border-neutral-300 px-3 py-1.5";
const newId = () => `${Date.now()}-${Math.floor(Math.random() * 1000)}`;
export default function QuestionEditor({
  question,
  onSave,
  onCancel,
}: {
  question: Question;
  onSave: (question: Question) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<Question>(question);
  const setChoice = (choice: Choice) =>
    setDraft({ ...draft, choices: draft.choices.map((c) => (c._id === choice._id ? choice : c)) });
  const markCorrect = (choiceId: string) =>
    setDraft({
      ...draft,
      choices: draft.choices.map((c) => ({ ...c, correct: c._id === choiceId })),
    });
  const addChoice = () =>
    setDraft({
      ...draft,
      choices: [...draft.choices, { _id: newId(), text: "", correct: draft.choices.length === 0 }],
    });
  const removeChoice = (choiceId: string) =>
    setDraft({ ...draft, choices: draft.choices.filter((c) => c._id !== choiceId) });
  const setAnswer = (index: number, text: string) =>
    setDraft({ ...draft, answers: draft.answers.map((a, i) => (i === index ? text : a)) });
  const addAnswer = () => setDraft({ ...draft, answers: [...draft.answers, ""] });
  const removeAnswer = (index: number) =>
    setDraft({ ...draft, answers: draft.answers.filter((a, i) => i !== index) });
  return (
    <div className="wd-question-editor mb-4 rounded border border-neutral-300 bg-neutral-50 p-3">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <input
          className="wd-question-title flex-1 rounded border border-neutral-300 px-3 py-1.5"
          placeholder="Question title"
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
        />
        <select
          className="wd-question-type rounded border border-neutral-300 bg-white px-3 py-1.5"
          value={draft.type}
          onChange={(e) => setDraft({ ...draft, type: e.target.value as Question["type"] })}
        >
          <option value="MULTIPLE_CHOICE">Multiple Choice</option>
          <option value="TRUE_FALSE">True/False</option>
          <option value="FILL_IN_BLANK">Fill in the Blank</option>
        </select>
        <label className="flex items-center gap-1 text-sm">
          pts:
          <input
            type="number"
            min={0}
            className="wd-question-points w-20 rounded border border-neutral-300 px-2 py-1.5"
            value={draft.points}
            onChange={(e) => setDraft({ ...draft, points: parseInt(e.target.value) || 0 })}
          />
        </label>
      </div>
      <p className="mb-1 text-sm text-neutral-600">
        {draft.type === "MULTIPLE_CHOICE" &&
          "Enter your question and multiple answers, then select the one correct answer."}
        {draft.type === "TRUE_FALSE" &&
          "Enter your question text, then select if True or False is the correct answer."}
        {draft.type === "FILL_IN_BLANK" &&
          "Enter your question text, then define all possible correct answers for the blank."}
      </p>
      <label className="mb-1 block text-sm font-medium">Question:</label>
      <RichText
        id={`wd-question-text-${draft._id}`}
        value={draft.question}
        onChange={(question) => setDraft({ ...draft, question })}
      />
      <label className="mb-1 block text-sm font-medium">Answers:</label>
      {draft.type === "MULTIPLE_CHOICE" && (
        <div className="wd-choices mb-2">
          {draft.choices.map((choice) => (
            <div key={choice._id} className="mb-2 flex items-center gap-2">
              <input
                type="radio"
                name={`correct-${draft._id}`}
                checked={choice.correct}
                onChange={() => markCorrect(choice._id)}
                title="Correct answer"
              />
              <input
                className="flex-1 rounded border border-neutral-300 px-3 py-1.5"
                placeholder="Possible answer"
                value={choice.text}
                onChange={(e) => setChoice({ ...choice, text: e.target.value })}
              />
              <FaTrash
                className="cursor-pointer text-red-600"
                onClick={() => removeChoice(choice._id)}
                title="Remove choice"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={addChoice}
            className="inline-flex items-center gap-1 text-sm text-red-600"
          >
            <FaPlus /> Add Another Answer
          </button>
        </div>
      )}
      {draft.type === "TRUE_FALSE" && (
        <div className="wd-true-false mb-2 flex gap-4">
          <label className="flex items-center gap-1">
            <input
              type="radio"
              name={`tf-${draft._id}`}
              checked={draft.correctAnswer}
              onChange={() => setDraft({ ...draft, correctAnswer: true })}
            />
            True
          </label>
          <label className="flex items-center gap-1">
            <input
              type="radio"
              name={`tf-${draft._id}`}
              checked={!draft.correctAnswer}
              onChange={() => setDraft({ ...draft, correctAnswer: false })}
            />
            False
          </label>
        </div>
      )}
      {draft.type === "FILL_IN_BLANK" && (
        <div className="wd-blanks mb-2">
          {draft.answers.map((answer, index) => (
            <div key={index} className="mb-2 flex items-center gap-2">
              <input
                className={`${field} mb-0 flex-1`}
                placeholder="Possible correct answer"
                value={answer}
                onChange={(e) => setAnswer(index, e.target.value)}
              />
              <FaTrash
                className="cursor-pointer text-red-600"
                onClick={() => removeAnswer(index)}
                title="Remove answer"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={addAnswer}
            className="inline-flex items-center gap-1 text-sm text-red-600"
          >
            <FaPlus /> Add Another Answer
          </button>
        </div>
      )}
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="wd-question-cancel rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => onSave(draft)}
          className="wd-question-save rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
        >
          Update Question
        </button>
      </div>
    </div>
  );
}
