import { Route, Routes, useLocation } from "react-router-dom";
import Layout from "./Layout.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
import Home from "../Pages/Home.jsx"
import Signup from "../Pages/SignupPage.jsx";
import Login from "../Pages/LoginPage.jsx";
import ForgotPasswordPage from "../Pages/ForgotPasswordPage.jsx"
import UpdatePassword from "../Pages/UpdatePassword.jsx";
import DashboardPage from "../Pages/DashboardPage.jsx";
import ProfilePage from "../Pages/ProfilePage.jsx";
import Setting from "../Pages/Setting.jsx";
import ContactUsPage from "../Pages/ContactUsPage.jsx";
import AboutUsPage from "../Pages/AboutUsPage.jsx";
import PageNotFound from "../Pages/PageNotFound.jsx"
import Catalog from "../Pages/Catalog.jsx";
import CourseDetails from "../Pages/CourseDetails.jsx";
import CoursePlayer from "../Pages/CoursePlayer.jsx";
import MyCourses from "../Pages/MyCourses.jsx";
import InstructorDashboard from "../Pages/InstructorDashboard.jsx";
import Categories from "../Pages/Categories.jsx";
import EnrolledCourses from "../Components/core/DashboardPage/EnrolledCourses.jsx";
import AddCourse from "../Components/core/DashboardPage/AddCourse/index.jsx";
import Cart from "../Components/core/Cart/index.jsx";

const only = (role, element) => <ProtectedRoute role={role}>{element}</ProtectedRoute>

const AppRoute = () => {
    const { pathname } = useLocation()  // add <-> edit par form naya bane
    return (
        <Routes>
            <Route path="/" element={<Layout />}>
                <Route index element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/update-password/:token" element={<UpdatePassword />} />
                <Route path="/about" element={<AboutUsPage />} />
                <Route path="/contact" element={<ContactUsPage />} />
                <Route path="/catalog" element={<Catalog />} />
                <Route path="/courses/:courseId" element={<CourseDetails />} />
                <Route path="/learn/:courseId" element={only(null, <CoursePlayer />)} />

                <Route path="/dashboard" element={<DashboardPage />}>
                    <Route index element={<ProfilePage />} />
                    <Route path="profile" element={<ProfilePage />} />
                    <Route path="settings" element={<Setting />} />
                    <Route path="enrolled-courses" element={only("Student", <EnrolledCourses />)} />
                    <Route path="cart" element={only("Student", <div className="text-white"><Cart /></div>)} />
                    <Route path="instructor" element={only("Instructor", <InstructorDashboard />)} />
                    <Route path="my-courses" element={only("Instructor", <MyCourses />)} />
                    <Route path="add-course" element={only("Instructor", <AddCourse key={pathname} />)} />
                    <Route path="edit-course/:courseId" element={only("Instructor", <AddCourse key={pathname} />)} />
                    <Route path="categories" element={only("Admin", <Categories />)} />
                </Route>

                <Route path="/*" element={<PageNotFound />} />
            </Route>
        </Routes>
    )
}

export default AppRoute
