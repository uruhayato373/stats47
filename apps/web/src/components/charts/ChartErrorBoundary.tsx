"use client";

import { Component, type ReactNode } from "react";

import { ChartErrorState } from "./ChartState";

interface ChartErrorBoundaryProps {
  children: ReactNode;
  /** 失敗した図の題。どの図が出ていないか分かるようにする */
  title?: ReactNode;
  /** 図の枠の高さ (ChartErrorState と同じ) */
  height?: number | null;
  /** 親の枠 (ChartPanel など) の中で使うときは false */
  bordered?: boolean;
  /** 図の中身が替わる値。替わったら描き直す (別の系列・年を選べば復帰できる) */
  resetKey?: string;
}

/**
 * 図 1 枚の描画の例外を、その図の枠の中で止める。本文・表・ほかの図は残る。
 * 取得の失敗は各図が ChartErrorState を返す。ここは描画中に投げられた例外の受け皿 (TRAFFIC-WEB-PERF-01)。
 */
export class ChartErrorBoundary extends Component<ChartErrorBoundaryProps, { failed: boolean; resetKey?: string }> {
  state = { failed: false, resetKey: this.props.resetKey };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  static getDerivedStateFromProps(props: ChartErrorBoundaryProps, state: { failed: boolean; resetKey?: string }) {
    return props.resetKey === state.resetKey ? null : { failed: false, resetKey: props.resetKey };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const { title, height, bordered } = this.props;
    return <ChartErrorState title={title} height={height} bordered={bordered} />;
  }
}
