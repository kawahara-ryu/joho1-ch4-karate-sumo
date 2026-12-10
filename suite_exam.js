/**
 * 共通テスト実戦演習 ＆ LegoSuite 全マシマシ統合モジュール
 * 対象: （4章_探索と整列演習）二分カラテ師範とバブル相撲部屋
 */
(function initCh4KarateSumoSuite() {
    if (typeof LegoSuite === 'undefined') return;

    const sound = (typeof LegoSoundEngine !== 'undefined') ? new LegoSoundEngine() : null;
    const APP_ID = 'ch4-karate-sumo';
    const PASSCODE = '二分チョップとバブル相撲';

    let suiteScore = 0;
    const syncStampIfReady = () => {
        if (typeof LegoUI !== 'undefined' && LegoUI.recordStamp) {
            LegoUI.recordStamp(APP_ID, {
                title: '二分カラテ師範とバブル相撲部屋',
                chapter: 4,
                charName: '二分カラテ師範＆バブル相撲猫',
                bestScore: Math.max(1800, suiteScore),
                rank: suiteScore >= 2400 ? 'SSS' : 'AAA',
                passcode: PASSCODE
            });
        }
    };

    const suite = LegoSuite.create({
        appId: APP_ID,
        appTitle: '二分カラテ師範とバブル相撲部屋',
        chapter: 4,
        unitTitle: '二分探索チョップ（範囲半減）＆ バブルソート相撲（隣接交換）',
        charName: '二分カラテ師範＆バブル相撲猫',
        mascotSrc: './karate_sumo_title.jpg',
        mascotQuote: 'せいっ！昇順配列を真ん中で叩き割るのが二分探索、隣同士突っ張り合うのがバブル相撲だニャ！',
        passcode: PASSCODE,
        sound,
        getScore: () => suiteScore,
        addScore: (pts) => {
            suiteScore += pts;
            if (suiteScore >= 1200) syncStampIfReady();
        },
        onMiss: () => {},
        jobLadder: [
            { minScore: 0, title: '白帯・序ノ口猫' },
            { minScore: 1000, title: '二分チョップ黒帯' },
            { minScore: 2200, title: 'バブル相撲大関' },
            { minScore: 3400, title: 'アルゴリズム横綱師範' }
        ],
        cramFormulas: [
            { head: '二分探索チョップの掟', body: '昇順/降順ソート必須！mid ← (left + right) ÷ 2 整数部 ／ Target < A[mid] なら right ← mid − 1！' },
            { head: '二分探索の計算量', body: 'データ数Nを毎回半分に割る → 最大比較回数は約 log₂N 回（1000件でも約10回！）' },
            { head: 'バブルソート相撲の仕組み', body: '左から隣り合う A[j] と A[j+1] を比較し逆順なら交換！1パス目で「最大値」が右端に確定！' },
            { head: 'バブルソートの比較回数', body: '要素数nの総比較回数＝ (n−1)+(n−2)+…+1 ＝ n×(n−1)÷2 回（計算量 O(n²)）' }
        ],
        diagnoseMistake: (q) => {
            if (['ア', 'イ', 'ウ', 'エ'].includes(q.label)) {
                return { id: 'bin_chop', name: '二分探索チョップ方向ズレ症', tip: 'Target < Dojo[mid]（左にある）→ 右側を捨てて right ← mid − 1！逆なら left ← mid + 1！' };
            }
            if (['オ', 'カ'].includes(q.label)) {
                return { id: 'bubble_pass', name: 'バブルソート1パス確定位置ミス病', tip: '左→右へ大きい値を押し出すと、1パス終了時に「一番大きい値」が右端へ確定する！' };
            }
            return { id: 'bubble_swap', name: 'バブル交換条件＆計算量うっかり症', tip: '昇順並べ替えの交換条件は A[j] > A[j+1]！要素数nで最大比較回数は n(n-1)÷2！' };
        },
        problemSets: [
            {
                shortName: '類題1（基本）：二分カラテ師範の二分探索チョップ（左半分絞り込み）',
                badge: '昇順8要素チョップSVG・DNCLコード＆トレース表（全7空欄）',
                rescueSteps: [
                    { head: 'STEP 1：1回目のチョップ (Target=15)', body: '<code>left=0, right=7</code> → <code>mid = (0+7)÷2 の整数部 = <b>3</b></code>（値30）。15 &lt; 30 なので左半分に決定！' },
                    { head: 'STEP 2：右端を斬り落とす更新', body: 'mid(3)自身も不一致！よって <code>right ← mid − 1 ＝ <b>2</b></code> へ更新！' },
                    { head: 'STEP 3：2回目のチョップで一撃発見', body: '<code>left=0, right=2</code> → <code>mid = (0+2)÷2 ＝ <b>1</b></code>（値15）→ わずか<b>2回</b>で発見！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        昇順に並んだ8名の門下生番号 <code>Dojo = [10, 15, 22, 30, 41, 55, 68, 80]</code>（添字 <code>0〜7</code>）から <code>Target = 15</code> を探す。<strong>図1</strong>の二分探索では、探索範囲の左端 <code>left</code> と右端 <code>right</code> の中央添字を <code>mid ← (left + right) ÷ 2 の整数部</code> で求め、<code>(left</code> <span class="ls-blank-chip" id="ls-chip-0">ア</span> <code>right)</code> の間繰り返す。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">🥋 図1：二分カラテ師範の範囲粉砕トレース（Target=15）＆ 表1：トレース表</div>
                        <div class="ls-img-figure">
                            <img src="./karate_sumo_title.jpg" alt="二分カラテ師範とバブル相撲部屋" class="ls-img-thumb">
                            <div style="flex:1;min-width:220px;">
                                <div class="ls-code-mock">left ← 0, right ← 7
(left ［ア］ right) の間繰り返す:
    mid ← (left + right) ÷ 2 の整数部
    もし Target = Dojo[mid] ならば: 抜ける
    そうでなくもし Target &lt; Dojo[mid] ならば:
        right ← ［ウ］
    そうでなければ: left ← mid + 1</div>
                            </div>
                        </div>
                        <div class="ls-fig-grid2" style="margin-top:8px;">
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">図2：8要素配列チョップの推移</div>
                                <svg class="ls-svg-light" viewBox="0 0 264 114" aria-label="二分探索左絞り込み図">
                                    <text x="6" y="15" font-size="8.5" font-weight="800" fill="#1e3a8a">1回目: left=0, right=7 → mid=［イ］(30)</text>
                                    <rect x="6" y="21" width="30" height="20" fill="#dbeafe" stroke="#2563eb"/><text x="21" y="34" text-anchor="middle" font-size="8" font-weight="700" fill="#1e3a8a">10</text>
                                    <rect x="38" y="21" width="30" height="20" fill="#dbeafe" stroke="#2563eb"/><text x="53" y="34" text-anchor="middle" font-size="8" font-weight="700" fill="#1e3a8a">15</text>
                                    <rect x="70" y="21" width="30" height="20" fill="#dbeafe" stroke="#2563eb"/><text x="85" y="34" text-anchor="middle" font-size="8" font-weight="700" fill="#1e3a8a">22</text>
                                    <rect x="102" y="21" width="30" height="20" fill="#fef08a" stroke="#ca8a04" stroke-width="1.6"/><text x="117" y="34" text-anchor="middle" font-size="8" font-weight="900" fill="#854d0e">30</text>
                                    <rect x="134" y="21" width="30" height="20" fill="#e2e8f0" stroke="#94a3b8"/><text x="149" y="34" text-anchor="middle" font-size="8" fill="#64748b">41</text>
                                    <rect x="166" y="21" width="30" height="20" fill="#e2e8f0" stroke="#94a3b8"/><text x="181" y="34" text-anchor="middle" font-size="8" fill="#64748b">55</text>
                                    <rect x="198" y="21" width="30" height="20" fill="#e2e8f0" stroke="#94a3b8"/><text x="213" y="34" text-anchor="middle" font-size="8" fill="#64748b">68</text>
                                    <rect x="230" y="21" width="30" height="20" fill="#e2e8f0" stroke="#94a3b8"/><text x="245" y="34" text-anchor="middle" font-size="8" fill="#64748b">80</text>
                                    <text x="6" y="58" font-size="8.5" font-weight="800" fill="#dc2626">15 &lt; 30 なので右半分カット! right ← ［エ］</text>
                                    <text x="6" y="76" font-size="8.5" font-weight="800" fill="#15803d">2回目: left=0, right=2 → mid=［オ］(15★)</text>
                                    <rect x="6" y="83" width="30" height="20" fill="#dbeafe" stroke="#2563eb"/><text x="21" y="96" text-anchor="middle" font-size="8" fill="#1e3a8a">10</text>
                                    <rect x="38" y="83" width="30" height="20" fill="#bbf7d0" stroke="#16a34a" stroke-width="2"/><text x="53" y="96" text-anchor="middle" font-size="8" font-weight="900" fill="#14532d">15★</text>
                                    <rect x="70" y="83" width="30" height="20" fill="#dbeafe" stroke="#2563eb"/><text x="85" y="96" text-anchor="middle" font-size="8" fill="#1e3a8a">22</text>
                                </svg>
                            </div>
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">表1：トレース表（Target = 15）</div>
                                <table class="ls-table">
                                    <thead><tr><th>回</th><th>left</th><th>right</th><th>mid</th><th>Dojo[mid]</th></tr></thead>
                                    <tbody>
                                        <tr><td>1</td><td>0</td><td>7</td><td class="hl-blank">［イ］</td><td>30 (&gt;15)</td></tr>
                                        <tr><td>2</td><td>0</td><td class="hl-blank">［エ］</td><td class="hl-blank">［オ］</td><td>15 (一致!)</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <p class="ls-passage-text">
                        <strong>表1</strong>の1回目では <code>mid =</code> <span class="ls-blank-chip" id="ls-chip-1">イ</span>（<code>Dojo[3] = 30</code>）となり、<code>Target(15) &lt; 30</code> なので左半分へ絞るため <code>right ←</code> <span class="ls-blank-chip" id="ls-chip-2">ウ</span> を実行し、<code>right</code> は <span class="ls-blank-chip" id="ls-chip-3">エ</span> になる。2回目の <code>mid</code> は <span class="ls-blank-chip" id="ls-chip-4">オ</span> となり、わずか <span class="ls-blank-chip" id="ls-chip-5">カ</span> 回の比較で発見完了する。なお、昇順配列の要素数が 1,000 個（2¹⁰ = 1024）ある場合でも、二分探索の最大比較回数は約 <span class="ls-blank-chip" id="ls-chip-6">キ</span> 回で済む。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：二分探索で残り1要素(left=right)まで継続させる比較演算子（図1）', opts: ['<=', '<', '>', '='], ans: 0, hint: 'left と right がちょうど1マスに重なったときも最後に照合する必要があるよ！', exp: '残り1要素（left = right）まで必ず照合するため <strong><=</strong> を使います。' },
                    { label: 'イ', title: '空欄［イ］：表1の1回目（left=0, right=7）の (0+7)÷2 の整数部 mid', opts: ['3', '4', '2', '7'], ans: 0, hint: '7 ÷ 2 = 3.5 の小数点以下を切り捨てた整数部！', exp: '3.5 の整数部（切捨て）なので <code>mid = <strong>3</strong></code> です。' },
                    { label: 'ウ', title: '空欄［ウ］：Target < Dojo[mid] のとき右半分とmidを除外する更新式（図1）', opts: ['mid - 1', 'mid + 1', 'left - 1', 'right - 1'], ans: 0, hint: '中央 mid より左側に答えがある → 新しい右端を mid の1つ左へ！', exp: 'mid自身も不一致なので除外し、右端を <strong>mid - 1</strong> に縮めます。' },
                    { label: 'エ', title: '空欄［エ］：表1の2回目開始時の更新後の right の値', opts: ['2', '3', '4', '1'], ans: 0, hint: '1回目の mid=3 から 1 を引いた値！', exp: '<code>right ← 3 − 1 ＝ <strong>2</strong></code> となります。' },
                    { label: 'オ', title: '空欄［オ］：表1の2回目（left=0, right=2）の中央添字 mid', opts: ['1', '0', '2', '3'], ans: 0, hint: '(0 + 2) ÷ 2 ＝ ？', exp: '(0 + 2) ÷ 2 ＝ <strong>1</strong>（Dojo[1] = 15）で一致します！' },
                    { label: 'カ', title: '空欄［カ］：Target = 15 を発見するまでに行った比較回数', opts: ['2', '1', '4', '8'], ans: 0, hint: '表1の1回目（30と比較）と2回目（15と比較）の合計回数！', exp: 'わずか <strong>2回</strong> の比較で発見できました。' },
                    { label: 'キ', title: '空欄［キ］：昇順データ1,000個に対する二分探索の最大比較回数（目安）', opts: ['10', '50', '500', '1000'], ans: 0, hint: '2¹⁰ = 1024！毎回半分にすると10回割れば1個以下になる！', exp: '2¹⁰ = 1024 より、1,000個でも最大約 <strong>10回</strong>（O(log₂N)）で見つかります。' }
                ]
            },
            {
                shortName: '類題2（応用）：バブル相撲部屋の隣接交換ソート（パス推移＆計算量）',
                badge: '土俵バブルソート推移SVG・DNCL隣接交換コード（全6空欄）',
                rescueSteps: [
                    { head: 'STEP 1：バブル相撲の突っ張りルール', body: '左から隣り合う <code>Sumo[j]</code> と <code>Sumo[j+1]</code> を比べ、<b>左 &gt; 右</b>なら一時変数 <code>temp</code> で交換！' },
                    { head: 'STEP 2：初期 [8, 3, 6, 2] の1パス目', body: '(8,3)交換→[3,8,6,2] → (8,6)交換→[3,6,8,2] → (8,2)交換→<b>[3, 6, 2, 8]</b>！最大値<b>8</b>が右端に確定！' },
                    { head: 'STEP 3：パス2の確定と総比較回数', body: 'パス2は [3,6,2] で (6,2)交換 → <b>[3, 2, 6, 8]</b>（6確定）。合計比較は 3+2+1＝<b>6回</b>！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        隣り合う2人の力士（配列要素）を順番に比較し、大小関係が逆なら交換を繰り返す整列法を <span class="ls-blank-chip" id="ls-chip-0">ア</span> ソートという。<strong>図1</strong>のように初期配列 <code>Sumo = [8, 3, 6, 2]</code> を昇順に並べ替えるとき、左から右へ隣接比較を行う条件は <code>もし Sumo[j]</code> <span class="ls-blank-chip" id="ls-chip-1">イ</span> <code>Sumo[j+1] ならば交換</code> である。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">🤼 図1：バブル相撲 [8, 3, 6, 2] の1〜3パス推移 ＆ 表1：バブルソートDNCL</div>
                        <div class="ls-fig-grid2">
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">図1：重い力士が右端から確定！</div>
                                <svg class="ls-svg-light" viewBox="0 0 256 128" aria-label="バブルソート推移図">
                                    <text x="6" y="16" font-size="8.5" font-weight="800" fill="#334155">初期:</text>
                                    <rect x="48" y="4" width="38" height="20" rx="3" fill="#fee2e2" stroke="#dc2626"/><text x="67" y="17" text-anchor="middle" font-size="9" font-weight="800" fill="#991b1b">8</text>
                                    <rect x="92" y="4" width="38" height="20" rx="3" fill="#f1f5f9" stroke="#94a3b8"/><text x="111" y="17" text-anchor="middle" font-size="9" fill="#334155">3</text>
                                    <rect x="136" y="4" width="38" height="20" rx="3" fill="#f1f5f9" stroke="#94a3b8"/><text x="155" y="17" text-anchor="middle" font-size="9" fill="#334155">6</text>
                                    <rect x="180" y="4" width="38" height="20" rx="3" fill="#f1f5f9" stroke="#94a3b8"/><text x="199" y="17" text-anchor="middle" font-size="9" fill="#334155">2</text>

                                    <text x="6" y="48" font-size="8.5" font-weight="800" fill="#d97706">パス1:</text>
                                    <rect x="48" y="36" width="38" height="20" rx="3" fill="#f1f5f9" stroke="#94a3b8"/><text x="67" y="49" text-anchor="middle" font-size="9" fill="#334155">3</text>
                                    <rect x="92" y="36" width="38" height="20" rx="3" fill="#fef08a" stroke="#ca8a04"/><text x="111" y="49" text-anchor="middle" font-size="9" font-weight="800" fill="#854d0e">［ウ］</text>
                                    <rect x="136" y="36" width="38" height="20" rx="3" fill="#f1f5f9" stroke="#94a3b8"/><text x="155" y="49" text-anchor="middle" font-size="9" fill="#334155">2</text>
                                    <rect x="180" y="36" width="38" height="20" rx="3" fill="#bbf7d0" stroke="#16a34a" stroke-width="1.6"/><text x="199" y="49" text-anchor="middle" font-size="9" font-weight="900" fill="#14532d">8確</text>

                                    <text x="6" y="80" font-size="8.5" font-weight="800" fill="#d97706">パス2:</text>
                                    <rect x="48" y="68" width="38" height="20" rx="3" fill="#f1f5f9" stroke="#94a3b8"/><text x="67" y="81" text-anchor="middle" font-size="9" fill="#334155">3</text>
                                    <rect x="92" y="68" width="38" height="20" rx="3" fill="#f1f5f9" stroke="#94a3b8"/><text x="111" y="81" text-anchor="middle" font-size="9" fill="#334155">2</text>
                                    <rect x="136" y="68" width="38" height="20" rx="3" fill="#bbf7d0" stroke="#16a34a" stroke-width="1.6"/><text x="155" y="81" text-anchor="middle" font-size="9" font-weight="900" fill="#14532d">6確</text>
                                    <rect x="180" y="68" width="38" height="20" rx="3" fill="#bbf7d0" stroke="#16a34a" stroke-width="1.6"/><text x="199" y="81" text-anchor="middle" font-size="9" font-weight="900" fill="#14532d">8確</text>

                                    <text x="6" y="112" font-size="8.5" font-weight="800" fill="#1d4ed8">完了:</text>
                                    <rect x="48" y="100" width="38" height="20" rx="3" fill="#dbeafe" stroke="#2563eb"/><text x="67" y="113" text-anchor="middle" font-size="9" font-weight="900" fill="#1e3a8a">2</text>
                                    <rect x="92" y="100" width="38" height="20" rx="3" fill="#dbeafe" stroke="#2563eb"/><text x="111" y="113" text-anchor="middle" font-size="9" font-weight="900" fill="#1e3a8a">3</text>
                                    <rect x="136" y="100" width="38" height="20" rx="3" fill="#dbeafe" stroke="#2563eb"/><text x="155" y="113" text-anchor="middle" font-size="9" font-weight="900" fill="#1e3a8a">6</text>
                                    <rect x="180" y="100" width="38" height="20" rx="3" fill="#dbeafe" stroke="#2563eb"/><text x="199" y="113" text-anchor="middle" font-size="9" font-weight="900" fill="#1e3a8a">8</text>
                                </svg>
                            </div>
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">表1：各パスの比較回数と確定力士</div>
                                <table class="ls-table">
                                    <thead><tr><th>パス</th><th>比較回数</th><th>右端で確定</th></tr></thead>
                                    <tbody>
                                        <tr><td>パス1</td><td>3回</td><td><strong>8</strong>（最大）</td></tr>
                                        <tr><td>パス2</td><td>2回</td><td><strong>6</strong></td></tr>
                                        <tr><td>パス3</td><td>1回</td><td><strong>3（全確定）</strong></td></tr>
                                        <tr><td><strong>合計</strong></td><td class="hl-blank"><strong>［オ］回</strong></td><td>n(n-1)÷2</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        <div class="ls-code-mock" style="margin-top:8px;">もし Sumo[j] ［イ］ Sumo[j+1] ならば:
    temp ← Sumo[j]
    Sumo[j] ← Sumo[j+1]
    Sumo[j+1] ← ［エ］</div>
                    </div>

                    <p class="ls-passage-text">
                        <strong>図1</strong>のパス1終了直後、最大値 <code>8</code> が右端に確定し、左から2番目の要素［ウ］は <span class="ls-blank-chip" id="ls-chip-2">ウ</span> になっている。交換処理の3行目は <code>Sumo[j+1] ←</code> <span class="ls-blank-chip" id="ls-chip-3">エ</span> として退避した値を戻す。この4要素バブルソートの合計比較回数は <code>3 + 2 + 1 =</code> <span class="ls-blank-chip" id="ls-chip-4">オ</span> 回であり、もし要素数 <code>n</code> が2倍になると、バブルソートの最大比較回数（<code>n(n-1)÷2</code>）は約 <span class="ls-blank-chip" id="ls-chip-5">カ</span> に増大する。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：隣り合う要素を比較・交換して並べ替える整列法（図1）', opts: ['バブル', '選択', 'クイック', 'マージ'], ans: 0, hint: '泡（Bubble）が端へ浮き上がるように隣同士を入れ替えるソート！', exp: '隣接する2要素の比較と交換を繰り返す手法が<strong>バブル</strong>ソートです。' },
                    { label: 'イ', title: '空欄［イ］：昇順（小さい順）に並べるため Sumo[j] と Sumo[j+1] を交換する条件', opts: ['>', '<', '=', '!='], ans: 0, hint: '左の力士が右の力士より「大きい」と昇順と逆なので入れ替える！', exp: '左が大きい（<code>Sumo[j] <strong>&gt;</strong> Sumo[j+1]</code>）ときに交換して右へ押し出します。' },
                    { label: 'ウ', title: '空欄［ウ］：図1で [8, 3, 6, 2] のパス1終了直後における2番目(添字1)の値', opts: ['6', '3', '2', '8'], ans: 0, hint: '(8,3)→[3,8,6,2] → (8,6)→[3,6,8,2] → (8,2)→[3,6,2,8]！', exp: 'パス1の3回交換で <code>[3, <strong>6</strong>, 2, 8]</code> になるため2番目は 6 です。' },
                    { label: 'エ', title: '空欄［エ］：スワップ処理の3行目で Sumo[j+1] へ戻す一時変数（図1）', opts: ['temp', 'Sumo[j]', 'j', '0'], ans: 0, hint: '1行目で退避しておいた元の Sumo[j] の中身が入っている変数！', exp: '退避変数 <strong>temp</strong> を <code>Sumo[j+1]</code> へ入れて3行交換が完了します。' },
                    { label: 'オ', title: '空欄［オ］：要素数4のバブルソートにおける合計比較回数（3+2+1）', opts: ['6', '4', '8', '12'], ans: 0, hint: '4 × 3 ÷ 2 ＝ 3 + 2 + 1！', exp: '比較回数は 3 ＋ 2 ＋ 1 ＝ <strong>6回</strong> です。' },
                    { label: 'カ', title: '空欄［カ］：データ件数 n が2倍になったときのバブルソート最大比較回数の増え方', opts: ['約4倍', '約2倍', '最大+1回', '変化なし'], ans: 0, hint: 'n² に比例（O(n²)）するので、nが2倍になると 2² 倍になる！', exp: 'O(n²) のアルゴリズムはデータ数が2倍になると計算量が <strong>約4倍</strong>（10倍なら約100倍）に増えます。' }
                ]
            },
            {
                shortName: '類題3（2027予想）：バブル早期終了フラグ改良 ＆ 二分探索の+1忘れ無限ループ',
                badge: '改良バブル比較＆無限ループ罠SVG・2027未出題大穴直撃（全6空欄）',
                rescueSteps: [
                    { head: 'STEP 1：交換ゼロなら即打ち切り（changed==0）', body: '完全昇順済み <code>[10,20,30,40]</code> はパス1の<b>3回比較</b>で交換ゼロ→即終了！<code>[10,30,20,40]</code> は 3+2＝<b>5回</b>！' },
                    { head: 'STEP 2：二分探索の +1 忘れは無限ループ！', body: '<code>left=6, right=7</code> で <code>mid=(6+7)÷2=6</code>。<code>left ← mid</code> だと永遠に <code>6</code> のまま止まらない！正しくは <b>mid + 1</b>！' },
                    { head: 'STEP 3：二分探索の大前提は「整列済み」', body: '未整列配列では中央値より大きいか小さいかで半分を切り捨てる前提が崩壊する！' }
                ],
                passageHtml: `
                    <p class="ls-passage-text">
                        2026年本試験の「比較回数削減のコード改良」トレンドをバブルソートと二分探索へ応用しよう。要素数 <code>n = 4</code> の配列を昇順に並べるバブルソートに交換有無フラグ <code>changed</code> を導入し、1パス終了時に <span class="ls-blank-chip" id="ls-chip-0">ア</span> であれば整列完了とみなして外側ループを打ち切る改良を行う（<strong>図1・表1</strong>）。すでに完全昇順の <code>[10, 20, 30, 40]</code> ならわずか <span class="ls-blank-chip" id="ls-chip-1">イ</span> 回の比較で終了し、1箇所だけ逆転した <code>[10, 30, 20, 40]</code> なら合計 <span class="ls-blank-chip" id="ls-chip-2">ウ</span> 回の比較で完了する。
                    </p>

                    <div class="ls-figure-box">
                        <div class="ls-figure-title">🥋 図1：バブル早期終了改良 vs 二分探索「+1忘れ無限ループ」＆ 表1：比較回数まとめ</div>
                        <div class="ls-fig-grid2">
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">図1：+1 忘れバグで left=6, right=7 が固定！</div>
                                <svg class="ls-svg-light" viewBox="0 0 264 134" aria-label="バブル早期終了と二分探索無限ループ図">
                                    <!-- 上段：バブル改良 -->
                                    <rect x="6" y="6" width="252" height="54" rx="6" fill="#f0fdf4" stroke="#16a34a" stroke-width="1.4"/>
                                    <text x="132" y="21" text-anchor="middle" font-size="8.5" font-weight="900" fill="#14532d">改良バブル：[10, 30, 20, 40] (n=4)</text>
                                    <text x="132" y="36" text-anchor="middle" font-size="8" fill="#1e293b">パス1: 3回比較(30⇄20交換, changed=1)</text>
                                    <text x="132" y="51" text-anchor="middle" font-size="8" font-weight="900" fill="#15803d">パス2: 2回比較(交換0, ［ア］)→計［ウ］回終了!</text>
                                    <!-- 下段：二分探索+1忘れバグ -->
                                    <rect x="6" y="68" width="252" height="60" rx="6" fill="#fff1f2" stroke="#dc2626" stroke-width="1.6"/>
                                    <text x="132" y="83" text-anchor="middle" font-size="8.5" font-weight="900" fill="#991b1b">⚠️ 二分探索バグ：left ← mid（+1忘れ!）</text>
                                    <rect x="24" y="90" width="96" height="18" rx="4" fill="#fee2e2" stroke="#dc2626"/>
                                    <text x="72" y="102" text-anchor="middle" font-size="8" font-weight="800" fill="#991b1b">left=6, right=7</text>
                                    <text x="135" y="102" text-anchor="middle" font-size="9" font-weight="900" fill="#dc2626">→</text>
                                    <rect x="148" y="90" width="96" height="18" rx="4" fill="#fef3c7" stroke="#d97706"/>
                                    <text x="196" y="102" text-anchor="middle" font-size="8" font-weight="800" fill="#92400e">mid=(6+7)÷2=6</text>
                                    <text x="132" y="122" text-anchor="middle" font-size="8" font-weight="900" fill="#dc2626">再び left←6 のまま永久ループ！正しくは［エ］</text>
                                </svg>
                            </div>
                            <div class="ls-fig-sub">
                                <div class="ls-fig-cap">表1：標準バブル vs 早期終了改良（n=4）</div>
                                <table class="ls-table">
                                    <thead><tr><th>初期配列 (n=4)</th><th>標準版</th><th>改良版</th></tr></thead>
                                    <tbody>
                                        <tr><td><code>[10,20,30,40]</code></td><td>6回</td><td class="hl-blank">［イ］回</td></tr>
                                        <tr><td><code>[10,30,20,40]</code></td><td>6回</td><td class="hl-blank">［ウ］回</td></tr>
                                        <tr><td><code>[40,30,20,10]</code></td><td>6回</td><td>6回</td></tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <p class="ls-passage-text">
                        続いて昇順配列（添字 <code>0〜7</code>）への二分探索では、<code>A[mid] &lt; key</code> のとき新しい左端を <code>left ←</code> <span class="ls-blank-chip" id="ls-chip-3">エ</span> へ更新する必要がある。もし <code>+ 1</code> を忘れて <code>left ← mid</code> と誤記したまま最大値より大きい未登録の <code>key</code> を探すと、<code>left = 6, right = 7</code> になった時点で <span class="ls-blank-chip" id="ls-chip-4">オ</span>。なお、未整列の配列へ二分探索を直接適用できない理由は <span class="ls-blank-chip" id="ls-chip-5">カ</span> である。
                    </p>
                `,
                blanks: [
                    { label: 'ア', title: '空欄［ア］：改良版バブルソートで1パス中に交換が無かったことを判定し終了する条件', opts: ['changed == 0', 'changed == 1', 'j == n - 1', 'i == 0'], ans: 0, hint: 'パスの最初に changed = 0 にして、交換したら 1 に変える。交換ゼロのままなら？', exp: '1度も交換が起きなかった（<strong>changed == 0</strong>）ならすでに昇順完了のため早期終了できます。' },
                    { label: 'イ', title: '空欄［イ］：完全昇順済み [10, 20, 30, 40] に対する改良版バブルソートの比較回数', opts: ['3', '6', '4', '1'], ans: 0, hint: 'パス1で隣接3組（10-20, 20-30, 30-40）を比べて交換ゼロ→その場で終了！', exp: 'パス1の <strong>3回</strong> 比較だけで交換ゼロを確認して終了します（標準版6回の半分！）。' },
                    { label: 'ウ', title: '空欄［ウ］：[10, 30, 20, 40] に対する改良版バブルソートの合計比較回数', opts: ['5', '3', '6', '4'], ans: 0, hint: 'パス1は3回比較（30と20を交換→changed=1）、パス2は2回比較（交換0→終了）！', exp: 'パス1（3回）＋ パス2（2回）＝ 合計 <strong>5回</strong> で早期終了します。' },
                    { label: 'エ', title: '空欄［エ］：二分探索で A[mid] < key のとき中央も除外して右半分へ絞る更新式', opts: ['mid + 1', 'mid', 'mid - 1', 'left + 1'], ans: 0, hint: 'A[mid] 自身はすでに key より小さいと分かったので1つ右から探す！', exp: '左端を <strong>mid + 1</strong> に進めることで毎回確実に探索範囲が縮まります。' },
                    { label: 'オ', title: '空欄［オ］：left ← mid（+1忘れ）のまま存在しない最大値超えを探した際の挙動（図1）', opts: ['mid が 6 のまま変わらず無限ループになる', '比較回数が1回増えて正常に未発見を返す', 'right が負の数になり配列外エラーで落ちる', '先頭の要素 A[0] が誤って一致扱いになる'], ans: 0, hint: '(6 + 7) ÷ 2 の整数商は常に 6！left に 6 を代入し直しても何も変わらない！', exp: '整数商 (6+7)÷2 = 6 のため left=6, right=7 が永遠に更新されず<strong>無限ループ</strong>に陥ります。' },
                    { label: 'カ', title: '空欄［カ］：未整列の配列に二分探索を直接適用してはいけない根本理由', opts: ['大小の偏りで探索範囲を半分に絞る前提が成り立たないため', '未整列の配列では中央の添字 mid の割り算が実行できないため', '未整列の配列は1次元ではなく常に2次元配列として扱われるため', '二分探索は要素数がちょうど2のべき乗個でないと動かないため'], ans: 0, hint: '「中央より小さければ左半分にしかない」と断言できるのは並んでいるから！', exp: '<strong>大小順に並んでいるからこそ片側半分を安全に切り捨てられる</strong>ため、事前の整列が絶対条件です。' }
                ]
            }
        ],
        redPenCases: [
            {
                id: 'ks-rp1', tab: '答案1：バブルソートで範囲外！', student: '🤼 勢い余った力士猫の答案',
                intro: '隣接比較のループ上限を要素末尾まで回して Sumo[j+1] が土俵外へ吹っ飛んだ！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '添字 0〜3 の4要素配列 Sumo で、隣同士の Sumo[j] と Sumo[j+1] を比較するどすこい。', isWrong: false },
                    { text: 'j を 0 から 3 まで繰り返して Sumo[j] と Sumo[j+1] を比べれば全部比較できるどすこい！', isWrong: true },
                    { text: 'j=3 のとき Sumo[4] を参照して範囲外エラーになるため、j は 0 から 2（末尾−1）まで回すどすこい。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ j=3 のとき何が起きるかビシッと指摘せよ！',
                tsukkomiOpts: [
                    'j=3 のとき Sumo[j+1] ＝ Sumo[4] となり範囲外エラー！jの上限は「末尾−1（2）」まで！',
                    'j を 1 から 4 まで回せば Sumo[j+1] が安全に土俵内に収まる！',
                    'Sumo[j] と Sumo[j] 自身を比較すれば範囲外にならずソートできる！'
                ],
                tsukkomiAns: 0,
                diag: { id: 'bubble_swap', name: '隣接比較 j+1 範囲外ぶっ飛び病', tip: 'A[j] と A[j+1] を比べるとき、j の最大値は必ず「未確定の右端 − 1」！' },
                exp: '4要素（添字0〜3）の隣接ペアは (0,1)(1,2)(2,3) の3組！<code>j</code> は必ず <strong>0〜2</strong> までです！'
            },
            {
                id: 'ks-rp2', tab: '答案2：二分探索の条件 < で1要素漏れ', student: '🥋 気合い不足門下生猫の答案',
                intro: '二分探索の継続条件を (left < right) にしてしまい、最後の1要素を見逃した！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '二分探索では探索範囲を left と right で管理しながら半分ずつ絞る押忍。', isWrong: false },
                    { text: '(left < right) の間繰り返す、と書いておけば端にあるデータも必ず全部見つかる押忍！', isWrong: true },
                    { text: 'left = right（残り1要素）になった瞬間に抜けてしまうため、(left <= right) が正解だ押忍。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 残り1要素を逃さない正しい条件式へ直せ！',
                tsukkomiOpts: [
                    'left = right の最後の1要素を調べる前に抜けてしまう！必ず (left <= right) にせよ！',
                    '条件を (left = right) にすれば最初から1要素だけ調べてすぐ終わる！',
                    '条件を (left >= right) にすれば範囲が0になっても永遠に探し続けられる！'
                ],
                tsukkomiAns: 0,
                diag: { id: 'bin_chop', name: '二分探索イコール抜け見落とし病', tip: '二分探索のループ継続条件は必ず「left <= right」（イコール必須）！' },
                exp: '<code>left = right</code> になった最後の1マスに目的値があることも多いので、<strong>left <= right</strong> が鉄則です！'
            },
            {
                id: 'ks-rp3', tab: '答案3：バブル1パスで最小値が右端？', student: '🐱 方向オンチ行司猫の答案',
                intro: '昇順バブルソートの1パス終了時に「何がどっちの端に確定するか」逆になっている！<strong>間違い箇所をタップ</strong>せよ！',
                segments: [
                    { text: '左から右へ Sumo[j] > Sumo[j+1] なら交換する昇順バブルソートを1パス実行したニャ。', isWrong: false },
                    { text: '1パス目が終わると、配列で一番小さい「最小値」が右端に確定するニャ！', isWrong: true },
                    { text: '大きい値を右へ右へと押し出すため、1パス終了時に右端に確定するのは「最大値」だニャ。', isWrong: false }
                ],
                tsukkomiPrompt: '🖍️ 昇順バブル1パス目で右端に確定する値を正せ！',
                tsukkomiOpts: [
                    '大きい値を右へ運ぶので、1パス終了時に右端に確定するのは「最大値」だ！',
                    '1パス終了時には必ず配列の中央値が真ん中に確定する決まりだ！',
                    'バブルソートは全パスが終わるまでどの1要素も位置が確定しない！'
                ],
                tsukkomiAns: 0,
                diag: { id: 'bubble_pass', name: 'バブル1パス確定値あべこべ病', tip: '左→右へ A[j] > A[j+1] で交換 → 1パス目で「最大値」が右端に確定！' },
                exp: '左から右へ大きい値を押し出すと、1パスごとに<strong>最大値</strong>から順に右端へ確定していきます！'
            }
        ],
        generateSpeedQ: () => {
            const pool = [
                { tag: '二分探索', text: '残り1要素まで漏らさず探す二分探索の継続条件は？', o: ['left <= right', 'left < right', 'left = right', 'left > right'], a: 0 },
                { tag: '二分探索', text: '昇順配列で Target < A[mid] のとき正しく更新すべき式は？', o: ['right ← mid - 1', 'left ← mid + 1', 'right ← mid + 1', 'left ← mid - 1'], a: 0 },
                { tag: 'バブル', text: '左→右の昇順バブルソートで1パス終了時に右端に確定するのは？', o: ['最大値', '最小値', '中央値', '平均値'], a: 0 },
                { tag: 'バブル', text: '昇順バブルソートで A[j] と A[j+1] を交換すべき条件は？', o: ['A[j] > A[j+1]', 'A[j] < A[j+1]', 'A[j] = A[j+1]', 'A[j] = 0'], a: 0 },
                { tag: '計算量', text: 'バブルソートでデータ件数が2倍になると最大比較回数は約何倍？', o: ['約4倍', '約2倍', '最大+1回', '不変'], a: 0 },
                { tag: '計算量', text: '昇順データ1000件から二分探索で探すときの最大比較回数は約何回？', o: ['約10回', '約100回', '約500回', '約1000回'], a: 0 }
            ];
            const p = pool[Math.floor(Math.random() * pool.length)];
            const ansTxt = p.o[p.a];
            const sh = [...p.o].sort(() => Math.random() - 0.5);
            return { tag: p.tag, text: p.text, opts: sh, ans: sh.indexOf(ansTxt) };
        },
        projectorQuestions: [
            { badge: 'LIVE Q1 // 二分チョップ', q: 'left=0, right=7 の昇順配列で (left+right)÷2 の整数部 mid は？', choices: ['① 2', '② 3', '③ 4', '④ 7'], ans: 1, exp: '7 ÷ 2 = 3.5 の整数部 → mid = 3！' },
            { badge: 'LIVE Q2 // 二分探索更新', q: '昇順配列で Target < A[mid] だったとき、左半分へ絞る正しい更新式は？', choices: ['① left ← mid + 1', '② right ← mid - 1', '③ right ← mid', '④ left ← mid - 1'], ans: 1, exp: '中央より左にある → 右端を縮めて right ← mid - 1！' },
            { badge: 'LIVE Q3 // バブル相撲1パス', q: '[9, 4, 7, 2] を左→右の昇順バブルソートで1パス実行した直後の配列は？', choices: ['① [4, 7, 2, 9]', '② [2, 4, 7, 9]', '③ [4, 9, 7, 2]', '④ [2, 9, 4, 7]'], ans: 0, exp: '(9,4)→[4,9,7,2]→(9,7)→[4,7,9,2]→(9,2)→[4,7,2,9]（9が右端確定）！' },
            { badge: 'LIVE Q4 // 計算量O(n²)', q: 'バブルソートで要素数 n が10倍になると、最大比較回数はおよそ何倍？', choices: ['① 約10倍', '② 約20倍', '③ 約100倍', '④ +10回'], ans: 2, exp: 'n(n-1)÷2 は n² に比例！10倍なら 10² ＝ 約100倍に増加！' },
            { badge: 'LIVE Q5 // 終了条件', q: '二分探索で要素数1（left = right）を逃さない正しいループ継続条件は？', choices: ['① left < right', '② left <= right', '③ left != right', '④ left > right'], ans: 1, exp: 'left = right の最後の1要素まで調べるため left <= right！' }
        ]
    });

    window.appExamSuite = suite;
    const bindBtns = () => {
        document.getElementById('btn-suite-mock')?.addEventListener('click', () => suite.openMock());
        document.getElementById('btn-suite-hub')?.addEventListener('click', () => suite.openHub());
        document.querySelectorAll('[data-suite-open="mock"]').forEach((b) => b.addEventListener('click', () => suite.openMock()));
        document.querySelectorAll('[data-suite-open="hub"]').forEach((b) => b.addEventListener('click', () => suite.openHub()));
    };
    if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', bindBtns);
    else bindBtns();
})();
