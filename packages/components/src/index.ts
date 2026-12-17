/**
 * @stats47/components パッケージの公開API
 *
 * 共通UIコンポーネント（atoms）を提供します。
 * Barrel Fileパターンを使用して、内部構造への直接依存を避けます。
 */

// Atoms UI Components
export * from "./atoms/ui/accordion";
export * from "./atoms/ui/alert";
export * from "./atoms/ui/alert-dialog";
export * from "./atoms/ui/badge";
export * from "./atoms/ui/breadcrumb";
export * from "./atoms/ui/button";
export * from "./atoms/ui/card";
export * from "./atoms/ui/checkbox";
export * from "./atoms/ui/collapsible";
export * from "./atoms/ui/dialog";
export * from "./atoms/ui/dropdown-menu";
export * from "./atoms/ui/empty";
// icon は全アイコンマップ(679KB)を含むため barrel export しない
// 必要な箇所で "@stats47/components/atoms/ui/icon" から直接 import すること
export * from "./atoms/ui/input";
export * from "./atoms/ui/label";
export * from "./atoms/ui/native-select";
export * from "./atoms/ui/pagination";
export * from "./atoms/ui/progress";
export * from "./atoms/ui/radio-group";
export * from "./atoms/ui/select";
export * from "./atoms/ui/separator";
export * from "./atoms/ui/sheet";
export * from "./atoms/ui/sidebar";
export * from "./atoms/ui/skeleton";
export * from "./atoms/ui/slider";
export * from "./atoms/ui/switch";
export * from "./atoms/ui/table";
export * from "./atoms/ui/tabs";
export * from "./atoms/ui/textarea";
export * from "./atoms/ui/toggle";
export * from "./atoms/ui/toggle-group";
export * from "./atoms/ui/tooltip";

// Molecules UI Components
export * from "./molecules/data-table/data-table";
export * from "./molecules/data-table/types";
export * from "./molecules/stat-card";

// Hooks
export * from "./hooks/use-mobile";

// Utilities
export * from "./lib/cn";

// パネル・数値タイル・線の格子 (公開サイト・管理画面・動画アプリが共有する。2026-10-28 に apps/web から移した)
export * from "./surface/surface";
export * from "./surface/stat-tile";
export * from "./surface/stat-tile-grid";
export * from "./surface/chart-panel";
export * from "./surface/chart-legend";
export * from "./surface/panel-grid";
