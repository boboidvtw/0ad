<!-- Purpose: 專案現況與下一步的唯一入口（≤80 行）；Created: 2026-11-15. -->
# STATUS

更新：2026-12-02（R3：Release v0.5.1）

## 現況

| 範圍 | 狀態 | 一句話 |
|---|---|---|
| M1 Mod 骨架 | DONE | R28 macOS ARM64 可啟動，Frontier 地圖、選取與移動正常 |
| M2 兩時代流程 | DONE | 青銅→鐵器整局：採集、建造、訓練、研究、作戰、勝負 |
| M3 特殊機制 | DONE（原型） | 飛機／機場／防空原型、潛艇調查；維持 R28、不改 C++ |
| M4 美術切片 | DONE（樣板） | 原創低面數工人、長矛兵、房屋與 3 個圖示 |
| M5 AI／存檔／多人 | DONE（限定） | 兩 seed 對固定防守的 AI；存讀檔；本機 loopback 雙端 |
| T14–T18 | 結案 | T14、T18 縮小範圍 DONE；T15–T17 DROPPED；已知限制寫在 [progress](progress.md) 主表 |

## 下一步

| # | 項目 | 狀態 |
|---|---|---|
| P0 | 重設計畫 Phase 0：止血 | DONE（0.1 排程待本人處理、0.5 LFS 暫緩） |
| P1 | Phase 1：progress.md 的 T14–T18 改為 DONE／DROPPED＋已知限制 | DONE |
| M7.1 | `epoch_frontier_duel` 接上 T12 AI，本人玩一局 | DONE（2026-11-16）：`launch-macos.sh duel` 玩家 2 為 `epoch_petra`（難度 3）；`smoke-macos.py --scenario duel-ai` seed 42／7 AI 勝（897／909 秒，無錯誤）；本人實玩一局 1068 秒（約 18 分）由 AI 獲勝，無錯誤 |
| M7.2 | 最小平衡，一局 10–20 分鐘 | DONE（2026-11-24，以真人對 AI 數據結案）：本人 2 局 1068／1094 秒（約 18 分），AI 對不操作玩家 917／935 秒（約 15 分），皆在 10–20 分內；AI 對 AI 偏長（中位數約 29 分）列為已知限制，M7.6 試玩再補真人樣本。過程：基準 AI 局 15 分、本人局 18 分，時長已在範圍內。唯一調整：市中心 HP 1000→2000（原本 AI 軍隊到達後約 18 秒就結束，防守方來不及反應），AI 局變 15.3／15.6 分。另一個觀察：本人局 836 秒前只蓋 1 棟房屋，人口卡在 30，交給 M7.3 開場提示。本人 2 局（參考）：1068、1094 秒，皆 AI 勝。2026-11-24 改用 AI 對 AI 驗收（`duel-batch-macos.py`）：現行數值 3v3 中位數 29–33 分（20 seeds 只有 2 局落在 10–20 分），2v3 24 分、3v2 29 分。試過市中心 HP 1000、市中心穿刺護甲 3、傷害 +50%、鐵器時代降價、採集 +50%，中位數只變動 0–8 分，且多在 8 局樣本的誤差內；鐵器降價在 20 seeds 上 29.0→27.3 分，效果不明確，未採用。判斷：AI 對 AI 的時長主要由 Petra 互守決定，單純調數值改不動。2026-11-24 改 AI 行為（同 20 seeds，3v3）：攻勢直接打市中心 30.3 分；放寬出兵條件（總兵力 70% 或集結 120 秒即出發）＋打市中心 29.5 分；再加鐵器降價、訓練時間 -30% 為 35.7 分，皆未改善，已全部還原。診斷紀錄（seed 13）：第一波約 750–870 秒才出發，攻方常整波耗盡、守方重建，要第 3–4 波才分勝負。 |
| M7.3 | 遊戲內繁中開場說明 | DONE（2026-11-24）：`duel` 開局在 R28 教學面板顯示一頁繁中說明（目標、採集、房屋 +10 人口、兵營、市中心研究鐵器時代的條件與花費、鍛造所），Ctrl+P 可隱藏／顯示，實測兩個方向都有效；截圖 `evidence/m7.3-opening-guide.jpg`。`smoke-macos.py` duel seed 7／42 與 duel-ai seed 42（917 秒 AI 勝）皆通過，無錯誤 |
| M7.4 | `.pyromod` 安裝包＋乾淨帳號安裝測試 | DONE（2026-11-24，以模擬乾淨安裝結案，見 decisions.md；選單操作留給 M7.6 試玩者實測）：`package-mod.py` 產生 `epoch_rts-0.4.0.pyromod`（66 檔、壓縮後約 90 KB、可重現），`mod.json` 升為 0.4.0；安裝說明 [INSTALL.md](INSTALL.md)。2026-11-24 模擬乾淨安裝（暫時移開本機 0ad 使用者資料與快取）：`open` 該檔由 R28 自動安裝，安裝後的 zip 雜湊與包相同；從安裝後的 zip 以 duel＋epoch_petra 跑完整局，AI 917.4 秒勝、0 錯誤 0 警告；繁中開場說明正常顯示。未驗證：真正的新 macOS 帳號、Finder 雙擊、Mod Selection 與對戰設定的選單操作（合成點擊對全螢幕遊戲無效） |
| M7.5 | GitHub Release v0.4.0 | DONE（2026-11-25）：[Release v0.4.0](https://github.com/boboidvtw/0ad/releases/tag/v0.4.0)（tag `v0.4.0` → `cacbcfd`），附 `epoch_rts-0.4.0.pyromod`（90,058 bytes）與 `.sha256`；GitHub 回報的資產 digest 與本機建置相同（`823a18dc…7ca64`），重新下載後 `shasum -c` 通過。說明與已知限制見 [release-notes-v0.4.0.md](release-notes-v0.4.0.md)。2026-11-25 本人同意後開啟 repo Issues，Release notes、INSTALL.md 與試玩包的回報方式改為 Issues（保留「回報給提供連結的人」作備案） |
| M7.6 | 1–3 人試玩＋回饋整理 | IN PROGRESS（2026-11-25；2026-11-27 試玩包改發 v0.5.0、2026-12-02 改發 v0.5.1，問卷 Q2 加問升到哪個時代與 AI 騎兵／攻城感受）：試玩包 [m7.6-playtest-kit.md](m7.6-playtest-kit.md)（邀請訊息、5 題問卷、對應決策）與回饋整理頁 [m7.6-feedback.md](m7.6-feedback.md) 已備好；等本人找人並傳出邀請，目前 0 人 |
| A1 | 多時代階梯（本人 2026-11-25 指示，比照世紀爭霸） | DONE（2026-11-25）：時代 2→5，青銅→鐵器→黑暗時代→中世紀→文藝復興，每級要上一時代的建築（兵營／鍛造所／馬廄／攻城工坊）＋逐級變貴的資源；新增馬廄、攻城工坊、騎兵、騎士、攻城槌、射石砲。規格 [age-ladder.md](age-ladder.md)。`smoke-macos.py --scenario ages` 87 項、t04 183 項、t05 77 項、duel，seed 42／7 全過；duel-ai 兩場 AI 勝 1084／1045 秒（原 917／935），AI 自行升到中世紀；截圖 `evidence/age-ladder-renaissance.jpg`。未做：平衡、真人試玩、AI 用騎兵與攻城武器進攻 |
| A2 | 十六時代＋開局／結束時代（本人 2026-11-25 選方案 A） | DONE（2026-11-25）：世紀爭霸 15 時代＋鐵器＝16 個，史前→太空；帝國以後只給數值加成。對戰設定新增「開局時代」「結束時代」（預設青銅→太空，既有地圖開局不變）。全部時代由 `globalscripts/EpochAges.js` 一份表驅動。規格 [age-ladder.md](age-ladder.md)。ages 185 項、ages-early 48 項、t04 183、t05 77、duel，seed 42／7 全過；AI 結果見 commit 訊息。2026-11-27 本人實機點選：對戰設定的 Start Age／End Age 下拉選單正常，史前開局、結束時代文藝復興可開局遊玩，log 無 mod 錯誤（僅本機預設輸出為 HDMI 電視時的 OpenAL 音效錯誤，與 mod 無關）。未做：舊單位淘汰 |
| A3 | 平衡：對局回到 20 分內（本人 2026-11-25 指示） | DONE（2026-11-25）：根因是 Petra 把鐵器以後的時代研究排在攻擊部隊前面（優先度 700 對 90），第一波部隊湊不滿。`epoch_petra` 改為：升級門檻看時代在階梯上的位置、鐵器以後的時代優先度 50（排在軍隊後面）。duel-ai 5 個 seed（1／7／13／42／99）AI 勝 982／1153／1109／1099／1020 秒，全部 < 1200 秒（原 seed 42／7：1260／1227）；時代數值不變。試過降價黑暗～文藝復興（seed 7 反而 1252 秒）、進攻中暫停升級（沒觸發），都沒採用。細節見 [age-ladder.md](age-ladder.md) 的 AI 一節。未做：真人對局時長、AI 對 AI |
| A4 | AI 進攻編入騎兵與攻城武器（本人 2026-11-25 指示） | DONE（2026-11-25）：`epoch_petra` 在攻擊計畫裡加入騎兵類別（Cavalry+Swordsman，最多 6 名，不拖住出發），保留 Petra 自己加的攻城類別，並讓 Petra 會主動蓋攻城工坊（arsenal 對應到 siege_workshop）。duel-ai 5 個 seed AI 勝 961／1021／1100／1106／1126 秒，仍在 20 分內；但第一波通常在騎兵、攻城武器出來前就打贏，只有 seed 7 第一波帶了 4 名騎兵。AI 對 AI 長局的後續波次有騎兵＋攻城武器實際出發（6 名騎兵＋1 台攻城武器）。細節見 [age-ladder.md](age-ladder.md) 的 AI 一節。未做：真人對局觀察、騎兵與攻城武器的平衡 |
| R2 | GitHub Release v0.5.0（16 時代試玩版） | DONE（2026-11-27）：[Release v0.5.0](https://github.com/boboidvtw/0ad/releases/tag/v0.5.0)（tag `v0.5.0` → `891210a`），附 `epoch_rts-0.5.0.pyromod`（92 檔、112,334 bytes）與 `.sha256`；GitHub 資產 digest 與本機建置相同（`9532e719…2df4666`），重新下載後 `shasum -c` 通過，tag 上重建雜湊相同。發布前回歸：t04 183、t05 77、ages 185、ages-early 48、duel（seed 42／7）全過，duel-ai seed 42／7 AI 勝 1106／1126 秒、無錯誤。說明見 [release-notes-v0.5.0.md](release-notes-v0.5.0.md)。2026-12-02 補驗從 v0.4.0 升級：`upgrade-install-macos.py` 在隔離家目錄（`CFFIXED_USER_HOME`）先裝 v0.4.0 並開局，不刪舊資料直接裝 v0.5.0，安裝後 zip 雜湊與 v0.5.0 相同、`mod.json` 為 0.5.0、資料夾只剩這兩個檔；從安裝後的 zip 跑 duel-ai seed 42，AI 1105.8 秒勝、0 錯誤 0 警告（與發布前 1106 秒一致，確認沒讀到 v0.4.0 的快取）。INSTALL.md 改為不必先刪舊資料夾；2026-12-04 本人同意後，GitHub 上 v0.5.0 Release 說明同步改為「直接雙擊覆蓋，不必先刪舊資料夾」（只改這一行，資產未動） |
| A5 | 開場說明與起始資源依開局時代（交接「下次目標」2，本人 2026-12-02 同意開做） | DONE（2026-12-02，尚未發布）：Ctrl+P 說明改由 `EpochOpeningGuide` 依開局／結束時代產生（AI 何時進攻、兵營、接下來 3 個需建築的時代與解鎖、帝國以後只需資源），起始資源在青銅以後加上已跳過時代的花費；規則見 [age-ladder.md](age-ladder.md)。`test-epoch-duel-opening.cjs` 通過（含 136 種開局／結束組合的翻譯檢查）；t04 183、t05 77、ages 185、ages-early 48、duel（seed 42／7）全過；duel-ai seed 42 AI 1105.8 秒勝，與改動前相同；暫時中世紀開局地圖實測資源 2100／1150／300／600、說明 8 行、0 錯誤。未做：起始單位不隨開局時代改變；2026-12-02 實機排版確認：暫時地圖以史前／中世紀／太空開局（視窗 1280×800、zh_TW），說明 9／8／6 行全部顯示在面板內、無截斷或重疊，資源 300／250／100／0、2100／1150／300／600、18.3千／9250／6600／8700，log 0 錯誤；截圖 `evidence/a5-opening-guide-{prehistoric,medieval,space}.jpg`。本人 2026-12-02 決定補資源維持全額（見 decisions.md） |
| R3 | GitHub Release v0.5.1（A5 開場說明與起始資源） | DONE（2026-12-02）：[Release v0.5.1](https://github.com/boboidvtw/0ad/releases/tag/v0.5.1)（tag `v0.5.1` → `b39b324`），附 `epoch_rts-0.5.1.pyromod`（92 檔、113,588 bytes）與 `.sha256`；GitHub 資產 digest 與本機建置相同（`70f65073…8fd2ec`），重新下載後 `shasum -c` 通過，tag 上重建雜湊相同。發布前回歸：t04 183、t05 77、ages 185、ages-early 48、duel（seed 42／7）全過，duel-ai seed 42／7 AI 勝 1106／1126 秒；`upgrade-install-macos.py` 從 v0.5.0 覆蓋安裝通過。試玩包邀請改指向 v0.5.1。說明見 [release-notes-v0.5.1.md](release-notes-v0.5.1.md)。發布後：`package-mod.py` 的 zip 條目時間由固定 2026-01-01 改為最後一次改 mod 目錄的 commit 時間（UTC），因為 R28 的 XMB 快取以 mtime＋大小為 key，固定時間會讓「內容改、大小不變」的 XML 在升級後讀到舊快取；同一 tag 重建仍可重現，但用新腳本重建 v0.5.1 以前的版本雜湊會不同（各 tag 上的舊腳本不受影響）。`test-package-mod.py` 4 項過；新包從 v0.5.1 覆蓋安裝通過（AI 1105.8 秒勝、0 錯誤） |

## 已知限制（摘要）

T14 不限 FPS 未達門檻、混合交戰尾段 FAIL；T15 candidate42 FAIL；T16 海戰／death gate FAIL；T17 潛艇暫緩；T18 GUI／停機位未完成。T14–T18 的契約與證據檔從未 commit 進 repo，舊文件裡約 275 個連結失效。細節見 [progress.md](progress.md)。

## Backlog（M7 之後再排）

| ID | 項目 | 來源 | 何時重新考慮 |
|---|---|---|---|
| B1 | 效能回歸測試（不限 FPS、混合交戰） | T14 | 單位或內容量明顯增加時 |
| B2 | 海戰與專用攻擊檢查 | T16 | M8 選海戰方向時 |
| B3 | 潛艇垂直切片 | T17 | B2 完成後 |
| B4 | 空軍：停機位、彈道畫面、save／network | T18 | M8 選空軍方向（選項 B）時 |

## 待本人處理

- `0ad-t14` 每 5 小時的排程：本機的 Claude 排程與 Codex 本機資料庫都找不到。請在 Codex app 的 Automations 裡停用它，或改成「每天跑一次 smoke test＋回報」。
- Git LFS：本機沒裝 `git-lfs`，0.5 暫緩；要做的話先跑 `brew install git-lfs`。
