import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import toast from "react-hot-toast";
import { LogOut, Users, FileText, Activity, Settings, Crown } from "lucide-react";

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/");
      return;
    }

    try {
      const userRes = await fetch("http://localhost:5000/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!userRes.ok) {
        localStorage.removeItem("token");
        router.push("/");
        return;
      }

      const userData = await userRes.json();
      setUser(userData.user);

      if (userData.user.role !== "admin") {
        toast.error("Unauthorized access");
        router.push("/unauthorized");
        return;
      }

      const statsRes = await fetch("http://localhost:5000/api/admin/stats", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData.stats);
      } else {
        toast.error("Failed to load platform statistics");
      }

    } catch (err) {
      toast.error("Connection error. Please log in again.");
      router.push("/");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    toast.success("Admin logged out successfully");
    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-card animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-600 font-medium">Initializing Admin Console...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen pb-12 font-sans bg-gray-50/50">
      {/* Admin Header */}
      <header className="bg-gray-900 text-white shadow-lg sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-amber-500 p-2 rounded-lg text-gray-900 shadow-md">
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-xl leading-tight">
                Admin Console
              </h1>
              <p className="text-xs text-gray-400">
                {user.firstName} {user.lastName} ({user.email})
              </p>
            </div>
          </div>
          <button 
            onClick={handleLogout} 
            className="flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-gray-800 rounded-lg transition-colors font-medium border border-gray-700"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 mt-8">
        
        {/* KPI Cards */}
        <section className="mb-8">
          <div className="flex items-center gap-2 mb-6 text-white drop-shadow-md">
            <Activity className="w-5 h-5" />
            <h2 className="text-xl font-bold">Platform Overview</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-6 hover:shadow-md transition-shadow">
              <div className="bg-emerald-100 p-4 rounded-2xl text-emerald-600">
                <Users className="w-8 h-8" />
              </div>
              <div>
                <p className="text-gray-500 text-sm font-medium mb-1">Total Users</p>
                <h3 className="text-4xl font-bold text-gray-800">
                  {stats?.totalUsers || 0}
                </h3>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-6 hover:shadow-md transition-shadow">
              <div className="bg-blue-100 p-4 rounded-2xl text-blue-600">
                <FileText className="w-8 h-8" />
              </div>
              <div>
                <p className="text-gray-500 text-sm font-medium mb-1">Total Posts</p>
                <h3 className="text-4xl font-bold text-gray-800">
                  {stats?.totalPosts || 0}
                </h3>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-6 hover:shadow-md transition-shadow">
              <div className="bg-purple-100 p-4 rounded-2xl text-purple-600">
                <Settings className="w-8 h-8" />
              </div>
              <div>
                <p className="text-gray-500 text-sm font-medium mb-1">System Status</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
                  <span className="text-gray-700 font-semibold">Online & Secure</span>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* Extended Controls Placeholder */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
          <div className="max-w-md mx-auto">
            <Settings className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">Advanced Controls</h3>
            <p className="text-gray-500 mb-6">
              More administrative controls such as user management, content moderation, and platform settings will appear here.
            </p>
            <button 
              className="btn-secondary px-6"
              onClick={() => toast("Feature coming soon in the next update!", { icon: "🚀" })}
            >
              Configure Platform
            </button>
          </div>
        </section>

      </main>
    </div>
  );
}