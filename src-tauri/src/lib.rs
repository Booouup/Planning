//! Application de bureau : icône près de l'horloge, rappels fenêtre fermée, démarrage avec l'ordinateur, mises à jour.
//! Les écrans sont ceux du site ; ce fichier n'ajoute que ce qu'un navigateur ne sait pas faire.

use std::collections::HashSet;
use std::sync::Mutex;
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use serde::Deserialize;
use tauri::menu::{Menu, MenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Manager, State, WindowEvent};
use tauri_plugin_autostart::{MacosLauncher, ManagerExt};
use tauri_plugin_notification::NotificationExt;
use tauri_plugin_updater::UpdaterExt;

/// Rappel envoyé par les écrans. `at` : heure du rappel, `target` : heure de la tâche (millisecondes).
#[derive(Clone, Deserialize)]
struct Reminder {
    key: String,
    at: i64,
    target: i64,
    body: String,
}

#[derive(Default)]
struct Reminders {
    list: Vec<Reminder>,
    sent: HashSet<String>,
}

type Shared = Mutex<Reminders>;

fn now_ms() -> i64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_millis() as i64)
        .unwrap_or(0)
}

/// Même formulation que sur le site.
fn delay(ms: i64) -> String {
    let min = ms as f64 / 60_000.0;
    if min >= 90.0 {
        format!("dans {} h", (min / 60.0).round())
    } else if min > 1.0 {
        format!("dans {} min", min.round())
    } else {
        "maintenant".into()
    }
}

fn notify(app: &AppHandle, body: &str) {
    let _ = app.notification().builder().title("Planning").body(body).show();
}

fn show(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.unminimize();
        let _ = w.show();
        let _ = w.set_focus();
    }
}

fn fire_due(app: &AppHandle) {
    let now = now_ms();
    let due: Vec<Reminder> = {
        let state = app.state::<Shared>();
        let mut r = state.lock().unwrap();
        // Un rappel manqué de plus de 3 minutes n'est plus affiché, comme sur le site.
        let due: Vec<Reminder> = r
            .list
            .iter()
            .filter(|x| x.at <= now && now < x.target + 180_000 && !r.sent.contains(&x.key))
            .cloned()
            .collect();
        for x in &due {
            r.sent.insert(x.key.clone());
        }
        due
    };
    for x in due {
        notify(app, &format!("{} {}", x.body, delay(x.target - now)));
    }
}

#[tauri::command]
fn schedule(list: Vec<Reminder>, state: State<'_, Shared>) {
    state.lock().unwrap().list = list;
}

#[tauri::command]
fn set_badge(app: AppHandle, count: i64) {
    if let Some(t) = app.tray_by_id("main") {
        let text = match count {
            0 => "Planning".to_string(),
            1 => "Planning : 1 tâche à faire".to_string(),
            n => format!("Planning : {n} tâches à faire"),
        };
        let _ = t.set_tooltip(Some(text));
    }
    #[cfg(target_os = "macos")]
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.set_badge_count(if count > 0 { Some(count) } else { None });
    }
}

/// Enregistre la sauvegarde dans Téléchargements, sans jamais écraser un fichier existant.
#[tauri::command]
fn save_backup(app: AppHandle, name: String, content: String) -> Result<String, String> {
    let stem: String = name
        .trim_end_matches(".json")
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '-')
        .collect();
    let dir = app.path().download_dir().map_err(|e| e.to_string())?;
    for i in 1..1000 {
        let file = if i == 1 {
            format!("{stem}.json")
        } else {
            format!("{stem} ({i}).json")
        };
        let path = dir.join(&file);
        if path.exists() {
            continue;
        }
        std::fs::write(&path, &content).map_err(|e| e.to_string())?;
        return Ok(file);
    }
    Err("Trop de sauvegardes portent ce nom.".into())
}

