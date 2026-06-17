import { useState } from "react";
import { useRouter } from "next/router";
import toast from "react-hot-toast";
import { ShieldCheck, ArrowRight, Loader2, ArrowLeft } from "lucide-react";

export default function Verify() {
  const router = useRouter();
  const { email } = router.query;

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const verifyOtp = async () => {
    if (!otp) {
      toast.error("Please enter the 4-digit OTP");
      return;
    }
    
    if (otp.length !== 4) {
      toast.error("OTP must be exactly 4 digits");
      return;
    }

    try {
      setLoading(true);
      const toastId = toast.loading("Verifying code...");

      const res = await fetch("http://localhost:5000/api/auth/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Verification failed", { id: toastId });
        return;
      }

      toast.success("Verified successfully!", { id: toastId });
      localStorage.setItem("token", data.token);

      if (!data.existing) {
        router.push(`/register?email=${email}`);
      } else {
        if (data.role === "admin") {
          router.push("/admin/dashboard");
        } else {
          router.push("/user/dashboard");
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 min-h-screen flex items-center justify-center">
      <div className="glass-card w-full max-w-md">
        
        <button 
          onClick={() => router.push('/')}
          className="mb-6 text-gray-500 hover:text-gray-800 flex items-center gap-1 transition-colors text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Login
        </button>

        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full mx-auto flex items-center justify-center shadow-lg mb-4">
            <ShieldCheck className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            Verify OTP
          </h2>
          <p className="text-gray-500 text-sm">
            We've sent a secure 4-digit code to <br/>
            <span className="font-semibold text-gray-700">{email || "your email"}</span>
          </p>
        </div>

        <div className="space-y-6">
          <div>
            <input
              className="input-field text-center text-2xl tracking-[0.5em] font-semibold"
              type="text"
              placeholder="••••"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
              onKeyDown={(e) => e.key === "Enter" && verifyOtp()}
              maxLength={4}
              disabled={loading}
              autoFocus
            />
          </div>

          <button 
            className="btn-primary flex justify-center items-center gap-2 group" 
            onClick={verifyOtp} 
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Verifying...
              </>
            ) : (
              <>
                Verify Secure Code
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </div>

        <div className="mt-8 text-center text-sm text-gray-500">
          Didn't receive the code?{" "}
          <button 
            className="text-[#667eea] font-semibold hover:underline"
            onClick={() => router.push('/')}
          >
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}