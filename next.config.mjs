/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
  eslint: {
    // eslint-config-next isn't pinned as a devDependency yet — leaving
    // this on would make `next build` stop and prompt to install it
    // interactively, which hangs non-interactive/CI builds. Add
    // "eslint" + "eslint-config-next" to package.json and flip this
    // back to false once you want build-time lint enforcement.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
