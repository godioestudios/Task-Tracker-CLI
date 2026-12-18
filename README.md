# Task Tracker

Sample solution for the [task-tracker](https://roadmap.sh/projects/task-tracker) challenge from roadmap.sh.

A simple command-line interface (CLI) application for managing tasks, built with Node.js and no external dependencies.

## Features

- Add new tasks with a unique ID and store them in JSON format.
- List tasks, all or filtered by status: `todo`, `in-progress`, `done`, or `not-done`.
- Update the status of an existing task.
- Delete tasks by their ID.
- Automatically create `task.json` when needed.

## Prerequisites

- Node.js installed on your system.

## Installation

Clone the repository and enter the project directory, then link the CLI:

```bash
git clone --depth=1 <your-repo-url>
cd task-tracker
npm link
```

## Usage

Add a task (description in quotes, optional status):

```bash
task add "Drink a Coffee"
task add "Drink a Coffee" done
```

List all tasks:

```bash
task list
```

List tasks by status:

```bash
task list todo
task list in-progress
task list done
task list not-done
```

Update a task status:

```bash
task update <id> in-progress
task update <id> done
```

Delete a task:

```bash
task remove <id>
```

Show help:

```bash
task --help
```

## Sample JSON structure

```json
[
  {
    "id": 1797034151149,
    "description": "Drink a Coffee",
    "status": "todo",
    "createdAt": "15/12/2026, 08:05:21",
    "updatedAt": "15/12/2026, 08:05:21"
  }
]
```
