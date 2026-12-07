import { Route, Routes } from 'react-router-dom'
import AccountPage from './pages/AccountPage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import AdminCoursesPage from './pages/AdminCoursesPage.jsx'
import AdminDashboardPage from './pages/AdminDashboardPage.jsx'
import AdminLecturesPage from './pages/AdminLecturesPage.jsx'
import AdminPaymentsPage from './pages/AdminPaymentsPage.jsx'
import AdminUsersPage from './pages/AdminUsersPage.jsx'
import CoursesPage from './pages/CoursesPage.jsx'
import HomePage from './pages/HomePage.jsx'
import LearningPage from './pages/LearningPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import StripeSuccessPage from './pages/StripeSuccessPage.jsx'

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/courses" element={<CoursesPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/account" element={<ProtectedRoute><AccountPage /></ProtectedRoute>} />
      <Route path="/learn/:enrollmentId" element={<ProtectedRoute><LearningPage /></ProtectedRoute>} />
      <Route path="/stripe/success" element={<ProtectedRoute><StripeSuccessPage /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute roles={["admin", "instructor"]}><AdminDashboardPage /></ProtectedRoute>} />
      <Route path="/admin/courses" element={<ProtectedRoute roles={["admin", "instructor"]}><AdminCoursesPage /></ProtectedRoute>} />
      <Route path="/admin/lectures" element={<ProtectedRoute roles={["admin", "instructor"]}><AdminLecturesPage /></ProtectedRoute>} />
      <Route path="/admin/payments" element={<ProtectedRoute roles={["admin", "instructor"]}><AdminPaymentsPage /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute roles={["admin"]}><AdminUsersPage /></ProtectedRoute>} />
    </Routes>
  )
}

export default App
