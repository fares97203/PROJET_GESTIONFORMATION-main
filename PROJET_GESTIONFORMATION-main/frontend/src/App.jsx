import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import Layout from "./components/Layout/Layout";
import PrivateRoute from "./components/Layout/PrivateRoute";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Formations from "./pages/Formations";
import Formateurs from "./pages/Formateurs";
import Participants from "./pages/Participants";
import Admin from "./pages/Admin";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<PrivateRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/formations" element={<Formations />} />
              <Route path="/formateurs" element={<Formateurs />} />
              <Route path="/participants" element={<Participants />} />
              <Route path="/admin" element={<Admin />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;