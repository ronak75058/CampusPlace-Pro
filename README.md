# CampusPlace Pro

🚀 **[Click here to view the Live Project](https://ronak75058.github.io/CampusPlace-Pro/)**

A complete college placement management solution.

## Folder Structure
```text
CampusPlace-Pro/
├── index.html          # Main HTML structure, header, views & modals
├── favicon.svg         # Tab icon SVG
├── css/
│   └── styles.css      # Dark/Light theme CSS variables, glass cards & scrollbar
├── js/
│   ├── data.js         # Kanban stages, storage keys & DEFAULT_STATE seed data
│   ├── state.js        # localStorage persistence & computeStudentPlacementSummary()
│   ├── views.js        # DOM rendering for Roster, Profile/Kanban, Drives & Analytics
│   └── app.js          # Theme toggle, tab navigation, modals & form event handlers
└── README.md
```

## How to Run in VS Code
1. Extract this folder and open `CampusPlace-Pro` in **VS Code**.
2. Right-click `index.html` and choose **Open with Live Server** (or open `index.html` directly in any browser).
3. Keep the `<script>` tag order at the bottom of `index.html` (`data.js` -> `state.js` -> `views.js` -> `app.js`).
