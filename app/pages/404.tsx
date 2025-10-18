import Image from "next/image";

export default function Custom404() {
  return (
    <div
      style={{
        display: "flex",
        height: "calc(100vh - 82px)",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "#f9fafb",
      }}
    >
        <Image src="/images/undraw_empty_404.svg" alt="404 illustration" width={400} height={300} />
      <h1 style={{ fontSize: "4rem", margin: 0 }}>404</h1>
      <p className="m-0" style={{ fontSize: "1.5rem", color: "#555" }}>
        Oops! Page not found.
      </p>
      <a
        href="/"
        style={{
          marginTop: "1.5rem",
          padding: "0.75rem 1.5rem",
          background: "#FBB900",
          color: "#fff",
          borderRadius: "8px",
          textDecoration: "none",
        }}
      >
        Go back home
      </a>
    </div>
  );
}
