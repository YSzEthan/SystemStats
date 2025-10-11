# SystemStats

使用 Node.js 開發的終端機版本系統監控器。

## 功能

- 即時 CPU 使用率監測
- 記憶體使用情況顯示
- 系統運行時間追蹤
- 電池狀態與剩餘時間
- 網路傳輸速度顯示
- 互動式按鍵控制

## 系統需求

- Node.js (支援 ES modules)
- 支援 TTY 的終端機環境

## 技術架構

- 使用 `systeminformation` 套件取得系統資訊
- 使用 `readline` 模組處理按鍵輸入
- 每秒更新一次監測資料
- 支援容量單位自動換算（B, KB, MB, GB, TB）

## 相依套件

- `systeminformation` - 系統資訊獲取
- `os` - 作業系統資訊
- `readline` - 終端機輸入處理

## 安裝方式

1. 複製專案到本地：
```bash
git clone https://github.com/YSzEthan/SystemStats.git
cd SystemStats
```

2. 安裝相依套件：
```bash
npm i
```

## 使用方法

執行監測程式：
```bash
node SystemStats.js
```

### 操作控制

- `s` - 暫停監測
- `r` - 恢復監測
- `c` - 退出程式

## 監測項目

### CPU 使用率
- 顯示目前 CPU 的負載百分比

### 記憶體資訊
- 使用中記憶體 / 緩存記憶體 / 總記憶體
- 記憶體使用率百分比

### 系統運行時間
- 顯示系統從啟動到現在的運行時間（天/時/分/秒）

### 電池狀態
- 電池剩餘百分比
- 充電狀態（充電中/未充電）[#Bug 無法偵測及時的狀態]
- 預估剩餘時間

### 網路傳輸
- 下載速度（↓）
- 上傳速度（↑）
