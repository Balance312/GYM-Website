import { Route, Routes } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout';
import PublicLayout from '../layouts/PublicLayout';
import MemberLayout from '../layouts/MemberLayout';
import TrainerLayout from '../layouts/TrainerLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from '../Components/common/ProtectedRoute';
import { ROLE_ACCESS } from '../utils/constants';
import Login from '../Pages/auth/Login';
import Register from '../Pages/auth/Register';
import Home from '../Pages/public/Home';
import About from '../Pages/public/About';
import Contact from '../Pages/public/Contact';
import MembershipPlans from '../Pages/public/MembershipPlans';
import NotFound from '../Pages/NotFound';
import MemberDashboard from '../Pages/member/Dashboard';
import MemberSessions from '../Pages/member/Sessions';
import MemberMembership from '../Pages/member/Membership';
import MemberWorkoutPlan from '../Pages/member/WorkoutPlan';
import MemberProfile from '../Pages/member/Profile';
import TrainerDashboard from '../Pages/trainer/Dashboard';
import TrainerSessions from '../Pages/trainer/Sessions';
import TrainerMembers from '../Pages/trainer/Members';
import TrainerMemberDetails from '../Pages/trainer/MemberDetails';
import TrainerWorkoutPlans from '../Pages/trainer/WorkoutPlans';
import TrainerProfile from '../Pages/trainer/Profile';
import AdminDashboard from '../Pages/admin/Dashboard';
import AdminMembers from '../Pages/admin/Members';
import AdminTrainers from '../Pages/admin/Trainers';
import AdminSessions from '../Pages/admin/Sessions';
import AdminPlans from '../Pages/admin/Plans';
import AdminSpecializations from '../Pages/admin/Specializations';

function AppRouter() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/plans" element={<MembershipPlans />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
      </Route>

      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={ROLE_ACCESS.MEMBER} />}>
        <Route element={<MemberLayout />}>
          <Route path="/member" element={<MemberDashboard />} />
          <Route path="/member/sessions" element={<MemberSessions />} />
          <Route path="/member/membership" element={<MemberMembership />} />
          <Route path="/member/workout" element={<MemberWorkoutPlan />} />
          <Route path="/member/profile" element={<MemberProfile />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={ROLE_ACCESS.TRAINER} />}>
        <Route element={<TrainerLayout />}>
          <Route path="/trainer" element={<TrainerDashboard />} />
          <Route path="/trainer/sessions" element={<TrainerSessions />} />
          <Route path="/trainer/members" element={<TrainerMembers />} />
          <Route path="/trainer/members/:memberId" element={<TrainerMemberDetails />} />
          <Route path="/trainer/workout-plans" element={<TrainerWorkoutPlans />} />
          <Route path="/trainer/profile" element={<TrainerProfile />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={ROLE_ACCESS.ADMIN} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/members" element={<AdminMembers />} />
          <Route path="/admin/trainers" element={<AdminTrainers />} />
          <Route path="/admin/sessions" element={<AdminSessions />} />
          <Route path="/admin/plans" element={<AdminPlans />} />
          <Route path="/admin/specializations" element={<AdminSpecializations />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRouter;
