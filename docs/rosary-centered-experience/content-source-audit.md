# 内容与资产完整性

本轮对 20 端简体奥迹及繁体小册、经文缓存、祷文目录、奥迹结构、模型及 Blender 工程进行 Git 逐字节比较。简体经文、默想、章号、条号和繁体小册的页码沿用基线数据。英文祷文和奥迹仍在仓库。公开界面只显示简／繁。

| 文件 | 基线与本轮 SHA-256 |
|---|---|
| `src/devotion/rosarySimplified.json` | `d64bcc3ab35be4e26e17b1a9239ae9d530426095afa97c3325d559adae487d27` |
| `src/devotion/rosaryHongKong.json` | `81eb6ba408aca8b4513ee1964d74ce740a91a996418fbf20beda0a971f739095` |
| `public/models/sanctum-atelier-final.glb` | `c96cf7ad4843b360710ce028a19ae3c2368aabee657105332a0f6bb45a654a7e` |
| `public/models/sanctum-corpus-refined.glb`（运行时） | `4e89caf258f1eb64a62dbcf2bbbc855a01b0205168b2b99a8c43bd52ee48b18a` |

生产 GLB 测试验证 59 个独立 Mesh 及其珠心，模型字节不变，坐标差为 0。知识区只使用短篇摘要及改写，维基百科来源记录独立维护。[独立署名记录](../content-licenses/wikipedia-attribution.md)
