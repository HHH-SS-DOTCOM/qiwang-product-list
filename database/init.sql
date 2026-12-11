PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS products (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  name         TEXT NOT NULL,
  code         TEXT NOT NULL UNIQUE,
  category     TEXT NOT NULL,
  summary      TEXT NOT NULL,
  description  TEXT NOT NULL,
  highlights   TEXT NOT NULL,
  target_users TEXT NOT NULL,
  icon_type    TEXT NOT NULL,
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
);

INSERT OR IGNORE INTO products
  (id, name, code, category, summary, description, highlights, target_users, icon_type)
VALUES
  (
    1,
    '企望WE企业管理软件',
    'WE-ERP',
    '互联网 ERP',
    '面向包装印刷企业的云端一体化管理平台，全流程精细化管控。',
    '基于浏览器运行并支持云计算，免安装且支持 PC、平板、手机及 PDA 跨平台协同。全面覆盖纸箱、纸板、彩盒企业的报价、接单、生产、仓管、质检、配送与财务核算全流程，帮助企业规范流程、降低损耗、提升效率。',
    '["浏览器免安装","全流程精细化管理","多终端PDA协同","财务成本精准核算"]',
    '纸箱厂 / 纸板厂 / 彩盒厂 / 包装集团',
    'erp'
  ),
  (
    2,
    '车间自动排程APS',
    'SMART-APS',
    '智能制造排产',
    '结合订单交期与设备产能，实现整厂及车间级自动排单调度。',
    '打通 ERP 订单与车间 MES 现场数据，综合考虑交期、瓦线/后道设备负荷、模具与物料约束，自动生成最优排程方案并下发至机台与物流环节，显著减少换单损耗，提升设备综合利用率与准交率。',
    '["整厂智能调度","降低换单损耗","交期动态预警","无缝衔接MES"]',
    '生产计划员 / 车间主任 / 智能工厂',
    'aps'
  ),
  (
    3,
    '原纸在线接口',
    'PAPER-ONLINE-API',
    '供应链与物联网集成',
    '打通原纸库存、纸卷立库与生产系统的实时数据通道。',
    '提供标准化在线数据接口，实现原纸供应商、厂内纸卷立库、叉车看板、PDA 扫码领用/退库与瓦线生管系统的实时双向同步，自动回传原纸消耗数据，消除信息孤岛，实现原纸库存透明化与精准核算。',
    '["库存实时同步","PDA扫码自动回传","打通立库与生管","原纸消耗精准追溯"]',
    '仓储物流部 / 原纸采购 / IT系统集成商',
    'paper'
  );
