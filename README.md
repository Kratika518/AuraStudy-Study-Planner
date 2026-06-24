# AuraStudy — Modern Study Planner & Productivity Hub

AuraStudy is a highly responsive, modern, and aesthetically stunning Study Planner web application designed for students and high achievers who want to manage their workloads with style. 

Featuring interactive glassmorphic card layouts, real-time study progress analytics, dynamic filters, persistent local storage, and a built-in Study Streak Counter to keep you motivated.

## 🚀 Key Features

- **Dynamic Task Management**: Easily add, complete, and delete study tasks.
- **Subject Field**: Dynamic workload grouping that automatically shows the distribution of study load across different subjects.
- **Priority Badges**: Visual indicators (High, Medium, Low) designed with soft, harmonious colors to help you prioritize your day.
- **Due Date Selection**: Track task deadlines, including visual overdue alerts for tasks left uncompleted past their due dates.
- **Interactive Progress Dashboard**:
  - Live counts for **Total**, **Completed**, and **Pending** tasks.
  - Interactive glowing cards with custom cursor-following lighting.
  - Smooth animated progress bar showing overall completion percentage.
- **Study Streak Counter (Flame Icon)**: Tracks consecutive calendar days where at least one study task was completed. The streak is preserved across sessions and resets only when a day is skipped.
- **Glassmorphic & Responsive UI**: Looks and feels premium on mobile, tablet, and widescreen desktop monitors with custom responsive layout queries.
- **Confetti Rewards**: Celebratory confetti effects fly across the screen every time you complete a task.
- **Light & Dark Themes**: Toggle seamlessly between two custom-tailored palettes, with user preferences saved automatically.
- **Local Storage Persistence**: All tasks, completed dates, streaks, and theme settings are saved locally in the browser. No login or servers required.

## 📁 File Structure

- [index.html](index.html): Semantic markup containing the structure of the dashboard, cards, form inputs, filters, and list views.
- [styles.css](styles.css): Custom CSS variables, responsive design configurations, transition curves, hover scales, and animation keyframes.
- [app.js](app.js): Application logic handling CRUD operations, state persistence, calendar math for streaks, animations, filters, search, and toast notifications.

## 🛠️ Vercel Deployment-Ready

Because AuraStudy is built using pure, clean, client-side HTML, CSS, and Vanilla JavaScript, it is **100% deployment-ready** for Vercel with zero configuration required.

### Deploying via Vercel CLI:
1. Open your terminal.
2. Run `npm i -g vercel` (if not already installed).
3. Navigate to this directory: `cd study-planner`.
4. Run `vercel` and follow the prompts to deploy instantly.

### Deploying via GitHub:
1. Initialize git and commit your files:
   ```bash
   git init
   git add .
   git commit -m "Initial commit of AuraStudy"
   ```
2. Push your project to a GitHub repository.
3. Import the repository directly in your [Vercel Dashboard](https://vercel.com/new). Vercel will automatically detect the static file structure and deploy it instantly.
