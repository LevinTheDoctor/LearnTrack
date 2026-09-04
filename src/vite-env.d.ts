/// <reference types="vite/client" />

// Raw-Import von SQL-Dateien als String (Vite `?raw`).
declare module '*.sql?raw' {
  const content: string
  export default content
}
