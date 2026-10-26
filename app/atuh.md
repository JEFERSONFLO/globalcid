📁 auth/
├── components/
│ └── LoginForm.tsx
├── screens/
│ └── LoginScreen.tsx
├── services/
│ └── authService.ts ← API calls
├── hooks/
│ └── useLogin.ts
├── types.ts
// 🔽 AGREGA AQUÍ ESTE BLOQUE 🔽
ext {
  buildToolsVersion = "35.0.0"
  minSdkVersion     = 24       // ← debe ser 24, NO 23
  compileSdkVersion = 35
  targetSdkVersion  = 35
  ndkVersion        = "26.1.10909125"
}
// 🔼 HASTA AQUÍ 🔼