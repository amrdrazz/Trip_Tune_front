import Navbar from "./components/Navbar"
import Footer from "./components/Footer"
import NotFound from "./pages/NotFound"

import Home from "./pages/Home"
import Quiz from "./pages/Quiz"
import Destination from "./pages/Destination"
import Hotels from "./pages/Hotels"
import Contact from "./pages/Contact"
import ForgotPassword from "./pages/ForgotPassword"
import ResetPassword from "./pages/ResetPassword"
import Login from "./pages/Login"
import Register from "./pages/Register"
import AIPlan from "./pages/AIPlan"
import Admin from "./pages/Admin"

import { Routes, Route } from "react-router-dom"

function App() {

  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/destination" element={<Destination />} />
        <Route path="/hotels" element={<Hotels />} />
        <Route path="/plan" element={<AIPlan />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/admin" element={<Admin />} />

        <Route path="/*" element={<NotFound />} />
      </Routes>

      <Footer />

    </>
  )
}

export default App
