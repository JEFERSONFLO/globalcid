const fs = require('fs');
const path = require('path');

// Ruta del archivo problemático
const filePath = path.join(__dirname, 'node_modules/expo/android/build/generated/expo/src/main/java/expo/modules/ExpoModulesPackageList.kt');

try {
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        
        // Reemplaza la línea problemática
        content = content.replace(
            /add\(EASClientModule\(\)\)/g,
            '// add(EASClientModule()) // Parcheado temporalmente'
        );
        
        fs.writeFileSync(filePath, content);
        console.log('✅ Archivo parcheado correctamente');
        console.log('📁 Archivo:', filePath);
    } else {
        console.log('⚠️ El archivo no existe');
        console.log('📁 Buscando en:', filePath);
        console.log('💡 Puedes intentar buscar el archivo manualmente');
    }
} catch (error) {
    console.error('❌ Error:', error.message);
    console.log('💡 Intenta modificar el archivo manualmente');
}