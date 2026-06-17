import { useState } from "react";
import { useRouter } from "next/router";
import toast from "react-hot-toast";
import { UserPlus, ArrowRight, Loader2, User, Phone } from "lucide-react";

export default function Register() {
  const router = useRouter();
  const { email } = router.query;

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    gender: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!email) {
      toast.error("Email not found. Please verify OTP again.");
      return;
    }

    if (!form.firstName || !form.lastName || !form.phone || !form.gender) {
      toast.error("All fields are required");
      return;
    }

    if (!/^[0-9]{10}$/.test(form.phone)) {
      toast.error("Phone number must be exactly 10 digits");
      return;
    }

    try {
      setLoading(true);
      const toastId = toast.loading("Creating your account...");

      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          ...form,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Registration failed", { id: toastId });
        return;
      }

      toast.success("Welcome aboard!", { id: toastId });
      localStorage.setItem("token", data.token);
      router.push("/user/dashboard");

    } catch (err) {
      toast.error("Cannot connect to backend. Is it running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen flex items-center justify-center">
      <div className="glass-card w-full max-w-lg">
        
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-tr from-blue-500 to-indigo-600 rounded-2xl mx-auto flex items-center justify-center shadow-lg mb-4 transform -rotate-3">
            <UserPlus className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            Complete Registration
          </h2>
          <div className="inline-flex items-center gap-2 bg-white/50 px-3 py-1 rounded-full text-sm text-gray-600 font-medium">
            <MailIcon className="w-4 h-4 text-gray-400" />
            {email || "your email"}
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-gray-400" />
              </div>
              <input
                className="input-field pl-10 mb-0"
                name="firstName"
                placeholder="First Name"
                value={form.firstName}
                onChange={handleChange}
                disabled={loading}
              />
            </div>
            <div className="relative">
              <input
                className="input-field mb-0"
                name="lastName"
                placeholder="Last Name"
                value={form.lastName}
                onChange={handleChange}
                disabled={loading}
              />
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Phone className="h-5 w-5 text-gray-400" />
            </div>
            <input
              className="input-field pl-10 mb-0"
              name="phone"
              type="tel"
              placeholder="Phone Number (10 digits)"
              value={form.phone}
              onChange={handleChange}
              maxLength={10}
              disabled={loading}
            />
          </div>

          <div className="relative">
            <select 
              className="input-field mb-0 appearance-none bg-white" 
              name="gender" 
              value={form.gender} 
              onChange={handleChange}
              disabled={loading}
            >
              <option value="" disabled>Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
              </svg>
            </div>
          </div>

          <div className="pt-4">
            <button 
              className="btn-primary flex justify-center items-center gap-2 group" 
              onClick={handleSubmit} 
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  Finish Registration
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MailIcon(props) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="16" x="2" y="4" rx="2"/>
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
    </svg>
  );
}