/* 公式集: 情報 */
Fml.book('情報', String.raw`
# 情報の表し方
高公¦情報量¦n\text{ ビットで表せる数}=2^n¦1 バイト = 8 ビット。
高事¦データ量の単位¦1\,\text{KB}=10^3\,\text{B},\ 1\,\text{MB}=10^6\,\text{B},\ 1\,\text{GB}=10^9\,\text{B}\\1\,\text{KiB}=2^{10}\,\text{B},\ 1\,\text{MiB}=2^{20}\,\text{B}¦教科書によっては 1 KB = 1024 B とする。
高公¦2 進法と 10 進法¦(b_n\cdots b_1b_0)_2=\sum_{i=0}^{n}b_i2^i¦16 進法の 1 けたは 2 進法の 4 けた。
高公¦2 の補数¦-x\to2^n-x¦全ビットを反転して 1 をたす。$n$ ビットで表せる範囲は $-2^{n-1}$ から $2^{n-1}-1$ まで。
高公¦浮動小数点数¦(-1)^s\times1.f\times2^{e-127}¦IEEE 754 の 32 ビット(符号 1、指数 8、仮数 23 ビット)。
高公¦画像のデータ量¦\text{横の画素数}\times\text{縦の画素数}\times\text{1 画素のビット数}\div8¦単位はバイト。24 ビットフルカラーは 1 画素 3 バイト。
高公¦音声のデータ量¦\text{標本化周波数}\times\text{量子化ビット数}\times\text{チャンネル数}\times\text{秒数}\div8¦単位はバイト。
高公¦動画のデータ量¦\text{1 フレームのデータ量}\times\text{fps}\times\text{秒数}¦
高理¦標本化定理¦f_s>2f_{\max}¦もとの波にふくまれる最高周波数の 2 倍より高い周波数で標本化すれば、もとの波を復元できる(シャノン・染谷)。
高公¦通信時間¦\text{時間}=\frac{\text{データ量}\times8}{\text{通信速度}\times\text{伝送効率}}¦データ量はバイト、速度は bps。
高公¦圧縮率¦\text{圧縮率}=\frac{\text{圧縮後のデータ量}}{\text{圧縮前のデータ量}}\times100¦
大定¦情報量(自己情報量)¦I(x)=-\log_2P(x)¦単位はビット。めずらしい出来事ほど大きい。
大定¦情報エントロピー¦H(X)=-\sum_iP(x_i)\log_2P(x_i)¦平均の情報量。すべて同じ確率のとき最大。
大定¦相互情報量¦I(X;Y)=H(X)-H(X|Y)=H(X)+H(Y)-H(X,Y)¦
大理¦情報源符号化定理¦H(X)\le L<H(X)+1¦最適な符号の平均符号長 $L$。ハフマン符号などで達成できる。
大理¦通信路容量(シャノン・ハートレー)¦C=B\log_2\left(1+\frac{S}{N}\right)¦$B$ は帯域幅[Hz]、$S/N$ は信号対雑音比。
大公¦ハミング距離と誤り訂正¦d\ge s+1,\quad d\ge2t+1¦最小距離 $d$ の符号は、$s$ 個の誤りを検出、$t$ 個の誤りを訂正できる。
# 論理回路
高定¦論理演算¦\text{AND}:\ A\cdot B,\quad\text{OR}:\ A+B\\\text{NOT}:\ \overline{A},\quad\text{XOR}:\ A\oplus B=A\overline{B}+\overline{A}B¦
高法¦ブール代数の法則¦A+AB=A,\quad A(A+B)=A\\A+\overline{A}B=A+B\\A+A=A,\quad A\cdot A=A¦上の行は吸収法則。
高法¦ド・モルガンの法則(論理)¦\overline{A\cdot B}=\overline{A}+\overline{B}\\\overline{A+B}=\overline{A}\cdot\overline{B}¦
高公¦半加算器・全加算器¦S=A\oplus B,\quad C=A\cdot B\\S=A\oplus B\oplus C_i,\ C_o=AB+(A\oplus B)C_i¦上が半加算器、下が全加算器。
# アルゴリズム
高定¦アルゴリズムの基本構造¦¦順次、選択(分岐)、反復(くり返し)の 3 つで、どんな手順も表せる(構造化定理)。
大定¦計算量(O 記法)¦f(n)\le c\,g(n)\ (n\ge n_0)¦このとき $f(n)=O(g(n))$。$O(1)<O(\log n)<O(n)<O(n\log n)<O(n^2)<O(2^n)$。
高公¦探索の計算量¦\text{線形探索}:\ O(n),\quad\text{二分探索}:\ O(\log n)¦二分探索は、並べかえてあるデータで使える。
高公¦整列の計算量¦¦バブル・選択・挿入: $O(n^2)$。マージ・ヒープ: $O(n\log n)$。クイック: 平均 $O(n\log n)$、最悪 $O(n^2)$。比較による整列は最悪の場合 $O(n\log n)$ より速くできない。
大理¦マスター定理¦T(n)=aT\left(\frac{n}{b}\right)+f(n)¦$p=\log_ba$ とする。$f$ が $n^p$ より(多項式の差で)小さければ $\Theta(n^p)$、同じ大きさなら $\Theta(n^p\log n)$、大きければ $\Theta(f(n))$(正則条件のもとで)。
大法¦最短経路と最小全域木¦d(v)=\min\{d(v),\ d(u)+w(u,v)\}¦ダイクストラ法: 重みが負でないグラフ。ベルマン・フォード法: 負の辺があってもよい。最小全域木はクラスカル法とプリム法。
大定¦P と NP¦\text{P}\subseteq\text{NP}¦P: 多項式時間で解ける問題。NP: 答えが正しいかを多項式時間で確かめられる問題。P = NP かどうかは未解決。
大理¦停止性問題¦¦どんなプログラムと入力についても、いつか止まるかどうかを必ず判定できるアルゴリズムは存在しない(チューリング)。
大定¦データ構造¦¦スタック: 後入れ先出し(LIFO)。キュー: 先入れ先出し(FIFO)。ほかに木、ヒープ、ハッシュ表、グラフなど。
# ネットワークとセキュリティ
高事¦TCP/IP の 4 階層¦¦アプリケーション層(HTTP、SMTP、DNS)、トランスポート層(TCP、UDP)、インターネット層(IP)、ネットワークインタフェース層(Ethernet、Wi-Fi)。
大事¦OSI 参照モデル¦¦第 7 層から: アプリケーション、プレゼンテーション、セッション、トランスポート、ネットワーク、データリンク、物理。
高公¦IPv4 アドレスとホスト数¦2^{32-n}-2¦プレフィックス長が $/n$ のネットワークで機器に割り当てられる数(ネットワークアドレスとブロードキャストアドレスを除く)。
高定¦情報セキュリティの 3 要素¦¦機密性(許された人だけが見られる)、完全性(正確で、書きかえられていない)、可用性(必要なときに使える)。
高法¦公開鍵暗号¦¦受け手の公開鍵で暗号化し、受け手の秘密鍵で復号する。デジタル署名では、送り手の秘密鍵で署名し、公開鍵で確かめる。
大公¦RSA 暗号¦n=pq,\quad ed\equiv1\pmod{(p-1)(q-1)}\\c\equiv m^e,\quad m\equiv c^d\pmod{n}¦大きな数の素因数分解がむずかしいことを利用する。
高公¦稼働率¦\text{稼働率}=\frac{\text{MTBF}}{\text{MTBF}+\text{MTTR}}¦直列: $ab$、並列: $1-(1-a)(1-b)$。
# データベースと AI
大法¦データベースの正規化¦¦第 1 正規形: くり返しをなくす。第 2 正規形: 主キーの一部だけで決まる項目を分ける。第 3 正規形: 主キー以外の項目で決まる項目を分ける。
大定¦トランザクションの ACID 特性¦¦原子性、一貫性、独立性(分離性)、永続性。
大公¦分類の評価指標¦\text{適合率}=\frac{TP}{TP+FP},\quad\text{再現率}=\frac{TP}{TP+FN}\\F_1=\frac{2\times\text{適合率}\times\text{再現率}}{\text{適合率}+\text{再現率}}¦正解率は $\frac{TP+TN}{\text{全体}}$。
大公¦勾配降下法¦\boldsymbol{w}\leftarrow\boldsymbol{w}-\eta\nabla L(\boldsymbol{w})¦$\eta$ は学習率、$L$ は損失関数。
大公¦活性化関数¦\sigma(x)=\frac{1}{1+e^{-x}},\quad\text{ReLU}(x)=\max(0,x)\\\text{softmax}(x_i)=\frac{e^{x_i}}{\sum_je^{x_j}}¦
大公¦ニューロンのモデル¦y=f\left(\sum_iw_ix_i+b\right)¦
大公¦損失関数¦\text{平均二乗誤差}:\ \frac1n\sum_i(y_i-\hat{y}_i)^2\\\text{交差エントロピー}:\ -\sum_iy_i\log\hat{y}_i¦
大公¦アテンション¦\text{softmax}\left(\frac{QK^T}{\sqrt{d_k}}\right)V¦
大公¦TF-IDF¦\text{tf}(t,d)\times\log\frac{N}{\text{df}(t)}¦文書の中での単語の重要さ。$N$ は文書の数。
大公¦コサイン類似度¦\cos\theta=\frac{\boldsymbol{a}\cdot\boldsymbol{b}}{|\boldsymbol{a}||\boldsymbol{b}|}¦
`);
