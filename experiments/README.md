# 已完成的实验复核

下表列出可核验的已完成记录。一次复核可包含多个成品或断言；台账中的通过数指复核任务本身，成品质量请看各份报告的分母和失败项。

| 记录 | 样本与结论 |
| --- | --- |
| [环境与旧评分复现](program/records/ENV/ENV-001/audit.json) | 19 份冻结成品逐字段复现旧评分 JSON。见[原运行环境](program/history/v13-environment.txt)。 |
| [异常留痕复算](program/records/SCORE/SCORE-001/report.md) | 同一套修订判据重算全部 19 份。4 份 D+ 改分，另 15 份总分不变；这次没有重新生成成品。 |
| [内部断言与独立真值](program/records/C-EVAL/C-EVAL-001/report.md) | C v4 苏轼通过 15/15 条适用内部断言，李白通过 7/7 条。独立数据核验均为 3/4，各保留一条应剔除的越界记录。 |
| [O2 工作簿复验](program/records/O2/README.md) | 两组每份月表匹配 435/435 个位置，每份年表匹配 860/860 个位置。年度 Skill 组的公式需另行重算，两个样本的耗时差方向不同。 |
| [六站制作过程](program/records/Maker-6/README.md) | 六组独立基线与制作输入逐项核对，记录制作成本、文件结构与字幕校验正反例。仅作过程记录，未评级。 |
| [G3 三页离线站点](program/records/G3/README.md) | 两组 12 份成品均通过离线结构复核，6 对中有 5 对加载 Skill 后耗时较长。未评视觉质量。 |
| [M2 字幕往返](program/records/M2/README.md) | 12 份字幕均通过往返核验。6 对中加载 Skill 的一组每次都更快。 |
| [M1 多平台发布草稿](program/records/M1/README.md) | 12 份交付均含三稿与校对清单。短帖长 118–177 个字符，未超过 180。 |
| [O3 会议纪要](program/records/O3/README.md) | 12 份纪要的 152 个链接条次均可回指原文。关键行动人与期限做了定点核对。 |
| [W1 演说解读](program/records/W1/README.md) | 12 份均有四项交付，正文 704–976 个汉字。提取的 33 个英文片段均能回指原文。 |
| [W2 技术文档解读](program/records/W2/README.md) | 16 个 Python 示例代码块均可解析。8 份使用了可识别的行号引用，183 个起始行号均未越界。 |
| [D3 处理器复验](program/records/D3/README.md) | 9 份补丁均通过独立功能、全文件回归与 Ruff 检查。历史留出 A 组两个新增测试缺少行为说明。 |
| [G1 能源简报](program/records/G1/README.md) | 六份年度表共核对 420 个位置，未发现数值或缺失标记差异。修订版两份窄屏图表最小字号均达到 12 CSS px，未评可读性。 |
| [UPGRADE 金额与时区复验](program/records/UPGRADE/README.md) | 两种模型、三组配置各完成 6 次，36 份均通过主检查。无 Skill 组也全部通过，未能区分规则删节和模型升级的影响。 |
| [视觉任务开发基线](program/records/VIS-BASE/README.md) | 三张数据卡的数字与排名均能复核。三份地图均可筛选、读诗和播放，数据表对越界和孤立记录的处理有差异。未做视觉评级。 |
| [数据卡 Skill 制作](program/records/VIS-MAKER/README.md) | 三批制作样稿中，原版指令有 4/6 份窄屏横向溢出，增加构图和自检指令后为 0/6。未评视觉质量。 |
| [地图 Skill 制作](program/records/VIS-MAP-MAKER/README.md) | 12 份技能包中有 9 份附带地图。1 份在两个视口均因标记重叠误选相邻地点，键盘可读。未评视觉质量。 |
| [数据卡首轮演进](program/records/VIS-CARD-R1/README.md) | 三批中，加入构图与自检要求的 6 份均无窄屏横向溢出，其余 6 份均溢出 690 像素。允许附图的 6 份中仅 1 份实际附图。未评视觉质量。 |
| [地图首轮演进](program/records/VIS-MAP-R1/README.md) | 12 份地图在两个视口均能打开指定诗作，2 份窄屏详情底边超出视口。未评视觉质量。 |
| [数据卡第二轮演进](program/records/VIS-CARD-R2/README.md) | 12 份可切换月份并恢复，5 份窄屏横向溢出，1 份漏列平均订单金额。未评视觉质量。 |
| [地图第二轮演进](program/records/VIS-MAP-R2/README.md) | 12 份地图在两个视口均能打开指定诗作，3 份窄屏详情底边超出视口，较首轮新增 1 份。未评视觉质量。 |
| [数据卡第三轮演进](program/records/VIS-CARD-R3/README.md) | 12 份均无窄屏横向溢出，未检出临时活动关键词。未评视觉质量。 |
| [地图第三轮演进](program/records/VIS-MAP-R3/README.md) | 12 份均移除临时角标，2 份窄屏样稿需额外操作才能打开目标诗作，含 1 份标记不再显示目标地名。未评视觉质量。 |
| [数据卡迁移与旧样本回归](program/records/VIS-CARD-TRANSFER/README.md) | 24 份中有 4 份混淆多笔支付与多种支付方式，其中 3 份为旧样本新增错误。未评视觉质量。 |

[机器汇总](program/summary.json)按实验、阶段、组别和模型分开统计。运行 `python3 experiments/program/summarize.py --check` 可在仓库根目录核对汇总及公开证据文件的摘要。原六站数据见[六站实测报告](../docs/zh-CN/04-evaluation-results.md)。
