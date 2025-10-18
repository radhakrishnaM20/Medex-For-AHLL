import Image from "next/image";
import Link from "next/link";

export default function NotAuthorized() {
  return (
    <div
      style={{
        height: "calc(100vh - 82px)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#f9fafb",
        textAlign: "center",
      }}
    >
      <Image
        src="/images/undraw_access-denied.svg"
        alt="Access Denied Illustration"
        width={350}
        height={250}
        priority
      />
      <h1
        style={{ fontSize: "4rem", margin: "1rem 0 0.5rem", color: "#1f2937" }}
      >
        403{" "}
      </h1>
      <h2
        style={{ fontSize: "1.75rem", color: "#374151", marginBottom: "1rem" }}
      >
        Not Authorized{" "}
      </h2>
      <p style={{ color: "#6b7280", maxWidth: "480px" }}>
        You don't have permission to view this page. Please contact your
        administrator or return to the dashboard.{" "}
      </p>
      <Link
        href="/home"
        style={{
          marginTop: "1.5rem",
          padding: "0.75rem 1.5rem",
          backgroundColor: "#1677ff",
          color: "#fff",
          borderRadius: "8px",
          textDecoration: "none",
          fontWeight: "500",
          transition: "all 0.3s ease",
        }}
      >
        Go to Home
      </Link>
    </div>
  );
}
