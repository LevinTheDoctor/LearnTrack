// LearnTrack Desktop (Tauri) — Haupteinstieg (verhindert zusaetzliches Konsolenfenster auf Windows).
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    learntrack_lib::run()
}
