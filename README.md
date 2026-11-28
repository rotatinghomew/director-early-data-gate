# 导播入口 TLS 早期数据的防重复交付

两个入口记录握手阶段，导播终端提交操作，上屏接收器独立观察命令。合成身份和握手状态由本地记录给出。

## 资料约定

views 是节目单版本，from 为生效时刻。operators 指定身份授权及适用节目单版本，until 为不包含的结束时刻。sessions 按 ingress、transport 标识一次连接，handshake 是适配端给出的阶段，resumePeer 是历史恢复标识，verifiedOperator 只有完成握手后有效。
requests 是实际请求，operation 在同一 operator 的舞台操作中稳定，requestPhaseHint 是导播端自报字段。stageObservations 来自接收器，loggedAt 可早于 confirmAt，null 表示回报时刻不明。独立的 received 记录意味着接收但可能尚未产生舞台效果。时间为相对秒。

资料均为合成，位于 `data/records.json`。原始媒体、报文或分片在需要时由记录引用。各类输入的时间表示到达时刻或各自声明的时刻，按字段含义读取。

## 本地运行

需要 Node.js 22。使用标准库，无需下载 npm 依赖。运行 `npm test` 检查约定中的真实数据和本地观察入口。用 `npm run peer -- 0` 启动原始观察端，它输出随机选取的回环地址。向 `/observe` POST 合成消息会收到 202。用 GET `/observations` 查本次进程原样收到的 Base64 字节。可分别启动不同角色的观察端。

同行和观察端只提供既有输入、回执数据与实际收发观察。
