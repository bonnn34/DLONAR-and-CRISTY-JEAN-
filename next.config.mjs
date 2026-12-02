import bundleAnalyzer from '@next/bundle-analyzer';

const withBundleAnalyzer = bundleAnalyzer({ enabled: process.env.ANALYZE === 'true' });

/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "drive.google.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "**",
      },
    ],
    // Next.js built-in image optimization (Sharp on Vercel) for /public assets
    unoptimized: false,
  },
  experimental: {
    optimizePackageImports: [
      'date-fns',
      'lucide-react',
      '@radix-ui/react-dialog',
      '@radix-ui/react-select',
      'three',
      '@react-three/fiber',
    ],
  },
  outputFileTracingExcludes: {
    '/gallery': [
      './public/gallery/**/*',
    ],
    '/*': [
      './public/gallery/**/*',
      './public/desktop-background/**/*',
      './public/mobile-background/**/*',
      './public/LoveStory/**/*',
      './public/Details/**/*',
      './public/**/*.{jpg,jpeg,png,webp,gif,mp3,mp4,mov}',
    ],
  },
  headers: async () => {
    const isDevelopment = process.env.NODE_ENV === 'development';
    
    return [
      {
        // (guest photo images set their own long-lived Cache-Control)
        source: "/((?!api/guest-photos/).*)",
        headers: [
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          // Add cache-control for HTML pages
          ...(isDevelopment
            ? [
                {
                  key: "Cache-Control",
                  value: "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
                },
              ]
            : [
                {
                  key: "Cache-Control",
                  value: "public, s-maxage=10, stale-while-revalidate=59",
                },
              ]),
        ],
      },
      {
        source: "/_next/static/:path*",
        headers: [
          { 
            key: "Cache-Control", 
            value: isDevelopment 
              ? "no-store, no-cache, must-revalidate" 
              : "public, max-age=31536000, immutable" 
          }
        ],
      },
      {
        // Files in /public keep their names when replaced (e.g. "couples (3).webp" after
        // `pnpm images:webp`), so they must NOT be cached as immutable — otherwise browsers and the
        // image optimizer keep showing the old photo. Cache for an hour, then re-check in the background.
        // (not /_next/… — those build files get new names every build and stay cached for a year)
        source: "/:all((?!_next/).*)\\.(js|css|svg|png|jpg|jpeg|gif|webp|avif|ico|woff2?)",
        headers: [
          {
            key: "Cache-Control",
            value: isDevelopment
              ? "no-store, no-cache, must-revalidate"
              : "public, max-age=3600, stale-while-revalidate=86400",
          }
        ],
      },
    ]
  },
};

export default withBundleAnalyzer(nextConfig);
