import { Routes, Route, Navigate } from 'react-router-dom'
import { PageLoader } from '../components/UI/Loader'
import Layout from '../components/Layout/Layout'
import ProtectedRoute from './ProtectedRoute'
import useAuth from '../hooks/useAuth'

// Auth
import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'

// Dashboard
import Dashboard from '../pages/dashboard/Dashboard'

// Courses
import Courses from '../pages/courses/Courses'
import AddCourse from '../pages/courses/AddCourse'
import EditCourse from '../pages/courses/EditCourse'
import Curriculum from '../pages/courses/Curriculum'
import Members from '../pages/courses/Members'
import Batches from '../pages/courses/Batches'
import BatchUpload from '../pages/courses/BatchUpload'

// Exams
import Exams from '../pages/exams/Exams'
import CreateExam from '../pages/exams/CreateExam'
import Questions from '../pages/exams/Questions'
import Results from '../pages/exams/Results'

// Students
import Students from '../pages/students/Students'
import AddStudent from '../pages/students/AddStudent'
import Portfolios from '../pages/students/Portfolios'
import Certificates from '../pages/students/Certificates'

// Cohorts
import AllCohorts from '../pages/cohorts/AllCohorts'
import CohortCourses from '../pages/cohorts/CohortCourses'
import CohortDetail from '../pages/cohorts/CohortDetail'
import CohortItemsPage from '../pages/cohorts/CohortItemsPage'
import BrochureRequests from '../pages/cohorts/BrochureRequests'
import CallRequests from '../pages/cohorts/CallRequests'

// Corporate
import Corporate from '../pages/corporate/Corporate'

// Blog
import Posts from '../pages/blog/Posts'
import AddPost from '../pages/blog/AddPost'

// Events
import Events from '../pages/events/Events'
import AddEvent from '../pages/events/AddEvent'

// Testimonials
import Testimonials from '../pages/testimonials/Testimonials'
import AddTestimonial from '../pages/testimonials/AddTestimonial'

// Newsletter
import Newsletter from '../pages/newsletter/Newsletter'

// Users / Admin
import UsersPage from '../pages/users/Users'
import Roles from '../pages/users/Roles'
import Features from '../pages/users/Features'
import ApiKeys from '../pages/users/ApiKeys'

// NotFound
import NotFound from '../pages/NotFound'

function PublicRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <PageLoader />
  if (isAuthenticated) return <Navigate to="/" replace />
  return children
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login"    element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

      {/* Protected */}
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />

        {/* Courses */}
        <Route path="courses"                    element={<ProtectedRoute requiredFeature="manage_courses"><Courses /></ProtectedRoute>} />
        <Route path="courses/add"                element={<ProtectedRoute requiredFeature="manage_courses"><AddCourse /></ProtectedRoute>} />
        <Route path="courses/batches"            element={<ProtectedRoute requiredFeature="manage_courses"><Batches /></ProtectedRoute>} />
        <Route path="courses/batch-upload"       element={<ProtectedRoute requiredFeature="manage_courses"><BatchUpload /></ProtectedRoute>} />
        <Route path="courses/:id/edit"           element={<ProtectedRoute requiredFeature="manage_courses"><EditCourse /></ProtectedRoute>} />
        <Route path="courses/:id/curriculum"     element={<ProtectedRoute requiredFeature="manage_courses"><Curriculum /></ProtectedRoute>} />
        <Route path="courses/:id/members"        element={<ProtectedRoute requiredFeature="manage_courses"><Members /></ProtectedRoute>} />

        {/* Exams */}
        <Route path="exams"                element={<ProtectedRoute requiredFeature="manage_exams"><Exams /></ProtectedRoute>} />
        <Route path="exams/create"         element={<ProtectedRoute requiredFeature="manage_exams"><CreateExam /></ProtectedRoute>} />
        <Route path="exams/:id/edit"       element={<ProtectedRoute requiredFeature="manage_exams"><CreateExam /></ProtectedRoute>} />
        <Route path="exams/:id/questions"  element={<ProtectedRoute requiredFeature="manage_exams"><Questions /></ProtectedRoute>} />
        <Route path="exams/:id/results"    element={<ProtectedRoute requiredFeature="manage_exams"><Results /></ProtectedRoute>} />

        {/* Students */}
        <Route path="students"                element={<ProtectedRoute requiredFeature="manage_students"><Students /></ProtectedRoute>} />
        <Route path="students/add"            element={<ProtectedRoute requiredFeature="manage_students"><AddStudent /></ProtectedRoute>} />
        <Route path="students/portfolios"     element={<ProtectedRoute requiredFeature="manage_students"><Portfolios /></ProtectedRoute>} />
        <Route path="students/certificates"   element={<ProtectedRoute requiredFeature="manage_students"><Certificates /></ProtectedRoute>} />

        {/* Cohorts — static routes BEFORE :id */}
        <Route path="cohorts"               element={<ProtectedRoute requiredFeature="manage_cohort_system"><AllCohorts /></ProtectedRoute>} />
        <Route path="cohorts/courses"       element={<ProtectedRoute requiredFeature="manage_cohort_system"><CohortCourses /></ProtectedRoute>} />
        <Route path="cohorts/brochures"     element={<ProtectedRoute requiredFeature="manage_cohort_system"><BrochureRequests /></ProtectedRoute>} />
        <Route path="cohorts/calls"         element={<ProtectedRoute requiredFeature="manage_cohort_system"><CallRequests /></ProtectedRoute>} />
        <Route path="cohorts/contents"      element={<ProtectedRoute requiredFeature="manage_cohort_system"><CohortItemsPage type="contents" /></ProtectedRoute>} />
        <Route path="cohorts/testimonials"  element={<ProtectedRoute requiredFeature="manage_cohort_system"><CohortItemsPage type="testimonials" /></ProtectedRoute>} />
        <Route path="cohorts/timelines"     element={<ProtectedRoute requiredFeature="manage_cohort_system"><CohortItemsPage type="timelines" /></ProtectedRoute>} />
        <Route path="cohorts/faqs"          element={<ProtectedRoute requiredFeature="manage_cohort_system"><CohortItemsPage type="faqs" /></ProtectedRoute>} />
        <Route path="cohorts/:id"           element={<ProtectedRoute requiredFeature="manage_cohort_system"><CohortDetail /></ProtectedRoute>} />

        {/* Corporate */}
        <Route path="corporate" element={<ProtectedRoute requiredFeature="manage_corporate"><Corporate /></ProtectedRoute>} />

        {/* Blog */}
        <Route path="blog"          element={<ProtectedRoute requiredFeature="manage_blog"><Posts /></ProtectedRoute>} />
        <Route path="blog/add"      element={<ProtectedRoute requiredFeature="manage_blog"><AddPost /></ProtectedRoute>} />
        <Route path="blog/:id/edit" element={<ProtectedRoute requiredFeature="manage_blog"><AddPost /></ProtectedRoute>} />

        {/* Events */}
        <Route path="events"          element={<ProtectedRoute requiredFeature="manage_events"><Events /></ProtectedRoute>} />
        <Route path="events/add"      element={<ProtectedRoute requiredFeature="manage_events"><AddEvent /></ProtectedRoute>} />
        <Route path="events/:id/edit" element={<ProtectedRoute requiredFeature="manage_events"><AddEvent /></ProtectedRoute>} />

        {/* Testimonials */}
        <Route path="testimonials"           element={<ProtectedRoute requiredFeature="manage_testimonials"><Testimonials /></ProtectedRoute>} />
        <Route path="testimonials/add"       element={<ProtectedRoute requiredFeature="manage_testimonials"><AddTestimonial /></ProtectedRoute>} />
        <Route path="testimonials/:id/edit"  element={<ProtectedRoute requiredFeature="manage_testimonials"><AddTestimonial /></ProtectedRoute>} />

        {/* Newsletter */}
        <Route path="newsletter" element={<ProtectedRoute requiredFeature="manage_newsletter"><Newsletter /></ProtectedRoute>} />

        {/* Admin */}
        <Route path="users"     element={<ProtectedRoute requiredFeature="manage_admins"><UsersPage /></ProtectedRoute>} />
        <Route path="users/add" element={<ProtectedRoute requiredFeature="manage_admins"><UsersPage /></ProtectedRoute>} />
        <Route path="roles"     element={<ProtectedRoute requiredFeature="manage_admins"><Roles /></ProtectedRoute>} />
        <Route path="roles/add" element={<ProtectedRoute requiredFeature="manage_admins"><Roles /></ProtectedRoute>} />
        <Route path="features"  element={<ProtectedRoute requiredFeature="manage_admins"><Features /></ProtectedRoute>} />
        <Route path="api-keys"  element={<ProtectedRoute requiredFeature="manage_admins"><ApiKeys /></ProtectedRoute>} />

        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
