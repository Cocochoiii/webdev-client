// The Assignments screen loads the assignments and lets faculty change them
"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaPlus, FaSearch } from "react-icons/fa";
import AssignmentItem from "./AssignmentItem";
import * as client from "./client";
import { type Assignment } from "./client";
import { isFacultyRole } from "../quizzes/dates";
import { useAccountContext } from "../../../account/AccountContext";
export default function Assignments() {
  const { cid } = useParams();
  const courseId = String(cid);
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const isFaculty = isFacultyRole(currentUser?.role);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const fetchAssignments = async () => {
    setLoading(true);
    try {
      const assignments = await client.findAssignmentsForCourse(courseId);
      setAssignments(assignments);
      setErrorMessage("");
    } catch {
      setErrorMessage("Unable to load the assignments. Is the server running?");
    }
    setLoading(false);
  };
  useEffect(() => {
    fetchAssignments();
  }, [courseId]);
  const deleteAssignment = async (assignmentId: string) => {
    try {
      await client.deleteAssignment(assignmentId);
      setAssignments(assignments.filter((a) => a._id !== assignmentId));
    } catch {
      setErrorMessage("The server did not delete that assignment. Try again.");
    }
  };
  return (
    <div id="wd-assignments">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="relative">
          <FaSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
          <input
            placeholder="Search for Assignments"
            id="wd-search-assignment"
            className="rounded border border-neutral-300 py-1.5 pr-3 pl-9 text-sm"
          />
        </div>
        {isFaculty && (
          <div className="flex gap-2">
            <button
              id="wd-add-assignment-group"
              type="button"
              className="inline-flex items-center gap-1 rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
            >
              <FaPlus /> Group
            </button>
            <button
              id="wd-add-assignment"
              type="button"
              className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
              onClick={() => router.push(`/courses/${courseId}/assignments/new`)}
            >
              <FaPlus /> Assignment
            </button>
          </div>
        )}
      </div>
      <h3
        id="wd-assignments-title"
        className="mb-3 flex items-center justify-between rounded bg-neutral-200 p-3 text-lg"
      >
        <span>ASSIGNMENTS 40% of Total</span>
        <button
          type="button"
          className="inline-flex items-center rounded border border-neutral-300 bg-white px-2 py-0.5 text-sm"
        >
          <FaPlus />
        </button>
      </h3>
      {errorMessage && (
        <p id="wd-assignments-error" className="mb-3 rounded bg-red-100 px-3 py-2 text-red-800">
          {errorMessage}
        </p>
      )}
      {loading && (
        <p id="wd-assignments-loading" className="mb-3 text-neutral-500">
          Loading assignments from the server...
        </p>
      )}
      <ul id="wd-assignment-list" className="m-0 list-none p-0">
        {assignments.map((assignment) => (
          <AssignmentItem
            key={assignment._id}
            cid={courseId}
            aid={assignment._id}
            title={assignment.title}
            details={`Multiple Modules | Not available until ${assignment.available} | Due ${assignment.due} | ${assignment.points} pts`}
            onDelete={() => setDeleteId(assignment._id)}
            canEdit={isFaculty}
          />
        ))}
      </ul>
      {deleteId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          id="wd-delete-assignment-dialog"
        >
          <div className="w-full max-w-md rounded-lg bg-white p-4 shadow-lg">
            <p className="mb-4">Are you sure you want to remove this assignment?</p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                id="wd-delete-assignment-no"
                className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
                onClick={() => setDeleteId(null)}
              >
                No
              </button>
              <button
                type="button"
                id="wd-delete-assignment-yes"
                className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
                onClick={() => {
                  deleteAssignment(deleteId);
                  setDeleteId(null);
                }}
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
