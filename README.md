# LearnHub E-Learning Marketplace

Professional MERN e-learning ecommerce website:

`C:\Users\USER\Desktop\New folder\E-Learning-Website`

This project uses React, Tailwind CSS, Express, MongoDB, Mongoose, JWT authentication, bcrypt password hashing, course management, lecture uploads, checkout, enrollments, progress tracking, and admin/instructor payment reports.

## Demo Logins

Student:
`student@learnhub.com / Student@123`

Instructor:
`instructor@learnhub.com / Instructor@123`

Admin:
`admin@learnhub.com / Admin@123`

## Run Project

```powershell
cd "C:\Users\USER\Desktop\New folder\E-Learning-Website"
npm install
npm run seed
npm run dev
```

Frontend: `http://127.0.0.1:5180`
Backend API: `http://127.0.0.1:5010/api`

## Key Features

- Student checkout before paid course access
- Course learning page with lesson list, progress update, and receipt details
- Instructor/admin dashboards for revenue, enrollments, and payment reports
- Admin user management with role/status controls
- Startup demo-account repair so the three demo logins stay usable

## Supervisor Submission Notes

Detailed setup, database integration, folder structure, authentication module, user roles, and Postman testing steps are documented here:

`docs/PROJECT_SETUP_AND_TESTING.md`

Postman files:

- `postman/LearnHub-Auth-API.postman_collection.json`
- `postman/LearnHub-Local.postman_environment.json`