#[tauri::command]
fn autostart(app: AppHandle, on: Option<bool>) -> Result<bool, String> {
    let m = app.autolaunch();
    match on {
        Some(true) => m.enable().map_err(|e| e.to_string())?,
        Some(false) => m.disable().map_err(|e| e.to_string())?,
        None => {}
    }
    m.is_enabled().map_err(|e| e.to_string())
}

/// Numéro de la nouvelle version, s'il y en a une.
#[tauri::command]
async fn update_check(app: AppHandle) -> Result<Option<String>, String> {
    let updater = app.updater().map_err(|e| e.to_string())?;
    let found = updater.check().await.map_err(|e| e.to_string())?;
    Ok(found.map(|u| u.version.clone()))
}

/// Télécharge, vérifie la signature, installe et relance.
#[tauri::command]
async fn update_install(app: AppHandle) -> Result<(), String> {
    let updater = app.updater().map_err(|e| e.to_string())?;
    if let Some(u) = updater.check().await.map_err(|e| e.to_string())? {
        u.download_and_install(|_, _| {}, || {})
            .await
            .map_err(|e| e.to_string())?;
        app.restart();
    }
    Ok(())
}

/// À la première fermeture seulement, explique que Planning reste actif.
fn explain_once(app: &AppHandle) {
    let Ok(dir) = app.path().app_config_dir() else { return };
    let mark = dir.join("fermeture-expliquee");
    if mark.exists() {
        return;
    }
    let _ = std::fs::create_dir_all(&dir);
    let _ = std::fs::write(&mark, "");
    notify(
        app,
        "Planning reste actif pour vos rappels. Pour l'arrêter : clic droit sur son icône, puis Quitter.",
    );
}

pub fn run() {
    let app = tauri::Builder::default()
        // Doit rester le premier : un second lancement ramène la fenêtre déjà ouverte.
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| show(app)))
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_autostart::init(
            MacosLauncher::LaunchAgent,
            Some(vec!["--discret"]),
        ))
        .plugin(
            tauri_plugin_window_state::Builder::default()
                .with_state_flags(
                    tauri_plugin_window_state::StateFlags::all()
                        & !tauri_plugin_window_state::StateFlags::VISIBLE,
                )
                .build(),
        )
        .manage(Shared::default())
        .invoke_handler(tauri::generate_handler![
            schedule,
            set_badge,
            save_backup,
            autostart,
            update_check,
            update_install
        ])
        .setup(|app| {
            let open = MenuItem::with_id(app, "open", "Ouvrir Planning", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Quitter", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&open, &quit])?;
            let mut tray = TrayIconBuilder::with_id("main")
                .tooltip("Planning")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "open" => show(app),
                    "quit" => app.exit(0),
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        show(tray.app_handle());
                    }
                });
            if let Some(icon) = app.default_window_icon() {
                tray = tray.icon(icon.clone());
            }
            tray.build(app)?;

            // Lancée avec l'ordinateur, l'application reste discrète près de l'horloge.
            if !std::env::args().any(|a| a == "--discret") {
                show(app.handle());
            }

            // Les rappels sont surveillés ici : une fenêtre cachée est ralentie par le système.
            let handle = app.handle().clone();
            std::thread::spawn(move || loop {
                fire_due(&handle);
                std::thread::sleep(Duration::from_secs(10));
            });
            Ok(())
        })
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                api.prevent_close();
                let _ = window.hide();
                explain_once(window.app_handle());
            }
        })
        .build(tauri::generate_context!())
        .expect("Planning n'a pas pu démarrer");

    app.run(|_app, _event| {
        // Mac : un clic sur l'icône du Dock rouvre la fenêtre.
        #[cfg(target_os = "macos")]
        if let tauri::RunEvent::Reopen { .. } = _event {
            show(_app);
        }
    });
}

#[cfg(test)]
mod tests {
    use super::delay;

    #[test]
    fn texte_du_delai() {
        assert_eq!(delay(0), "maintenant");
        assert_eq!(delay(60_000), "maintenant");
        assert_eq!(delay(600_000), "dans 10 min");
        assert_eq!(delay(86_400_000), "dans 24 h");
    }
}
