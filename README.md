# 观象
离线周易占卦。`docs/` 是完整的静态网页应用，放到任意 HTTPS 地址即可，用 iPhone 的 Safari 打开一次，再"添加到主屏幕"，此后断网可用。

- 改文案：编辑 `src/jie-1.txt`，运行 `python3 src/build.py`；用到新字时附上朱雀仿宋字体路径，重新生成字体子集（需 fonttools、brotli）。
- 发布更新：把 `docs/sw.js` 里的版本号加一。
- 经文为《周易》通行本；字体为朱雀仿宋与思源宋体，均为 SIL OFL 1.1 授权。
