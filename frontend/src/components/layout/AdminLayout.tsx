import { useState } from "react";
import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { cn } from "../../utils/cn";

const navItems = [
  { path: "/dashboard", label: "لوحة التحكم" },
  { path: "/cards", label: "البطاقات" },
  { path: "/cards/new", label: "إضافة كرت" },
];

export function AdminLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50" dir="rtl">
      {/* Mobile Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 lg:hidden">
        <div className="flex items-center justify-between px-4 h-14">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 -mr-2 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100 min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="القائمة"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
          <span className="text-sm font-bold text-maroon">كروت التشغيل</span>
          <div className="w-10" />
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <div className="fixed top-14 right-0 bottom-0 w-64 bg-white shadow-xl">
            <nav className="p-4 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "block px-4 py-3 rounded-lg text-sm font-medium min-h-[44px] flex items-center",
                    location.pathname === item.path
                      ? "bg-maroon text-white"
                      : "text-gray-700 hover:bg-gray-100",
                  )}
                >
                  {item.label}
                </Link>
              ))}
              <button
                onClick={handleLogout}
                className="w-full text-right px-4 py-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 min-h-[44px]"
              >
                تسجيل الخروج
              </button>
            </nav>
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-56 lg:flex-col">
        <div className="flex flex-col flex-1 bg-white border-l border-gray-200">
          <div className="flex items-center h-16 px-4 border-b border-gray-200">
            <span className="text-base font-bold text-maroon">كروت التشغيل</span>
          </div>
          <nav className="flex-1 p-3 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "block px-4 py-2.5 rounded-lg text-sm font-medium",
                  location.pathname === item.path
                    ? "bg-maroon text-white"
                    : "text-gray-700 hover:bg-gray-100",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="p-3 border-t border-gray-200">
            <button
              onClick={handleLogout}
              className="w-full text-right px-4 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50"
            >
              تسجيل الخروج
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={cn("lg:mr-56", "pb-8")}>
        <div className="px-4 py-4 max-w-5xl mx-auto"><Outlet /></div>
      </main>
    </div>
  );
}
