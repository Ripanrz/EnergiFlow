use axum::{extract::State, http::StatusCode, routing::get, Json, Router};
use serde::Serialize;
use sqlx::{sqlite::{SqliteConnectOptions, SqlitePoolOptions}, SqlitePool};
use std::{env, str::FromStr, time::Duration};
use tower_http::{cors::CorsLayer, limit::RequestBodyLimitLayer, trace::TraceLayer};

#[derive(Clone)] struct AppState { db: SqlitePool }
#[derive(Serialize)] struct Health { status: &'static str, service: &'static str, database: &'static str }
#[derive(Serialize)] struct Summary { assets: i64, open_reports: i64, active_users: i64 }

async fn health(State(state): State<AppState>) -> Result<Json<Health>, (StatusCode, String)> {
    sqlx::query("SELECT 1").execute(&state.db).await.map_err(internal)?;
    Ok(Json(Health { status: "ok", service: "energiflow-rust-api", database: "connected" }))
}
async fn summary(State(state): State<AppState>) -> Result<Json<Summary>, (StatusCode, String)> {
    let assets = sqlx::query_scalar::<_, i64>("SELECT COUNT(*) FROM Asset WHERE deletedAt IS NULL").fetch_one(&state.db).await.map_err(internal)?;
    let open_reports = sqlx::query_scalar::<_, i64>("SELECT COUNT(*) FROM InspectionReport WHERE status IN ('OPEN','IN_REVIEW')").fetch_one(&state.db).await.map_err(internal)?;
    let active_users = sqlx::query_scalar::<_, i64>("SELECT COUNT(*) FROM User WHERE isActive = 1").fetch_one(&state.db).await.map_err(internal)?;
    Ok(Json(Summary { assets, open_reports, active_users }))
}
fn internal<E: std::fmt::Display>(e: E) -> (StatusCode, String) { tracing::error!(error = %e, "request failed"); (StatusCode::INTERNAL_SERVER_ERROR, "Internal server error".into()) }

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    dotenvy::dotenv().ok();
    tracing_subscriber::fmt().with_env_filter(env::var("RUST_LOG").unwrap_or_else(|_| "energiflow_api=info,tower_http=info".into())).init();
    let database_url = env::var("RUST_DATABASE_URL").unwrap_or_else(|_| "sqlite:../data/energiflow.db?mode=rwc".into());
    let options = SqliteConnectOptions::from_str(&database_url)?.create_if_missing(true).busy_timeout(Duration::from_secs(8)).foreign_keys(true);
    let db = SqlitePoolOptions::new().max_connections(5).connect_with(options).await?;
    let state = AppState { db };
    let app = Router::new().route("/health", get(health)).route("/api/v1/summary", get(summary)).with_state(state)
        .layer(RequestBodyLimitLayer::new(6 * 1024 * 1024)).layer(CorsLayer::permissive()).layer(TraceLayer::new_for_http());
    let addr = env::var("RUST_API_BIND").unwrap_or_else(|_| "127.0.0.1:8081".into());
    let listener = tokio::net::TcpListener::bind(&addr).await?;
    tracing::info!(%addr, "EnergiFlow Rust API started");
    axum::serve(listener, app).await?;
    Ok(())
}
