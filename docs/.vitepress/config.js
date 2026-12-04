import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Linux命令手册',
  description: '每日练习Linux命令，熟能生巧',

  base: '/linux-learning/', // 根据你的仓库名称进行调整

  themeConfig: {
    // 本地搜索
    search:{
      provider: 'local'
    },

    nav: [
      { text: '首页', link: '/' },
      { text: '基础指令', link: '/daily-practice-ls.html' },
      { text: '文件处理', link: '/daily-practice-grep.html' },
      { text: '权限管理', link: '/daily-practice-chmod.html' },
      { text: '系统信息', link: '/daily-practice-ps.html' },
      { text: '网络指令', link: '/daily-practice-ping.html' }
    ],

    sidebar: [
      {
        text: '基础命令',
        items: [
          { text: 'ls', link: '/daily-practice-ls.html' },
          { text: 'cd', link: '/daily-practice-cd.html' },
          { text: 'pwd', link: '/daily-practice-pwd.html' },
          { text: 'echo', link: '/daily-practice-echo.html' },
          { text: 'cat', link: '/daily-practice-cat.html' },
          { text: 'touch', link: '/daily-practice-touch.html' },
          { text: 'mkdir', link: '/daily-practice-mkdir.html' },
          { text: 'rmdir', link: '/daily-practice-rmdir.html' },
          { text: 'rm', link: '/daily-practice-rm.html' },
          { text: 'cp', link: '/daily-practice-cp.html' },
          { text: 'mv', link: '/daily-practice-mv.html' },
          { text: '管道与重定向', link: '/daily-practice-pipe.html' }
        ]
      },
      {
        text: '文件查看与处理',
        items: [
          { text: 'more', link: '/daily-practice-more.html' },
          { text: 'less', link: '/daily-practice-less.html' },
          { text: 'head', link: '/daily-practice-head.html' },
          { text: 'tail', link: '/daily-practice-tail.html' },
          { text: 'grep', link: '/daily-practice-grep.html' },
          { text: 'sort', link: '/daily-practice-sort.html' },
          { text: 'uniq', link: '/daily-practice-uniq.html' },
          { text: 'wc', link: '/daily-practice-wc.html' },
          { text: 'find', link: '/daily-practice-find.html' },
          { text: 'awk 日志分析', link: '/daily-practice-awk.html' },
          { text: 'sed 流编辑器', link: '/daily-practice-sed.html' },
          { text: 'diff 文件对比', link: '/daily-practice-diff.html' },
          { text: 'xargs 批量处理', link: '/daily-practice-xargs.html' }
        ]
      },
      {
        text: '权限与用户',
        items: [
          { text: 'chmod', link: '/daily-practice-chmod.html' },
          { text: 'chown', link: '/daily-practice-chown.html' },
          { text: 'chgrp', link: '/daily-practice-chgrp.html' },
          { text: 'who', link: '/daily-practice-who.html' },
          { text: 'whoami', link: '/daily-practice-whoami.html' },
          { text: 'su', link: '/daily-practice-su.html' },
          { text: 'sudo', link: '/daily-practice-sudo.html' },
          { text: 'passwd', link: '/daily-practice-passwd.html' }
        ]
      },
      {
        text: '系统与进程',
        items: [
          { text: 'ps', link: '/daily-practice-ps.html' },
          { text: 'top', link: '/daily-practice-top.html' },
          { text: 'kill', link: '/daily-practice-kill.html' },
          { text: 'df', link: '/daily-practice-df.html' },
          { text: 'du（已并入 df 页）', link: '/daily-practice-df.html' },
          { text: 'free', link: '/daily-practice-free.html' },
          { text: 'uptime', link: '/daily-practice-uptime.html' },
          { text: 'uname', link: '/daily-practice-uname.html' },
          { text: 'date', link: '/daily-practice-date.html' },
          { text: 'cal', link: '/daily-practice-cal.html' },
          { text: 'systemctl', link: '/daily-practice-systemctl.html' },
          { text: 'lsof 谁占用了文件/端口', link: '/daily-practice-lsof.html' },
          { text: 'nohup 后台任务', link: '/daily-practice-nohup.html' },
          { text: 'watch 定时重复执行', link: '/daily-practice-watch.html' },
          { text: 'mount 挂载U盘/磁盘', link: '/daily-practice-mount.html' }
        ]
      },
      {
        text: '网络命令',
        items: [
          { text: 'ping', link: '/daily-practice-ping.html' },
          { text: 'ip（网络配置主力）', link: '/daily-practice-ip.html' },
          { text: 'ss 端口与连接', link: '/daily-practice-ss.html' },
          { text: 'curl', link: '/daily-practice-curl.html' },
          { text: 'wget', link: '/daily-practice-wget.html' },
          { text: 'ssh', link: '/daily-practice-ssh.html' },
          { text: 'scp（已并入 ssh 页）', link: '/daily-practice-ssh.html' },
          { text: 'ftp', link: '/daily-practice-ftp.html' },
          { text: 'netstat（老设备用）', link: '/daily-practice-netstat.html' },
          { text: 'ifconfig（老设备用）', link: '/daily-practice-ifconfig.html' }
        ]
      },
      {
        text:'工具',
        items:[
          {text: 'tar',link: "/daily-practice-tar.html"},
          {text: 'vim 编辑器', link: "/daily-practice-vim.html"},
          {text: 'crontab 定时任务', link: "/daily-practice-crontab.html"},
          {text: 'tmux 终端复用', link: "/daily-practice-tmux.html"},
          {text: 'screen 终端复用（老牌）', link: "/daily-practice-screen.html"}
        ]
      },
      {
        text: '进阶实战命令',
        items: [
          { text: 'dmesg 内核日志', link: '/daily-practice-dmesg.html' },
          { text: 'journalctl 服务日志', link: '/daily-practice-journalctl.html' },
          { text: 'tcpdump 网络抓包', link: '/daily-practice-tcpdump.html' },
          { text: 'iperf3 带宽测试', link: '/daily-practice-iperf3.html' },
          { text: 'vmstat/iostat 性能观测', link: '/daily-practice-vmstat-iostat.html' },
          { text: 'stress-ng 压力测试', link: '/daily-practice-stress-ng.html' },
          { text: 'can-utils CAN总线工具', link: '/daily-practice-can-utils.html' }
        ]
      },
      {
        text: '实战场景篇（车载测试）',
        items: [
          { text: '总览与 vcan 练习环境', link: '/car-linux-overview.html' },
          { text: 'CAN 与车载以太网实战', link: '/car-linux-network.html' },
          { text: '日志·性能·接口实战', link: '/car-linux-debug.html' }
        ]
      }
    ],

    socialLinks: [
      { icon: 'github', link: 'https://github.com/9527willyear/linux-learning' }
    ]
  }
})
