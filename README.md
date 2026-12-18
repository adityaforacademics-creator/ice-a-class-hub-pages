# ICE-A Class Hub

The [public homepage](https://ice-a-class-hub-pages.aditya-for-academics.workers.dev/) and GitHub Pages use the same static files. The [CR workspace](https://ice-a-class-hub.aditya-for-academics.workers.dev/cr), [student attendance](https://ice-a-class-hub.aditya-for-academics.workers.dev/attendance), class feed and attachments are served by the ICE-A Cloudflare Worker. The frontend reads the feed from the origin of the CR login link. Only that Worker supplies notices, including after a network error. Historical files remain separate.

## CR access

After the roll-number update is deployed, sign in with your nine-digit roll number and class-hub password. For first-time access, open your private invitation or choose **Set up password** and paste the invitation there. The owner receives a setup link in the deployment terminal and can invite other roster members by roll number in **Manage CR access**. Never put setup URLs, passwords or student records in this repository.

Add the class roll numbers in **Class roster** and distribute each student's new setup link privately. Under **Timetable** choose a weekday, subject and time range, then save the timetable. Published slots also appear under Daily attendance.

The installable PWA lives at [ICE-A Class Hub](https://ice-a-class-hub.aditya-for-academics.workers.dev/) (Android Chrome/Edge/Samsung Internet and iOS Safari 16.4+). Install instructions are in [docs/PWA.md](https://github.com/adityaforacademics-creator/ice-a-class-hub/blob/main/docs/PWA.md) in the backend repository.

## Deployment

Serve the root of `main` as static assets. No frontend build step is needed. Check CR login, Attendance, the class feed and the install banner link after deployment. The banner links to the app's install instructions; the homepage itself does not cache private data or host the service worker.
