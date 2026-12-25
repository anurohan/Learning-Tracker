# Learnpath · Learning Tracker

Turn a syllabus into a daily study plan. Follow **253 AI & ML topics across 14 stages**, from Python notebooks to generative AI and deployment, or build a roadmap for your own course.

Learnpath runs in your browser using plain HTML, CSS and JavaScript. No account, package installation, API key or database is required.

## Dashboard preview

![Learnpath dashboard with the Python roadmap, overall progress, daily goal and focus timer](docs/dashboard.png)

## How a study session works

![Animated workflow: launch Learnpath, choose a topic, practice, save notes, mark complete and review activity](docs/workflow.gif)

## App walkthrough

![Learnpath walkthrough: open the dashboard, practice a topic, save a note, mark it complete and review weekly activity](docs/walkthrough.gif)

## Run locally

**Windows:** Choose **Code → Download ZIP** on GitHub, extract the entire archive, then double-click [start.bat](start.bat) in the extracted folder. It opens [index.html](index.html) in your default browser. Keep the project files together.

**macOS or Linux:** Open [index.html](index.html) directly in a browser.

**Using Git instead of a ZIP?**

~~~sh
git clone https://github.com/anurohan/Learning-Tracker.git
cd Learning-Tracker
~~~

Open the launcher or HTML file as above. For a consistent local web address, you can instead run a server from the project folder if Python is installed:

~~~sh
# Windows
py -m http.server 8000 --bind 127.0.0.1

# macOS / Linux
python3 -m http.server 8000 --bind 127.0.0.1
~~~

Visit [127.0.0.1:8000](http://127.0.0.1:8000/) and press **Ctrl+C** in the terminal to stop the server.

> **Keep using the same browser profile and address.** Direct file access and a local server use separate storage. Export a backup before switching between them.

## Your first study session

1. On **Dashboard**, choose **Start first topic**. The first Python task asks you to run `print(2 + 3)` in a notebook. Do the exercise in your own notebook; Learnpath tracks the work rather than executing code.
2. Write the result under **My notes**. Notes save as you type. Choose **Save for revision** to bookmark the topic independently of its completion status.
3. Select **Mark complete**. The dashboard updates your daily goal, stage progress and overall percentage. **Continue topic** opens the first unfinished step.
4. Open **Roadmap** to browse stages. Press **/** to search titles and practice tasks, then filter by stage or status. Uncheck a completed step to make it pending again.
5. Use **Revision** for bookmarks and **Notes** for topics with written notes. Click a title to reopen the practice task and edit your notes.
6. Check **Activity** for the last seven days of topic completions and focus minutes. The streak counts consecutive study days with completed topics.

### Goals and focus sessions

Open **Settings** to change the daily target (default: 3 topics) and session length (default: 25 minutes). Start the timer from Dashboard or Activity. Pause and resume as needed, or reset to discard the countdown. Only finished sessions add focus minutes. Keep the tab open; reloading resets a running timer.

### Track another subject

Choose **Add subject**, enter a name such as *Mathematics*, and paste a syllabus:

~~~text
Unit 1: Matrices, Determinants
Unit 2: Limits, Differentiation, Integration
~~~

The built-in parser uses headings and separators, not an external AI service. Use commas or new lines between topics. Optionally enable chapter breakdown, then choose **Preview study plan**. Rename stages, add stages or edit topics (one per line). Select **Create subject** and use the subject selector to switch courses. Each subject has its own progress, notes, bookmarks, goals and focus history.

## Back up or move your progress

Study data lives in browser local storage, not in this repository. It does not automatically sync across devices. Clearing browser data can erase your progress.

- **Save:** Under **Settings → Export backup**, download the JSON file and keep it somewhere private.
- **Move:** Open Learnpath in the destination browser, choose **Settings → Restore backup**, select the JSON file and confirm.
- **Restore replaces existing study data** rather than merging it. Export the destination's current data first.

## How the code fits together

| File | Responsibility |
| --- | --- |
| [start.bat](start.bat) | Opens the HTML entry point relative to the launcher's folder. |
| [index.html](index.html) | Provides the navigation, content area and dialog; loads data, subject helpers and application logic in order. |
| [data.js](data.js) | Defines the AI & ML stages, topic titles, practice prompts and source labels. |
| [subjects.js](subjects.js) | Parses syllabi, builds editable previews, creates subjects and handles backup imports. |
| [app.js](app.js) | Selects the active course, renders views, saves changes and calculates goals, streaks and timer activity. |
| [style.css](style.css) | Controls responsive layouts and component styling. |
| [ridge.svg](ridge.svg) | Provides the dashboard illustration. |

Topic progress is keyed by position. Reordering existing topics can associate saved notes and completions with different steps. Back up before editing the roadmap. To personalize a fork, edit the profile in [index.html](index.html) and the dashboard greeting in [app.js](app.js).
