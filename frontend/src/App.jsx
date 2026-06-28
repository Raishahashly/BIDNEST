import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login/Login";
import Navbar from "./components/common/Navbar/Navbar";
import Footer from "./components/common/Footer/Footer";
import Home from "./pages/Home/Home";
import Register from "./pages/Register/Register";
import CustomerDashboard from "./pages/Customer/CustomerDashboard";
import ProviderDashboard from "./pages/Provider/ProviderDashboard";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import Services from "./pages/Services/Services";
import Providers from "./pages/Providers/Providers";
import Projects from "./pages/Projects/Projects";
import About from "./pages/About/About";
import ProtectedRoute from "./components/common/ProtectedRoute";

// New Customer Pages
import ViewBids from "./pages/Customer/ViewBids";
import BookingDetails from "./pages/Customer/BookingDetails";

function App() {
  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        {/* CUSTOMER Protected Routes */}
        <Route
          path="/customer"
          element={
            <ProtectedRoute role="CUSTOMER">
              <CustomerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/request/:id/bids"
          element={
            <ProtectedRoute role="CUSTOMER">
              <ViewBids />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/booking/:id"
          element={
            <ProtectedRoute role="CUSTOMER">
              <BookingDetails />
            </ProtectedRoute>
          }
        />

        {/* PROVIDER Protected Routes */}
        <Route
          path="/provider"
          element={
            <ProtectedRoute role="PROVIDER">
              <ProviderDashboard />
            </ProtectedRoute>
          }
        />

        {/* ADMIN Protected Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute role="ADMIN">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Public Routes */}
        <Route path="/services" element={<Services />} />
        <Route path="/providers" element={<Providers />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/about" element={<About />} />
      </Routes>

      <Footer />
    </>
  );
}

export default App;