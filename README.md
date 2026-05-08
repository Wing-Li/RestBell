# Rest Bell（休息铃）

Rest Bell（休息铃）是一款 macOS 后台定时休息提醒工具。它会按照你设置的间隔全屏提醒你休息、活动、远眺或喝水，并在指定时间后自动关闭。

界面以中文为主，适合长时间使用电脑的办公、学习、创作和开发用户。

## 功能特性

- macOS 菜单栏常驻运行。
- 支持设置提醒间隔和全屏显示时间。
- 支持自定义提醒标题和正文。
- 支持三种展示样式：柔和、简洁、强提醒。
- 支持背景透明度设置，范围 10%-100%。
- 支持显示倒计时。
- 支持立即测试提醒。
- 支持暂停 / 恢复提醒。
- 支持关闭设置界面后继续后台运行。
- 支持全屏提醒手动关闭和 5 分钟后再提醒。
- 支持 macOS 多桌面 Space 下显示提醒。
- 支持开机启动设置。
- 支持 macOS `.dmg` 和 `.zip` 打包。

## 界面预览

### 设置界面

![设置界面](images/rb_001.png)

### 全屏提醒

![全屏提醒](images/rb_002.png)

## 技术栈

- Electron
- React
- TypeScript
- Vite
- electron-store
- electron-builder

## 本地开发

安装依赖：

```bash
npm install
```

启动开发版：

```bash
npm run dev
```

类型检查：

```bash
npm run typecheck
```

构建：

```bash
npm run build
```

打包 macOS 应用：

```bash
npm run package
```

打包产物会输出到 `release/` 目录。

## 项目结构

```text
src/
  main/              Electron 主进程、窗口管理、菜单栏、调度器
  renderer/          React 设置页和提醒页
  shared/            共享类型和默认配置
assets/              应用图标
images/              README 截图
scripts/             图标处理脚本
```

## 当前状态

当前版本是可运行的 macOS MVP，核心提醒链路已经打通：

1. 打开应用。
2. 在设置页配置提醒内容和展示方式。
3. 关闭界面后应用继续在后台运行。
4. 到时间后弹出全屏提醒。
5. 提醒自动关闭或手动关闭后重新计时。

## 注意事项

- 当前主要面向 macOS。
- 开机启动、跨桌面提醒和全屏应用覆盖行为需要在正式打包 App 中持续实机验证。
- 当前 macOS 打包使用 ad-hoc 签名，正式分发前需要处理开发者证书和公证。

## License

MIT
