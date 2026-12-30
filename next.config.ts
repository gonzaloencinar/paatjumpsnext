export default {
  experimental: {
    ppr: true,
    // Sin inlineCss: con Turbopack incrusta el CSS dejando las url() relativas
    // (../media/…), que desde el HTML no existen y la tipografía cae a Arial.
    useCache: true,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.shopify.com",
        pathname: "/s/files/**",
      },
    ],
  },
};
