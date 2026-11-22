// Every quiz and attempt request to the server goes through this file
import axios from "axios";
const axiosWithCredentials = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const QUIZZES_API = `${HTTP_SERVER}/api/quizzes`;
const USERS_API = `${HTTP_SERVER}/api/users`;
export type Choice = { _id: string; text: string; correct: boolean };
export type Question = {
  _id: string;
  title: string;
  type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "FILL_IN_BLANK";
  points: number;
  question: string;
  choices: Choice[];
  correctAnswer: boolean;
  answers: string[];
};
export type Quiz = {
  _id: string;
  title: string;
  description: string;
  course: string;
  published: boolean;
  quizType: string;
  points: number;
  assignmentGroup: string;
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: string;
  accessCode: string;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  dueDate: string;
  availableDate: string;
  untilDate: string;
  questions: Question[];
};
export type Answer = { question: string; answer: string; correct?: boolean };
export type Attempt = {
  _id: string;
  quiz: string;
  user: string;
  attempt: number;
  score: number;
  points: number;
  answers: Answer[];
  submittedAt: string;
};
export const findQuizzesForCourse = async (courseId: string) => {
  const { data } = await axios.get(`${COURSES_API}/${courseId}/quizzes`);
  return data;
};
export const findQuizById = async (quizId: string) => {
  const { data } = await axios.get(`${QUIZZES_API}/${quizId}`);
  return data;
};
export const createQuizForCourse = async (courseId: string, quiz: { title: string }) => {
  const { data } = await axios.post(`${COURSES_API}/${courseId}/quizzes`, quiz);
  return data;
};
export const updateQuiz = async (quiz: Quiz) => {
  const { data } = await axios.put(`${QUIZZES_API}/${quiz._id}`, quiz);
  return data;
};
export const deleteQuiz = async (quizId: string) => {
  const { data } = await axios.delete(`${QUIZZES_API}/${quizId}`);
  return data;
};
export const findMyAttempts = async () => {
  const { data } = await axiosWithCredentials.get(`${USERS_API}/current/attempts`);
  return data;
};
export const findMyAttemptsForQuiz = async (quizId: string) => {
  const { data } = await axiosWithCredentials.get(`${QUIZZES_API}/${quizId}/attempts`);
  return data;
};
export const submitAttempt = async (quizId: string, answers: Answer[]) => {
  const { data } = await axiosWithCredentials.post(`${QUIZZES_API}/${quizId}/attempts`, {
    answers,
  });
  return data;
};
export const previewQuiz = async (quizId: string, answers: Answer[]) => {
  const { data } = await axios.post(`${QUIZZES_API}/${quizId}/preview`, { answers });
  return data;
};
