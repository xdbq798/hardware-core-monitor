import * as vscode from "vscode";
import { text } from "./i18n";
import type { MonitorSnapshot } from "./shared/protocol";

/**
 * 状态栏控制器。
 *
 * 只负责把快照渲染到 VSCode 状态栏，不参与数据采集。
 */
export class StatusBarController implements vscode.Disposable {
  private readonly item: vscode.StatusBarItem;

  constructor() {
    this.item = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Right,
      100,
    );

    // 点击状态栏打开 React 仪表盘
    this.item.command = "hardware-core-monitor.showDashboard";
    this.item.name = text.statusBar.name();
    this.item.text = "$(pulse) CPU --% | RAM --%";
    this.item.tooltip = text.statusBar.tooltip();
  }

  /** 根据最新快照更新状态栏内容 */
  update(snapshot: MonitorSnapshot): void {
    const segments = [
      `CPU ${snapshot.cpu.usage.toFixed(0)}%`,
      `RAM ${snapshot.memory.usage.toFixed(0)}%`,
    ];

    // 任一 GPU 报告了使用率时，取第一块可用值一并展示
    const gpuUsage = snapshot.gpus.find(
      (gpu) => typeof gpu.usage === "number",
    )?.usage;
    if (typeof gpuUsage === "number") {
      segments.push(`GPU ${gpuUsage.toFixed(0)}%`);
    }

    this.item.text = `$(pulse) ${segments.join(" | ")}`;
    this.item.tooltip = new vscode.MarkdownString(
      [
        text.statusBar.cpuUsage(snapshot.cpu.usage.toFixed(1)),
        text.statusBar.memoryUsage(snapshot.memory.usage.toFixed(1)),
        typeof gpuUsage === "number"
          ? text.statusBar.gpuUsage(gpuUsage.toFixed(1))
          : text.statusBar.gpuUnavailable(),
        "",
        text.statusBar.openDashboard(),
      ].join("\n"),
    );
    this.item.show();
  }

  dispose(): void {
    this.item.dispose();
  }
}
