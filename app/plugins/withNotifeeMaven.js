// Mantiene el repositorio local de Notifee cuando Expo regenera android/.
const { withProjectBuildGradle } = require('expo/config-plugins');

module.exports = function withNotifeeMaven(config) {
  return withProjectBuildGradle(config, (config) => {
    const repo = 'maven { url "$rootDir/../node_modules/@notifee/react-native/android/libs" }';
    const gradle = config.modResults.contents;

    if (!gradle.includes(repo)) {
      const repositories = /allprojects\s*\{\s*repositories\s*\{/;
      if (!repositories.test(gradle)) {
        throw new Error('No se encontró allprojects.repositories en android/build.gradle');
      }
      config.modResults.contents = gradle.replace(
        repositories,
        (block) => `${block}\n    ${repo}`,
      );
    }
    return config;
  });
};
