# Hiruni Kaveesha - Full-Stack Portfolio

This project is a professional, evaluation-aligned full-stack portfolio website built for Hiruni Kaveesha, a Management and Information Technology undergraduate at the University of Kelaniya.

## Features

### Front end
- **Modern UI/UX**: Custom responsive visual theme with glassmorphism, scroll reveal animations, and a light/dark theme toggle.
- **Dynamic Content**: Projects are dynamically fetched from the backend REST API. 
- **Project Filtering**: Interactive filtering to seamlessly navigate through Web, Mobile, Desktop, and Innovation projects.
- **Dynamic Integrations**: Integration with the GitHub public API to pull the latest repositories.
- **Responsive Layout**: Fully mobile responsive leveraging Bootstrap 5.
- **Comprehensive Sections**: Hero, About, Skills, Education, Experience, Achievements, and a functional Contact Form.

### Backend
- **Node.js & Express**: Secure backend equipped with Helmet and rate-limiting.
- **MongoDB Database**: Mongoose schemas managing `Projects` and `Messages`.
- **Admin Dashboard**: A secure `/admin.html` page (protected by an `x-admin-key` header) for managing projects (CRUD operations) and viewing contact messages.
- **Contact API**: Form submissions are safely validated, stored in MongoDB, and optionally forwarded via SMTP email.
- **Graceful Fallbacks**: The server and frontend are designed to handle database connection failures gracefully without crashing.

## Tech Stack
- **Frontend**: HTML5, CSS3, JavaScript, Bootstrap 5
- **Backend**: Node.js, Express.js
- **Database**: MongoDB & Mongoose
- **Security & Utilities**: Helmet, Express-Rate-Limit, Dotenv, Nodemailer

---

## Local Installation & Setup

1. **Clone the repository and navigate into the directory**:
   ```bash
   git clone <repository-url>
   cd Hiruni_Kaveesha_FullStack_Portfolio
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Copy the `.env.example` file to `.env`:
   ```bash
   cp .env.example .env
   ```
   Fill in your specific details inside `.env`:
   - `MONGODB_URI`: Your MongoDB connection string (local or Atlas).
   - `ADMIN_KEY`: Choose a secure secret key to log into your admin dashboard.
   - `SMTP_*`: (Optional) Your email credentials if you wish to receive notifications.

4. **Seed the Database (First Run Only)**:
   Ensure your MongoDB server is running or your Atlas URI is valid, then run the seed script to populate your initial 6 portfolio projects:
   ```bash
   node seed.js
   ```

5. **Start the Server**:
   ```bash
   npm start
   ```

6. **View the application**:
   Open `http://localhost:3000` in your browser.

---

## Deployment Steps

This project can be easily deployed to modern hosting platforms like **Render**, **Vercel**, or **Heroku**.

1. Connect your GitHub repository to your hosting provider.
2. Configure the **Build Command**: `npm install`
3. Configure the **Start Command**: `npm start`
4. **Environment Variables**: Make sure to add your `.env` keys (specifically `MONGODB_URI` and `ADMIN_KEY`) directly into your hosting provider's environment variables dashboard. Do not commit your `.env` file to GitHub!

Once deployed, visit `<your-domain>/admin.html` and use your `ADMIN_KEY` to log in and manage your portfolio projects live!
