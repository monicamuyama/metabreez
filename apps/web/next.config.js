/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Client-side webpack config
      config.resolve.fallback = {
        ...config.resolve.fallback,
        '@react-native-async-storage/async-storage': false,
        'pino-pretty': false,
      };
      
      // Handle WASM files properly on client side
      config.experiments = {
        ...config.experiments,
        asyncWebAssembly: true,
        layers: true,
      };
    } else {
      // Server-side webpack config
      // Exclude WASM files from server bundle
      config.externals = config.externals || [];
      config.externals.push({
        '@breeztech/breez-sdk-spark': 'commonjs @breeztech/breez-sdk-spark',
      });
      
      // Ignore optional dependencies for server build
      config.resolve.fallback = {
        ...config.resolve.fallback,
        'pino-pretty': false,
      };
    }
    
    return config;
  },
  // Disable static optimization for pages that use WASM
  experimental: {
    serverComponentsExternalPackages: ['@breeztech/breez-sdk-spark'],
  },
};

module.exports = nextConfig;
// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   reactStrictMode: true,
//   webpack: (config) => {
//     config.externals.push('pino-pretty', 'lokijs', 'encoding')
//     return config
//   },
// };

// module.exports = nextConfig;
