/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'www.themealdb.com',
        pathname: '/**', // Permite qualquer caminho de imagem dentro deste domínio
      },
    ],
  },
};

export default nextConfig;
