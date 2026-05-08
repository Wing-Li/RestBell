import { useEffect, useMemo, useState } from "react";
import { defaultSettings, type ReminderSettings, type ReminderStatus, type ReminderTheme } from "../../shared/settings";

const themeOptions: Array<{ value: ReminderTheme; label: string; description: string }> = [
  { value: "soft", label: "柔和", description: "暖色背景，适合日常休息提醒" },
  { value: "simple", label: "简洁", description: "白色背景，安静直接" },
  { value: "strong", label: "强提醒", description: "深色全屏，更不容易忽略" },
];

export function SettingsPage() {
  const [settings, setSettings] = useState<ReminderSettings>(defaultSettings);
  const [status, setStatus] = useState<ReminderStatus>({ enabled: true, paused: false, nextReminderAt: null });
  const [savedText, setSavedText] = useState("");
  const backgroundOpacity = settings.backgroundOpacity ?? defaultSettings.backgroundOpacity;

  useEffect(() => {
    void window.restBell.getSettings().then(setSettings);
    void window.restBell.getStatus().then(setStatus);

    const offSettings = window.restBell.onSettingsUpdated(setSettings);
    const offStatus = window.restBell.onStatusUpdated(setStatus);
    return () => {
      offSettings();
      offStatus();
    };
  }, []);

  const nextReminderLabel = useMemo(() => {
    if (status.paused) {
      return "已暂停";
    }

    if (!status.nextReminderAt) {
      return "未安排";
    }

    return new Intl.DateTimeFormat("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(new Date(status.nextReminderAt));
  }, [status.nextReminderAt, status.paused]);

  async function save() {
    const saved = await window.restBell.saveSettings(settings);
    setSettings(saved);
    setSavedText("已保存");
    window.setTimeout(() => setSavedText(""), 1800);
  }

  async function toggleRunState() {
    if (status.paused) {
      setStatus(await window.restBell.start());
      return;
    }

    setStatus(await window.restBell.pause());
  }

  function update<K extends keyof ReminderSettings>(key: K, value: ReminderSettings[K]) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  return (
    <main className="settings-shell">
      <section className="settings-hero">
        <div>
          <p className="eyebrow">Rest Bell</p>
          <h1>休息铃</h1>
          <p className="hero-copy">按你设定的节奏，全屏提醒你起身活动、放松眼睛和身体。</p>
        </div>
        <div className="status-panel">
          <span className={status.paused ? "status-dot paused" : "status-dot"} />
          <div>
            <p>{status.paused ? "提醒已暂停" : "提醒运行中"}</p>
            <strong>下次提醒：{nextReminderLabel}</strong>
          </div>
        </div>
      </section>

      <section className="settings-grid">
        <div className="panel">
          <div className="panel-header">
            <h2>提醒设置</h2>
            <p>设置提醒触发间隔和全屏展示时间。</p>
          </div>
          <label className="field">
            <span>提醒间隔（分钟）</span>
            <input
              type="number"
              min="1"
              max="1440"
              value={settings.intervalMinutes}
              onChange={(event) => update("intervalMinutes", Number(event.target.value))}
            />
          </label>
          <label className="field">
            <span>全屏显示时间（秒）</span>
            <input
              type="number"
              min="5"
              max="600"
              value={settings.displaySeconds}
              onChange={(event) => update("displaySeconds", Number(event.target.value))}
            />
          </label>
          <label className="switch-row">
            <span>显示倒计时</span>
            <input
              type="checkbox"
              checked={settings.showCountdown}
              onChange={(event) => update("showCountdown", event.target.checked)}
            />
          </label>
          <label className="switch-row">
            <span>开机自动启动</span>
            <input
              type="checkbox"
              checked={settings.launchAtLogin}
              onChange={(event) => update("launchAtLogin", event.target.checked)}
            />
          </label>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2>提醒内容</h2>
            <p>这些文字会在全屏提醒时展示。</p>
          </div>
          <label className="field">
            <span>标题</span>
            <input value={settings.title} onChange={(event) => update("title", event.target.value)} />
          </label>
          <label className="field">
            <span>正文</span>
            <textarea value={settings.message} onChange={(event) => update("message", event.target.value)} />
          </label>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <h2>展示样式</h2>
          <p>选择全屏提醒的视觉强度。</p>
        </div>
        <div className="theme-options">
          {themeOptions.map((option) => (
            <button
              className={settings.theme === option.value ? "theme-card selected" : "theme-card"}
              key={option.value}
              onClick={() => update("theme", option.value)}
              type="button"
            >
              <span>{option.label}</span>
              <small>{option.description}</small>
            </button>
          ))}
        </div>
        <label className="range-field">
          <span>背景透明度</span>
          <strong>{backgroundOpacity}%</strong>
          <input
            type="range"
            min="10"
            max="100"
            step="5"
            value={backgroundOpacity}
            onChange={(event) => update("backgroundOpacity", Number(event.target.value))}
          />
        </label>
      </section>

      <footer className="action-bar">
        <div className="action-group">
          <button className="secondary-button" onClick={toggleRunState} type="button">
            {status.paused ? "开始提醒" : "暂停提醒"}
          </button>
          <button className="secondary-button" onClick={() => window.restBell.triggerNow()} type="button">
            立即测试提醒
          </button>
          <button className="primary-button" onClick={save} type="button">
            保存设置
          </button>
          <span className="saved-text">{savedText}</span>
        </div>
        <div className="action-group action-group-primary">
          <button className="secondary-button" onClick={() => window.restBell.closeSettings()} type="button">
            关闭界面，在后台运行
          </button>
        </div>
      </footer>
    </main>
  );
}
