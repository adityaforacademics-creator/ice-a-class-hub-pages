# ICE-A Class Hub

The [public homepage](https://ice-a-class-hub-pages.aditya-for-academics.workers.dev/) and GitHub Pages use the same static files. The [CR workspace](https://ice-a-class-hub.aditya-for-academics.workers.dev/cr), [student attendance](https://ice-a-class-hub.aditya-for-academics.workers.dev/attendance), class feed and attachments are served by the ICE-A Cloudflare Worker. The frontend reads the feed from the origin of the CR login link. Only that Worker supplies notices, including after a network error. Historical files remain separate.

## CR access

The owner uses the private setup link from the Cloudflare project once and sets a new class-hub password. CRs use their invited Gmail address and class-hub password. The owner can invite other CRs in **Manage CR access**. Never put setup URLs, passwords or student records in this repository.

Add the class roll numbers in **Class roster** and distribute each student's new setup link privately. Under **Timetable** choose a weekday, subject and time range, then save the timetable. Published slots also appear under Daily attendance.

## Deployment

Serve the root of `main` as static assets. No frontend build step is needed. Check CR login, Attendance and the class feed after deployment.
