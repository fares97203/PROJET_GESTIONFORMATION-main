import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { Button } from "../ui/Button";
import { LayoutDashboard, GraduationCap, Users, UserCheck, Settings, LogOut } from "lucide-react";

const Sidebar = () => {
  const { userRole, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/", roles: ["admin", "responsable", "simple"] },
    { icon: GraduationCap, label: "Formations", path: "/formations", roles: ["admin", "simple"] },
    { icon: UserCheck, label: "Formateurs", path: "/formateurs", roles: ["admin", "simple"] },
    { icon: Users, label: "Participants", path: "/participants", roles: ["admin", "simple"] },
    { icon: Settings, label: "Administration", path: "/admin", roles: ["admin"] },
  ];

  return (
    <div className="flex flex-col h-screen w-64 bg-slate-900 text-white">
      <div className="p-6 flex items-center gap-3 border-b border-slate-800">
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
          <GraduationCap className="w-5 h-5" />
        </div>
        <span className="font-bold text-xl">Excllent Training</span>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1">
        {menuItems.map((item) => {
          if (!item.roles.includes(userRole)) return null;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                  isActive ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <Button variant="ghost" className="w-full justify-start text-slate-400 hover:text-white hover:bg-slate-800 gap-3" onClick={handleLogout}>
          <LogOut className="w-5 h-5" />
          <span>Déconnexion</span>
        </Button>
      </div>
    </div>
  );
};

export default Sidebar;