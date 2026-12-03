# ICE-A Class Hub on GitHub Pages

This is the public, read-only hub for ICE Section A at NIT Trichy. It publishes announcements, assignments, notes, question papers and the weekly timetable. Updates are made in GitHub. Everything committed to the public site repository is visible, including old versions. Use it for class materials approved for public sharing.

## Enable Pages

Open the public site repository on GitHub. Under **Settings → Pages**, choose **Deploy from a branch**, then **main → / (root) → Save**. Once the deployment finishes, GitHub displays the site link in the Pages settings. Each push to `main` triggers an update. The site is served directly from the repository with no build step.

## Post class updates

1. Open `class-data.json` in GitHub and click the pencil to edit.
2. For a PDF, upload it under `files/` first using **Add file → Upload files**. Use letters, numbers, hyphens and underscores in file names. Add its exact path as the `pdf` field in the entry.
3. Commit the update to `main`, or use a pull request and merge it. GitHub deploys the changed files automatically. A Codex agent can make the same edits and open the pull request.

### Notice

```json
{
  "kind": "notice",
  "title": "Lab room change",
  "instructions": "Meet in the assigned lab room on Thursday.",
  "created": "2027-01-14T08:00:00+05:30"
}
```

### Assignment

```json
{
  "kind": "assignment",
  "title": "Circuit analysis worksheet",
  "subject": "circuits",
  "due": "2027-01-18T17:00",
  "instructions": "Submit in class.",
  "pdf": "files/circuit-analysis.pdf"
}
```

The deadline is in IST. The hub sorts current and previous assignments by deadline. `pdf` is optional for assignments. For an online submission, add a `submission` field with the complete HTTPS link.

### Notes and question papers

Use `kind: "note"` or `kind: "paper"`. Include `title`, `subject`, `created` and `pdf`. For example, use `"pdf": "files/chemistry/intro.pdf"`.

The subject IDs are `english`, `english-lab`, `chemistry`, `chemistry-lab`, `maths`, `intro`, `graphics`, and `circuits`.

### Timetable

The `timetable` array has five entries, Monday through Friday. Each entry maps slot IDs to subject IDs. The morning slots are `s1` to `s4`, and `pm` is the afternoon lab. Use `s3` for English Lab and leave `s4` empty that day.

```json
"timetable": [
  {"s1": "maths", "s2": "chemistry", "pm": "chemistry-lab"},
  {},
  {"s3": "english-lab"},
  {},
  {}
]
```
