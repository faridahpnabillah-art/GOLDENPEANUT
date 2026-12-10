module.exports = {
  reactStrictMode: true,
  // paket database memakai modul native; jangan di-bundle oleh webpack
  experimental: { serverComponentsExternalPackages: ["@libsql/client", "libsql"] },
};
