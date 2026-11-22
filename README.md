# kambaz-next-js

CS5610 Web Development

- `main` branch — Assignment 1 (Chapter 1: HTML user interfaces)
- `a2` branch — Assignment 2 (Chapter 2: CSS and Tailwind)
- `a3` branch — Assignment 3 (Chapter 3: JavaScript and a data driven Kambaz)
- `a4` branch — Assignment 4 (Chapter 4: client state with Context and Zustand)
- `a5` branch — Assignment 5 (Chapter 5: Kambaz reads and writes over HTTP)
- `a6` branch — Assignment 6 (Chapter 6: the server keeps Kambaz in MongoDB)
- `project` branch — Final Project (Kambaz Quizzes for faculty and students)

Coco Choi · Section 09

The server half of the project is in a sibling repository,
[webdev-server](https://github.com/Cocochoiii/webdev-server). It runs on
http://localhost:4000 locally and on Render when deployed.

## What is in here

- `app/labs` — Labs index, table of contents, and Lab 1 through Lab 6
- `app/labs/lab1` — one component per HTML topic, plus a `forms` folder
- `app/labs/lab2` — the CSS samples and `index.css`; Tailwind samples live in `app/labs/lab2/tailwind`
- `app/labs/lab3` — one component per JavaScript topic, plus `add/[a]/[b]` and the `todos` folder
- `app/labs/lab4` — events and state, plus the `profile`, `context`, `zustand`, `redux`, `hooks`, and `url-encoding` folders
- `app/labs/lab5` — links and axios calls to the express server, with `client.ts` holding every request
- `app/api/lab5` — two Next.js route handlers, `hello` and `calculator`
- `app/labs/lab6` — the database connection status and a todos collection with every CRUD call
- `app/(kambaz)/account/client.ts` and `courses/client.ts` — the axios functions Kambaz uses to talk to the server
- `app/(kambaz)/account/AccountContext.tsx` — the signed in user
- `app/(kambaz)/courses/[cid]/quizzes` — the quiz list, details, the two editor tabs, the question editors, and `QuizTaker.tsx` that preview and take share
- `app/(kambaz)/courses/[cid]/people/Table.tsx` and `Details.tsx` — the People table and the details panel that edits or deletes one user
- `app/(kambaz)` — the Kambaz prototype screens
- `app/not-found.tsx` — the page I show for routes that do not exist yet

## Routes

All routes use lower case, the same way the book writes them.

| Route | Screen |
| --- | --- |
| `/` | redirects to `/account/signin` |
| `/labs` | Labs index with my name, my section, and links to both repositories |
| `/labs/lab1` | all Chapter 1 HTML examples |
| `/labs/lab2` | Chapter 2 CSS examples and React Icons |
| `/labs/lab2/tailwind` | Chapter 2 Tailwind examples |
| `/labs/lab3` | Chapter 3 JavaScript examples |
| `/labs/lab3/add/[a]/[b]` | adds the two numbers in the path |
| `/labs/lab4` | Chapter 4 events, state, Context, Zustand, and Redux |
| `/labs/lab4/profile-form` | the profile form three ways |
| `/labs/lab4/hooks` | the hooks I wrote |
| `/labs/lab4/url-encoding/query-params` | adds a and b (and c) from the query string |
| `/labs/lab4/url-encoding/path-params/[a]/[b]` and `/[a]/[b]/[c]` | adds the numbers in the path |
| `/labs/lab5` | Chapter 5 links and axios calls to the express server |
| `/api/lab5/hello` and `/api/lab5/calculator` | Next.js route handlers |
| `/labs/lab6` | Chapter 6 connection status and Mongoose todos |
| `/account/signin` `/account/signup` `/account/profile` | account screens, signed in on the server |
| `/account/users` | every user in the database, for admins, with role and name filters |
| `/dashboard` | course cards with add, edit, delete, and enroll |
| `/courses/[cid]/home` | modules plus course status |
| `/courses/[cid]/modules` | nested modules and lessons |
| `/courses/[cid]/assignments` | assignment list |
| `/courses/[cid]/assignments/[aid]` | assignment editor (`new` makes a new one) |
| `/courses/[cid]/quizzes` | quiz list with publish, sort, and a menu per quiz |
| `/courses/[cid]/quizzes/[qid]` | quiz details for faculty, Start Quiz for students |
| `/courses/[cid]/quizzes/[qid]/edit` and `/edit/questions` | the Details and Questions editor tabs |
| `/courses/[cid]/quizzes/[qid]/preview` and `/take` | faculty preview and the student attempt |
| `/courses/[cid]/people/table` | the users enrolled in the course; click a name to edit or delete |

## Roles

Sign up picks Student or Faculty. Faculty see the New Course form, the module
and assignment controls, and can create, edit, preview, publish, and delete
quizzes. Students only see published quizzes, take them as many times as the
quiz allows, and see their last attempt with each question marked right or
wrong. The quiz description and question text use `react-quill-new` as the
rich text editor.

## Running it

```
npm install
npm run dev
```

Then open http://localhost:3000. The Kambaz screens, Lab 5, and Lab 6 need
the server and MongoDB running too, so start `npm run dev` in `webdev-server` as well.
`.env.development` points `NEXT_PUBLIC_HTTP_SERVER` at http://localhost:4000.

## Deploying

I deploy this repository on Vercel with the Next.js preset. I turn off
Deployment Protection so graders can open the site without a login.
Branch deployments are on, so each branch has its own preview URL.
`NEXT_PUBLIC_HTTP_SERVER` is set in Vercel to the Render URL of the server.

The courses, modules, assignments, enrollments, and users live in MongoDB
now, so they survive a page reload and a server restart.
