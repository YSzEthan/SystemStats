import si from "systeminformation";
import os from "os";
import readline from 'readline';

readline.emitKeypressEvents(process.stdin);
if (process.stdin.isTTY) process.stdin.setRawMode(true);

function formatBytes(bytes) {
    if (bytes === 0) return '0 B';

    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const index = Math.floor(Math.log(bytes) / Math.log(1024));
    const value = bytes / Math.pow(1024, index);

    return `${value.toFixed(2)} ${units[index]}`;
  }

  function formatUptime(seconds) {
    if (seconds === 0) return '0秒';

    const units = [
      { name: '天', value: 86400 },
      { name: '時', value: 3600 },
      { name: '分', value: 60 },
      { name: '秒', value: 1 }
    ];

    const result = [];
    let remaining = seconds;

    for (const unit of units) {
      const count = Math.floor(remaining / unit.value);
      if (count > 0) {
        result.push(`${count}${unit.name}`);
        remaining %= unit.value;
      }
    }

    return result.join('');
  }

  async function getSystemInfo() {
    try {
      const [cpuData, mem, battery, defaultInterface] = await Promise.all([
        si.currentLoad(),
        si.mem(),
        si.battery(),
        si.networkInterfaceDefault()
      ]);

      let network = null;
      if (defaultInterface) {
        try {
          network = await si.networkStats(defaultInterface);
        } catch (err) {
          console.error('網路資訊取得失敗:', err.message);
        }
      }

      const cpu = cpuData.currentLoad.toFixed(2);
      const usedMem = formatBytes(mem.used);
      const totalMem = formatBytes(mem.total);
      const memUsagePercent = ((mem.used / mem.total) * 100).toFixed(2);
      const memActive = formatBytes(mem.active);
      let isCharging = battery.isCharging ? '充電中' : '未充電';
      let timeRemaining = battery.timeRemaining ? `剩餘時間 : ${formatUptime(battery.timeRemaining)}` : '';

      console.clear();
      console.log('===效能監測===');
      console.log(`CPU : ${cpu}%`);
      console.log(`記憶體 : ${usedMem} / ${totalMem} (${memUsagePercent}%) | 活躍:${memActive}`);
      console.log(`系統運行時間 : ${formatUptime(Math.floor(os.uptime()))}`);
      console.log(`電池容量 : ${battery.percent || '無'}% ${isCharging} ${timeRemaining}`);

      if (network && network.length > 0) {
        console.log(`網路 : ↓:${formatBytes(network[0].rx_sec || 0)}/s / ↑:${formatBytes(network[0].tx_sec || 0)}/s`);
      } else {
        console.log('網路 : 無可用介面');
      }

      console.log('|s 暫停|c 退出|');


    } catch (err) {
      console.error('錯誤:', err);
    }
  }

const monitor = {
  interval: null,
  isRunning: false,

  start() {
    if (!this.isRunning) {
      this.interval = setInterval(getSystemInfo, 1000);
      this.isRunning = true;
    }
  },

  stop() {
    if (this.isRunning) {
      clearInterval(this.interval);
      this.interval = null;
      this.isRunning = false;
    }
  },

  pause() {
    this.stop();
    console.clear();
    console.log('監測已暫停，|r 繼續|c 退出|');
  },

  resume() {
    this.start();
    console.log('監測運行');
  }
};

monitor.start();

function gracefulShutdown() {
  monitor.stop();
  if (process.stdin.isTTY) {
    process.stdin.setRawMode(false);
  }
  process.stdin.removeAllListeners('keypress');
  process.stdin.pause();
  process.exit(0);
}

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

process.stdin.on('keypress', (key) => {
  switch (key) {
    case 'c':
      gracefulShutdown();
      break;
    case 's':
      if (monitor.isRunning) {
        monitor.pause();
      }
      break;
    case 'r':
      if (!monitor.isRunning) {
        monitor.resume();
      }
      break;
  }
});
