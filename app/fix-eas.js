
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔧 Aplicando parche para EASClientModule...');

// Función para buscar y parchear el archivo
function patchFile(filePath) {
    if (!fs.existsSync(filePath)) {
        return false;
    }
    
    let content = fs.readFileSync(filePath, 'utf8');
    if (content.includes('EASClientModule')) {
        // Reemplaza la línea problemática
        content = content.replace(
            /add\(EASClientModule\(\)\)/g,
            '// add(EASClientModule()) // Parcheado por script'
        );
        // También reemplaza si está en otra forma
        content = content.replace(
            /EASClientModule\(\)/g,
            '// EASClientModule() // Parcheado'
        );
        fs.writeFileSync(filePath, content);
        console.log(`✅ Parcheado: ${filePath}`);
        return true;
    }
    return false;
}

// Busca el archivo en diferentes ubicaciones posibles
const possiblePaths = [
    'node_modules/expo/android/build/generated/expo/src/main/java/expo/modules/ExpoModulesPackageList.kt',
    'android/app/build/generated/expo/src/main/java/expo/modules/ExpoModulesPackageList.kt',
    'node_modules/expo/android/build/generated/source/expo/src/main/java/expo/modules/ExpoModulesPackageList.kt'
];

let patched = false;
for (const p of possiblePaths) {
    if (patchFile(p)) {
        patched = true;
        break;
    }
}

if (!patched) {
    console.log('⚠️ No se encontró el archivo para parchear');
    console.log('💡 Buscando en toda la carpeta...');
    
    // Busca en toda la carpeta node_modules/expo
    try {
        const findCmd = 'find node_modules/expo -name "ExpoModulesPackageList.kt" 2>/dev/null';
        const result = execSync(findCmd, { encoding: 'utf8' });
        const files = result.split('\n').filter(f => f.trim());
        for (const file of files) {
            if (patchFile(file.trim())) {
                patched = true;
                break;
            }
        }
    } catch (e) {
        // Si find no funciona, intenta con dir (Windows)
        try {
            const dirCmd = 'dir /s /b node_modules\\expo\\*ExpoModulesPackageList.kt 2>nul';
            const result = execSync(dirCmd, { encoding: 'utf8', shell: 'cmd.exe' });
            const files = result.split('\n').filter(f => f.trim());
            for (const file of files) {
                if (patchFile(file.trim())) {
                    patched = true;
                    break;
                }
            }
        } catch (e2) {
            console.log('❌ No se pudo encontrar el archivo automáticamente');
        }
    }
}

if (patched) {
    console.log('✅ Parche aplicado exitosamente');
} else {
    console.log('⚠️ No se pudo aplicar el parche automáticamente');
    console.log('📝 Por favor, modifica manualmente el archivo:');
    console.log('   Busca "EASClientModule" en node_modules/expo/android/build/');
}
EOF