/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    useTypeScriptCli: false,
  },
  async redirects() {
    return [
      { source: "/dincharya", destination: "/dinacharya", permanent: true },
      {
        source: "/The%20Glass%20World.pdf",
        destination: "/e-books/pdfs/The%20Unspoken%20Aura.pdf",
        permanent: true,
      },
      {
        source: "/The_Invisible_Art_of_Speaking.pdf",
        destination: "/e-books/pdfs/The%20Invisible%20Art%20of%20Speaking.pdf",
        permanent: true,
      },
      {
        source: "/neetu-bhaiya.pdf",
        destination: "/e-books/pdfs/Nitu%20Bhaiya%20Ke%20Pohe.pdf",
        permanent: true,
      },
    ];
  },
  async headers() {
    const scriptSources = ["'self'", "'unsafe-inline'"];
    if (process.env.NODE_ENV !== "production") {
      scriptSources.push("'unsafe-eval'");
    }
    // Firebase Auth loads Google's API and iframe libraries for popup sign-in.
    scriptSources.push("https://apis.google.com", "https://checkout.razorpay.com");
    const csp = [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      `script-src ${scriptSources.join(" ")}`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' https://*.googleapis.com https://*.firebaseio.com wss://*.firebaseio.com https://api.razorpay.com",
      "frame-src 'self' https://*.firebaseapp.com https://*.web.app https://api.razorpay.com https://checkout.razorpay.com https://www.youtube-nocookie.com https://www.instagram.com",
      "media-src 'self' blob:",
      "worker-src 'self' blob:",
      "upgrade-insecure-requests",
    ].join("; ");
    return [{
      source: "/(.*)",
      headers: [
        { key: "Content-Security-Policy", value: csp },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
      ],
    }];
  },
};

module.exports = nextConfig;
