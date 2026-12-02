<!-- Purpose: GitHub Release v0.5.1 notes for the epoch_rts play-test build (start-age-aware opening). Created: 2026-12-02. -->
# Epoch RTS 試玩版 v0.5.1

這是在官方 **0 A.D. Release 28（0.28.0）** 上執行的原創 Mod。玩法是 1 對 1 對 AI：在 16 個時代（史前→太空）之間發展，消滅對手。預設從青銅時代開局，一局大約 15–20 分鐘。

> An original 16-age RTS prototype mod for official 0 A.D. Release 28: one 1v1 map against the Epoch Petra AI, with selectable start and end ages. v0.5.1 adapts the opening guide and starting resources to the chosen ages. Install steps are in Traditional Chinese.

## 下載

| 檔案 | 說明 |
| --- | --- |
| `epoch_rts-0.5.1.pyromod` | 試玩包本體（92 個檔案，約 110 KB） |
| `epoch_rts-0.5.1.pyromod.sha256` | 檢查用雜湊 |

SHA-256：`70f650737973da2c8dd7470ec7a61677d6a35858b19780b12e60cf64ce8fd2ec`

這個包可以重現：在這個 tag 上執行 `python3 tools/epoch-rts/package-mod.py`，會得到完全相同的雜湊。

## 安裝與遊玩

完整步驟見 [INSTALL.md](https://github.com/boboidvtw/0ad/blob/v0.5.1/docs/empire-rts/INSTALL.md)。重點：

1. 先裝好 0 A.D. R28，再雙擊 `.pyromod` 安裝。裝過 v0.4.0 或 v0.5.0 的話直接雙擊新版即可覆蓋，不必先刪舊資料夾。
2. **Settings → Mod Selection** 啟用 `Epoch RTS — Frontier Prototype`，按 Save and Restart（之前啟用過就不用再做）。
3. 開局選地圖 **Epoch RTS - Frontier Duel**，玩家 2 的 AI **一定要改成 Epoch Petra (experimental)**。
4. 選用：在對戰設定的「玩家」分頁，用「開局時代」「結束時代」選時代範圍。

## v0.5.1 變更（相對 v0.5.0）

- **開場說明（Ctrl+P）依時代範圍改寫**：會說明 AI 何時開始進攻、接下來 3 個需要建築的時代各要蓋什麼、解鎖什麼；史前開局不再叫你先蓋兵營，開局等於結束時代時會說明不能再升級。
- **鐵器以後開局補資源**：起始資源再加上鐵器到開局時代每個時代的花費，例如鐵器開局 700／450／100／100、中世紀 2100／1150／300／600（食／木／石／金屬）。青銅與更早開局維持 300／250／100／0，預設對局不受影響。
- **升級安裝**：從 v0.4.0、v0.5.0 直接覆蓋安裝已驗證，不必先刪舊資料夾。

規則見 [age-ladder.md](https://github.com/boboidvtw/0ad/blob/v0.5.1/docs/empire-rts/age-ladder.md) 的「開局說明與起始資源」。

## 已驗證

| 項目 | 結果 |
| --- | --- |
| 遊戲內自動檢查（seed 42／7） | t04 183 項、t05 77 項、16 時代 185 項、早期開局 48 項全過；duel 開局正常 |
| AI 對不操作的玩家（seed 42／7） | AI 在 1106／1126 秒獲勝，無錯誤無警告（與 v0.5.0 相同） |
| 開場說明與資源規則單元測試 | 136 種開局／結束組合的每一行都有繁中翻譯；資源與手算值相符 |
| 中世紀開局（暫時測試地圖） | 起始資源 2100／1150／300／600，說明 8 行，無錯誤 |
| 從 v0.5.0 覆蓋安裝 v0.5.1（隔離家目錄） | 安裝後 zip 與本包相同、`mod.json` 為 0.5.1；從安裝後的包跑完整局 AI 1105.8 秒勝、無錯誤 |

## 已知限制

- 只在 macOS（Apple Silicon）上驗證過。Windows／Linux 的 R28 理論上可用，但沒測過。
- 只有一個文明、一張對戰地圖；AI 只在這張地圖的 Medium 難度驗證過。
- 繁中開場說明的新內容沒有在遊戲畫面上實際看過排版（只驗證了文字與翻譯）。
- 換開局時代不會改起始單位；從史前開局時，起始的 2 名長矛兵要到銅器時代才能再訓練。
- 舊單位不會被新時代淘汰；帝國以後的時代沒有新單位，只有數值加成。
- 騎兵、騎士與攻城武器的數值還沒平衡；後期開局的補貼資源也還沒有真人樣本。
- 真人對局時長還沒有 16 時代版的樣本；兩個 AI 互打通常要 25 分鐘以上才分出勝負。
- 預設的 Petra AI 沒有針對這個文明調整，玩家 2 必須手動改成 Epoch Petra。
- 安裝後 Mod 不會自動啟用，要到 Mod Selection 手動啟用。
- 建築與部分單位暫用 0 A.D. 原版的希臘、羅馬素材，不代表最終美術。
- macOS 預設音效輸出是 HDMI 電視或螢幕、而且裝置沒回應時，遊戲會一直跳 OpenAL 音效錯誤；這和 Mod 無關，把輸出改成內建揚聲器就好。

## 回報問題

請到 [GitHub Issues](https://github.com/boboidvtw/0ad/issues) 開一則新問題，說明你卡在哪一步，並附上 `~/Library/Application Support/0ad/logs/mainlog.html` 裡的錯誤訊息。Issues 是公開的，貼上前請刪掉裡面的使用者名稱與家目錄路徑。沒有 GitHub 帳號的話，回報給提供你下載連結的人也可以。

## 授權

- Epoch RTS 的程式碼與設定採用 GPL-2.0-or-later，見包內的 `LICENSE.txt` 與 `COPYING.txt`。
- 遊戲中引用的 0 A.D. 原版素材由 Wildfire Games 與各素材作者提供，依 CC BY-SA 3.0 使用（<https://www.wildfiregames.com/>、<https://creativecommons.org/licenses/by-sa/3.0/>）。這個包沒有複製任何原版素材檔。
- 時代名稱參考《Empire Earth》（世紀爭霸）的時代制度；本 Mod 不使用原作任何資產。
- 本專案與 Wildfire Games 沒有關聯，也沒有得到官方背書。
