//! LearnTrack Desktop — Tauri 2 Host
//! Die gesamte Anwendungslogik liegt im Web-Frontend (React + sqlite-wasm).
//! Diese Rust-Bibliothek stellt nur das Tauri-Runtime-Gerüst bereit.

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // Fenster-Position/-Größe über Neustarts hinweg merken (macOS-Konvention).
        .plugin(tauri_plugin_window_state::Builder::default().build())
        // FS-Plugin: nötig für die OPFS-Spiegelung (learntrack-backup.sqlite3).
        .plugin(tauri_plugin_fs::init())
        // Native Datei-Dialoge für Export/Import.
        .plugin(tauri_plugin_dialog::init())
        // Externe Links: nur mit Protokoll-Prüfung aus dem Frontend öffnen.
        .plugin(tauri_plugin_opener::init())
        .run(tauri::generate_context!())
        .expect("Fehler beim Start der LearnTrack-Desktop-App")
}