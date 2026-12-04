/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      // Legacy Career-GPS routes -> BAMS Scholar Hub
      {
        source: "/study-abroad",
        destination: "/bams-scholar",
        permanent: true,
      },
      {
        source: "/study-abroad/:path*",
        destination: "/bams-scholar",
        permanent: true,
      },
      {
        source: "/scholarships",
        destination: "/bams-scholar",
        permanent: true,
      },
      {
        source: "/scholarships/:path*",
        destination: "/bams-scholar",
        permanent: true,
      },
      {
        source: "/pathways",
        destination: "/bams-scholar",
        permanent: true,
      },
      {
        source: "/pathways/:path*",
        destination: "/bams-scholar",
        permanent: true,
      },
      {
        source: "/roadmap",
        destination: "/bams-scholar",
        permanent: true,
      },
      {
        source: "/roadmap/:path*",
        destination: "/bams-scholar",
        permanent: true,
      },
      {
        source: "/dashboard/vault",
        destination: "/bams-scholar",
        permanent: true,
      },
      {
        source: "/dashboard/vault/:path*",
        destination: "/bams-scholar",
        permanent: true,
      },
      // Canonical URL merges for old/duplicate paths
      {
        source: "/dincharya",
        destination: "/dinacharya",
        permanent: true,
      },
      {
        source: "/dravyaguna",
        destination: "/interactive-topics/sketchfab",
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;
