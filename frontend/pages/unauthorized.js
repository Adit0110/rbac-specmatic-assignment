import { useRouter } from "next/router";

export default function Unauthorized() {
  const router = useRouter();

  return (
    <div className="container">
      <div className="card" style={{ textAlign: "center" }}>
        <h1 style={{ fontSize: "60px", margin: "0" }}>🚫</h1>
        <h2>Access Denied</h2>
        <p style={{ marginBottom: "20px" }}>
          You are not authorized to access this page.
        </p>
        <button
          className="button"
          onClick={() => router.push("/")}
        >
          Go Back to Login
        </button>
      </div>
    </div>
  );
}