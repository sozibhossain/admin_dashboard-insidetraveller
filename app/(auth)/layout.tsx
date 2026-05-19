import { BRAND } from "@/lib/branding";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className="min-h-screen w-full flex items-center justify-center relative"
      style={{
        backgroundImage: `linear-gradient(rgba(10, 20, 35, 0.45), rgba(10, 20, 35, 0.58)), url('${BRAND.authBackgroundSrc}')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="relative z-10 w-full max-w-md px-4">{children}</div>
    </div>
  );
}
