// Pas de fenêtre de terminal sous Windows.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    planning_lib::run()
}
