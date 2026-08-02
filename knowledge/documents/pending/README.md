# 等待入库

把已经合法取得但尚未完成版本、授权和内容复核的文件暂存于此。同步脚本会忽略本目录。

目前优先等待：

- `MZ/T 166-2021 社会工作督导指南`合法全文；
- `MZ/T 094-2017 社会工作方法 个案工作`合法全文。

复核完成后，应将文件移动到 `knowledge/documents/`，在 `manifest.json` 中填写 `local_path`，并把 `content_level` 改为 `full_text_verified`、`sync_enabled` 改为 `true`。
