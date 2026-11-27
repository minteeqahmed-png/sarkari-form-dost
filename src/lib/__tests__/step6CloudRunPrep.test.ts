import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import nextConfig from "../../../next.config";

const ROOT = path.resolve(__dirname, "../../..");

describe("Step 6: Cloud Run Prep Static Verification", () => {
  it("configures Next.js standalone output in next.config.ts", () => {
    expect(nextConfig.output).toBe("standalone");
  });

  it("validates multi-stage Dockerfile Cloud Run & security invariants", () => {
    const dockerfile = fs.readFileSync(path.join(ROOT, "Dockerfile"), "utf8");

    // Pinned Node 22 LTS major version in both stages
    const fromLines = dockerfile
      .split(/\r?\n/)
      .filter((line) => line.trim().startsWith("FROM "));
    expect(fromLines).toHaveLength(2);
    expect(fromLines[0]).toContain("node:22-alpine AS builder");
    expect(fromLines[1]).toContain("node:22-alpine AS runner");

    // Stage 1 installs deps and builds
    expect(dockerfile).toContain("RUN npm ci");
    expect(dockerfile).toContain("RUN npm run build");

    // Stage 2 copies only public, .next/standalone, and .next/static
    expect(dockerfile).toContain("COPY --from=builder /app/public ./public");
    expect(dockerfile).toContain(".next/standalone ./");
    expect(dockerfile).toContain(".next/static ./.next/static");

    // Respects PORT and binds 0.0.0.0 as non-root user
    expect(dockerfile).toContain("ENV PORT=8080");
    expect(dockerfile).toContain('ENV HOSTNAME="0.0.0.0"');
    expect(dockerfile).toContain("USER nextjs");
    expect(dockerfile).toContain('CMD ["node", "server.js"]');
  });

  it("validates .dockerignore excludes secrets, build artifacts, tests, and non-README markdown", () => {
    const dockerignore = fs.readFileSync(
      path.join(ROOT, ".dockerignore"),
      "utf8"
    );

    expect(dockerignore).toContain("node_modules");
    expect(dockerignore).toContain(".next");
    expect(dockerignore).toContain(".git");
    expect(dockerignore).toContain(".env.*");
    expect(dockerignore).toContain("**/*.test.ts");
    expect(dockerignore).toContain("**/__tests__");
    expect(dockerignore).toContain("*.md");
    expect(dockerignore).toContain("!README.md");
  });

  it("validates README.md and honest CREDITS.md sections", () => {
    const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
    expect(readme).toContain("Daftar jaane se pehle, ghar baithe check karo.");
    expect(readme).toContain("GEMINI_ENABLED");
    expect(readme).toContain("GEMINI_API_KEY");
    expect(readme).toContain("gcloud run deploy");

    const credits = fs.readFileSync(path.join(ROOT, "CREDITS.md"), "utf8");
    const pendingMatches = credits.match(
      /PENDING — credits being arranged by the GDG community/g
    );
    expect(pendingMatches?.length).toBeGreaterThanOrEqual(3);
    expect(credits).toContain("Google Antigravity");
    expect(credits).toContain("Gemini API");
    expect(credits).toContain("Google Cloud Run");
  });
});
