# ICE-A Class Hub

Public hub for NIT Trichy ICE Section A. GitHub Pages and the Cloudflare static deployment can serve the same files. The hub reads the published class feed from the existing Sites service when someone opens a section. CRs update the timetable, notices, assignments and PDFs in the workspace. Student attendance and CR sign-in open directly on the backend origin.

## Publish

In GitHub, open Settings → Pages and select Deploy from a branch, main, / (root). For a Cloudflare Worker using static assets, connect this repository's main branch in the Worker's Build settings or upload the updated site files again. There is no frontend build step.

## CR workspace

Choose **CR login**. The owner first selects **Set up or recover owner password**, verifies the registered Sites account and chooses a class-hub password. After setup the owner uses their roll number or registered Gmail address with that password. In **Manage CR access**, the owner can invite another roster member by roll number and privately share their one-time setup link. A delegate signs in with their own roll number and password.

Under **Timetable → Add custom slot**, select a weekday, subject and start/end time (IST), then **Save timetable**. Published slots also appear under Daily attendance.
