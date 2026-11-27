import path from "node:path";
import type { NextConfig } from "next";
import { execFileSync } from "node:child_process";

execFileSync(process.execPath, [path.join(__dirname, "scripts/withdraw-public.cjs")], { cwd: __dirname, stdio: "inherit" });

if (process.env.VERCEL || process.env.NETLIFY || process.env.PUBLIC_RELEASE) {
  execFileSync(process.execPath, [path.join(__dirname, "scripts/check-data.cjs"), "--release"], {
    cwd: __dirname, stdio: "inherit",
  });
}

const nextConfig: NextConfig = {
  // With output:export, Next uses a custom distDir as the static export folder.
  // Preserve a previous review export while checking the special locally.
  distDir: process.env.NEXT_EXPORT_DIR || ".next",
  output: "export",
  images: { unoptimized: true },
  outputFileTracingRoot: path.join(__dirname),
};
export default nextConfig;
