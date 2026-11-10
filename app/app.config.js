export default ({ config }) => ({
  ...config,
  name: "app-reservas",
  slug: "app-reservas",
  scheme: "com.fflorescuba.appreservas",
  version: "1.4.0",
  jsEngine: "hermes",
  newArchEnabled: true,
  android: {
    package: "com.fflorescuba.appreservas",
  },
  experiments: {
    typedRoutes: true,
  },
  extra: {
    router: {},
    eas: {
      projectId: "2f734c6b-9593-4050-84b2-f3f67d645efd",
    },
  },
  owner: "fflorescuba",
  updates: {
    enabled: true,
  },
  // CORRECCIÓN 1: Cambiado de "expo" a "plugins" para que Expo los reconozca
  plugins: [
    "expo-font",
    "expo-router",
    "expo-sharing",
    "expo-splash-screen",
    "expo-sqlite",
    "expo-status-bar",
    "expo-secure-store",
    "expo-web-browser",
    "./plugins/withHomeShortcuts",
    "./plugins/withNotifeeMaven",
    [
      "expo-build-properties",
      {
        android: {
          usesCleartextTraffic: true,
        },
      },
    ],
  ]
});
