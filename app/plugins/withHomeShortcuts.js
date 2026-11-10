// Dos accesos Android al mismo GLOBALCID, sin duplicar la aplicación.
const fs = require('node:fs/promises');
const path = require('node:path');
const {
  withAndroidManifest,
  withStringsXml,
  withDangerousMod,
} = require('expo/config-plugins');

const shortcutLabels = [
  ['globalcid_passenger_short', 'Pasajero'],
  ['globalcid_passenger_long', 'GLOBALCID Pasajero'],
  ['globalcid_driver_short', 'Conductor'],
  ['globalcid_driver_long', 'GLOBALCID Conductor'],
];

module.exports = function withHomeShortcuts(config) {
  config = withAndroidManifest(config, (config) => {
    const activities = config.modResults.manifest.application?.[0]?.activity || [];
    const activity = activities.find((item) =>
      (item.$?.['android:name'] || '').endsWith('MainActivity'),
    );
    if (!activity) throw new Error('No se encontró MainActivity para los accesos de GLOBALCID');

    const metadata = activity['meta-data'] || [];
    const existing = metadata.find((item) => item.$?.['android:name'] === 'android.app.shortcuts');
    if (existing && existing.$['android:resource'] !== '@xml/globalcid_shortcuts') {
      throw new Error('La aplicación ya define accesos Android; revisa el recurso existente');
    }
    if (!existing) {
      metadata.push({
        $: {
          'android:name': 'android.app.shortcuts',
          'android:resource': '@xml/globalcid_shortcuts',
        },
      });
    }
    activity['meta-data'] = metadata;
    return config;
  });

  config = withStringsXml(config, (config) => {
    const strings = config.modResults.resources.string || [];
    for (const [name, label] of shortcutLabels) {
      if (!strings.some((item) => item.$?.name === name)) {
        strings.push({ $: { name }, _: label });
      }
    }
    config.modResults.resources.string = strings;
    return config;
  });

  return withDangerousMod(config, ['android', async (config) => {
    const appRoot = path.join(config.modRequest.platformProjectRoot, 'app', 'src', 'main');
    const xmlDir = path.join(appRoot, 'res', 'xml');
    const drawableDir = path.join(appRoot, 'res', 'drawable-nodpi');
    await fs.mkdir(xmlDir, { recursive: true });
    await fs.mkdir(drawableDir, { recursive: true });

    const packageName = config.android?.package;
    if (!packageName) throw new Error('Falta android.package en app.config.js');
    const scheme = config.scheme;
    if (!scheme || typeof scheme !== 'string') {
      throw new Error('Falta el scheme de navegación de GLOBALCID');
    }
    const mainActivity = `${packageName}.MainActivity`;
    const shortcuts = [
      ['passenger', 'globalcid_passenger', 'globalcid_passenger', 'passenger'],
      ['driver', 'globalcid_driver', 'globalcid_driver', 'driver'],
    ];
    const xml = `<?xml version="1.0" encoding="utf-8"?>
<shortcuts xmlns:android="http://schemas.android.com/apk/res/android">
${shortcuts.map(([id, label, drawable, entry]) => `  <shortcut
    android:shortcutId="globalcid_${id}"
    android:enabled="true"
    android:icon="@drawable/${drawable}"
    android:shortcutShortLabel="@string/${label}_short"
    android:shortcutLongLabel="@string/${label}_long">
    <intent
      android:action="android.intent.action.VIEW"
      android:targetPackage="${packageName}"
      android:targetClass="${mainActivity}"
      android:data="${scheme}:///?entry=${entry}" />
  </shortcut>`).join('\n')}
</shortcuts>
`;
    await fs.writeFile(path.join(xmlDir, 'globalcid_shortcuts.xml'), xml, 'utf8');
    for (const type of ['passenger', 'driver']) {
      await fs.copyFile(
        path.join(config.modRequest.projectRoot, 'assets', 'images', `globalcid-${type}.png`),
        path.join(drawableDir, `globalcid_${type}.png`),
      );
    }
    return config;
  }]);
};
