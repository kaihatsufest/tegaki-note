/* 公式集: 数学(小学校から高校) */
Fml.book('数学', String.raw`
# 数と計算
小公¦割合・比べる量・もとにする量¦\text{割合}=\frac{\text{比べる量}}{\text{もとにする量}}¦比べる量=もとにする量×割合、もとにする量=比べる量÷割合。↵0.01 が 1%、0.1 が 1 割。
小公¦速さ・道のり・時間¦\text{速さ}=\frac{\text{道のり}}{\text{時間}}¦道のり=速さ×時間、時間=道のり÷速さ。↵時速 36km は秒速 10m。
小公¦平均¦\text{平均}=\frac{\text{合計}}{\text{個数}}¦合計=平均×個数。
小公¦分数のたし算・ひき算¦\frac{b}{a}\pm\frac{d}{c}=\frac{bc\pm ad}{ac}¦分母をそろえて(通分して)から、分子を計算する。
小公¦分数のかけ算¦\frac{b}{a}\times\frac{d}{c}=\frac{b\times d}{a\times c}¦分母どうし、分子どうしをかける。
小公¦分数のわり算¦\frac{b}{a}\div\frac{d}{c}=\frac{b}{a}\times\frac{c}{d}¦わる数の逆数をかける。
小公¦単位量あたりの大きさ¦\text{人口密度}=\frac{\text{人口(人)}}{\text{面積}(\text{km}^2)}¦1km²あたりの人口。こみぐあいを比べるときに使う。
小公¦わり算とあまり¦\text{わられる数}=\text{わる数}\times\text{商}+\text{あまり}¦あまりはわる数より小さい。
小性¦比の性質¦a:b=(a\times m):(b\times m)¦比の前と後に同じ数をかけても、同じ数でわっても、比は等しい。
小公¦濃度(食塩水)¦\text{濃度}(\%)=\frac{\text{食塩}}{\text{食塩水}}\times100¦食塩水の重さ=水の重さ+食塩の重さ。
小事¦倍数の見分け方¦¦2 の倍数: 一の位が偶数。3 の倍数: 各位の数の和が 3 の倍数。4 の倍数: 下 2 けたが 4 の倍数。5 の倍数: 一の位が 0 か 5。8 の倍数: 下 3 けたが 8 の倍数。9 の倍数: 各位の数の和が 9 の倍数。
中法¦交換・結合・分配法則¦a+b=b+a,\quad ab=ba\\(a+b)+c=a+(b+c),\quad (ab)c=a(bc)\\a(b+c)=ab+ac¦分配法則は、かっこを外すときと共通因数でくくるときに使う。
中定¦絶対値¦|a|=\begin{cases}a&(a\ge0)\\-a&(a<0)\end{cases}¦数直線の上で、原点からその数までの距離。
中定¦平方根¦x^2=a\ \Rightarrow\ x=\pm\sqrt{a}\quad(a>0)¦2 乗すると $a$ になる数。$\sqrt{a}$ は正の方を表す。
中公¦平方根の計算¦\sqrt{a}\sqrt{b}=\sqrt{ab},\quad\frac{\sqrt{a}}{\sqrt{b}}=\sqrt{\frac{a}{b}}\\\sqrt{a^2b}=a\sqrt{b}¦$a>0$, $b>0$ のとき。
中公¦分母の有理化¦\frac{1}{\sqrt{a}}=\frac{\sqrt{a}}{a},\quad\frac{1}{\sqrt{a}+\sqrt{b}}=\frac{\sqrt{a}-\sqrt{b}}{a-b}¦分母に根号がない形に変える。
中例¦おもな平方根の値¦\sqrt2\approx1.41421,\ \sqrt3\approx1.73205\\\sqrt5\approx2.23606,\ \sqrt7\approx2.64575¦ひとよひとよにひとみごろ、ひとなみにおごれや、ふじさんろくおうむなく。
中理¦素因数分解の一意性¦n=p_1^{a_1}p_2^{a_2}\cdots p_k^{a_k}¦2 以上の自然数は、素数の積にただ 1 通りに表せる(順番の違いは数えない)。
高公¦約数の個数と総和¦(a+1)(b+1)(c+1)\cdots\\(1+p+\cdots+p^a)(1+q+\cdots+q^b)\cdots¦$n=p^aq^br^c\cdots$ のとき。上が正の約数の個数、下が約数の総和。
高性¦最大公約数と最小公倍数¦ab=\gcd(a,b)\times\operatorname{lcm}(a,b)¦$a$, $b$ は自然数。
高公¦ユークリッドの互除法¦\gcd(a,b)=\gcd(b,r)¦$a$ を $b$ でわったあまりが $r$ のとき。あまりが 0 になるまでくり返す。
高理¦1 次不定方程式¦ax+by=1¦$a$, $b$ が互いに素なら整数解がある。1 組の解 $(x_0,y_0)$ から、すべての解は $x=x_0+bk$, $y=y_0-ak$($k$ は整数)。
高公¦n 進法¦(a_ka_{k-1}\cdots a_0)_n=a_kn^k+\cdots+a_1n+a_0¦例: $1011_{(2)}=8+0+2+1=11$。
高定¦合同式¦a\equiv b\pmod{m}\iff m\mid(a-b)¦$m$ でわったあまりが等しいこと。両辺をたす、ひく、かけることができる。
高公¦循環小数を分数に直す¦0.\dot{a}\dot{b}=\frac{10a+b}{99}¦$x$ とおいて 100 倍し、ひき算して循環する部分を消す。
高定¦階乗¦n!=n(n-1)(n-2)\cdots2\cdot1,\quad0!=1¦
小公¦植木算(木と間の数)¦\text{両端に植える}:\ n+1\text{ 本}\\\text{両端に植えない}:\ n-1\text{ 本}\\\text{池のまわり}:\ n\text{ 本}¦$n$ は間の数。間の数は、全体の長さ÷間の長さ。
小公¦旅人算(出会い・追いつき)¦\text{出会うまでの時間}=\frac{\text{はなれている道のり}}{\text{速さの和}}\\\text{追いつくまでの時間}=\frac{\text{はなれている道のり}}{\text{速さの差}}¦2 人が同時に動き出し、それぞれ一定の速さで進むとき。
小公¦往復の平均の速さ¦\text{平均の速さ}=\frac{\text{往復の道のり}}{\text{往復の時間}}¦速さを足して 2 でわるのはまちがい。6km を時速 3km で行き、時速 6km で帰ると、12÷(2+1)=時速 4km。行き $u$、帰り $v$ なら $\frac{2uv}{u+v}$。
小公¦つるかめ算¦\text{足の多いほうの数}=\frac{\text{足の合計}-\text{少ないほうの足}\times\text{頭の数}}{\text{足の数の差}}¦つるとかめが 10 ぴきで足が 28 本なら、かめは (28−2×10)÷2=4 ひき。
小公¦和差算¦\text{大}=(\text{和}+\text{差})\div2\\\text{小}=(\text{和}-\text{差})\div2¦和が 50、差が 12 なら、大は 31、小は 19。
小定¦四捨五入する前の範囲¦7.5\leqq x<8.5¦小数第一位を四捨五入して 8 になる数の範囲。7.5 は入り、8.5 は入らない。「以上」は等号あり、「未満」は等号なし。
小公¦続けて値引きするとき¦P\times(1-a)\times(1-b)¦もとの値段 $P$、値引きの割合 $a$, $b$。1000 円の 2 割引きの 1 割引きは 1000×0.8×0.9=720 円。3 割引き(700 円)にはならない。
高理¦ベズーの等式¦ax+by=\gcd(a,b)¦どちらも 0 でない整数 $a$, $b$ について、これを満たす整数 $x$, $y$ が必ずある。互除法を逆にたどると求められる。
# 式の計算
中公¦指数法則(自然数)¦a^m\times a^n=a^{m+n}\\(a^m)^n=a^{mn}\\(ab)^n=a^nb^n¦
中公¦乗法公式¦(a+b)^2=a^2+2ab+b^2\\(a-b)^2=a^2-2ab+b^2\\(a+b)(a-b)=a^2-b^2\\(x+a)(x+b)=x^2+(a+b)x+ab¦逆に使うと因数分解の公式になる。
中公¦共通因数でくくる¦ma+mb=m(a+b)¦因数分解では、まずこれを考える。
高公¦たすきがけ¦acx^2+(ad+bc)x+bd=(ax+b)(cx+d)¦
高公¦3 文字の平方¦(a+b+c)^2=a^2+b^2+c^2+2ab+2bc+2ca¦
高公¦3 乗の公式¦(a\pm b)^3=a^3\pm3a^2b+3ab^2\pm b^3\\a^3\pm b^3=(a\pm b)(a^2\mp ab+b^2)¦複号同順。
高公¦3 文字の 3 乗¦a^3+b^3+c^3-3abc\\=(a+b+c)(a^2+b^2+c^2-ab-bc-ca)¦
高公¦n 乗の差の因数分解¦a^n-b^n=(a-b)(a^{n-1}+a^{n-2}b+\cdots+b^{n-1})¦
高公¦対称式¦a^2+b^2=(a+b)^2-2ab\\a^3+b^3=(a+b)^3-3ab(a+b)¦和 $a+b$ と積 $ab$ だけで表す。
高公¦二重根号¦\sqrt{(a+b)\pm2\sqrt{ab}}=\sqrt{a}\pm\sqrt{b}¦$a>b>0$ のとき。
高理¦二項定理¦(a+b)^n=\sum_{r=0}^{n}{}_nC_r\,a^{n-r}b^r¦一般項は $_nC_r\,a^{n-r}b^r$。係数を並べるとパスカルの三角形になる。
高公¦多項定理¦\frac{n!}{p!\,q!\,r!}a^pb^qc^r\quad(p+q+r=n)¦$(a+b+c)^n$ の展開式の一般項。
高理¦剰余の定理¦P(x)\div(x-\alpha)\text{ のあまり}=P(\alpha)¦$ax+b$ でわったあまりは $P\left(-\frac{b}{a}\right)$。
高理¦因数定理¦P(\alpha)=0\iff P(x)\text{ は }x-\alpha\text{ でわり切れる}¦高次方程式の因数分解に使う。
高性¦比例式¦\frac{a}{b}=\frac{c}{d}=k\ \Rightarrow\ \frac{a+c}{b+d}=k¦比例式は $=k$ とおいて計算する。
高公¦部分分数分解¦\frac{1}{(x+a)(x+b)}=\frac{1}{b-a}\left(\frac{1}{x+a}-\frac{1}{x+b}\right)¦$a\neq b$ のとき。数列の和や積分で使う。
高定¦複素数¦z=a+bi,\quad i^2=-1¦$a$ が実部、$b$ が虚部($a$, $b$ は実数)。$a+bi=c+di\iff a=c,\ b=d$。
高公¦複素数の計算¦\frac{a+bi}{c+di}=\frac{(ac+bd)+(bc-ad)i}{c^2+d^2}¦分母と共役な複素数 $c-di$ を分母と分子にかける。
# 方程式と不等式
中性¦等式の性質¦A=B\ \Rightarrow\ A\pm C=B\pm C,\\AC=BC,\quad\frac{A}{C}=\frac{B}{C}\ (C\neq0)¦
中公¦比例式の性質¦a:b=c:d\ \Rightarrow\ ad=bc¦外側の積と内側の積は等しい。
中公¦2 次方程式の解の公式¦x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}¦$ax^2+bx+c=0$ ($a\neq0$) の解。
高公¦解の公式(b が偶数)¦x=\frac{-b'\pm\sqrt{b'^2-ac}}{a}¦$ax^2+2b'x+c=0$ のとき。
高性¦判別式¦D=b^2-4ac¦$D>0$: 異なる 2 つの実数解。$D=0$: 重解。$D<0$: 異なる 2 つの虚数解。
高公¦解と係数の関係(2 次)¦\alpha+\beta=-\frac{b}{a},\quad\alpha\beta=\frac{c}{a}¦$ax^2+bx+c=0$ の 2 つの解を $\alpha$, $\beta$ とする。
高公¦解と係数の関係(3 次)¦\alpha+\beta+\gamma=-\frac{b}{a}\\\alpha\beta+\beta\gamma+\gamma\alpha=\frac{c}{a}\\\alpha\beta\gamma=-\frac{d}{a}¦$ax^3+bx^2+cx+d=0$ のとき。
高性¦1 の 3 乗根¦\omega=\frac{-1+\sqrt{3}i}{2},\quad\omega^3=1\\\omega^2+\omega+1=0¦$x^3=1$ の虚数解の 1 つを $\omega$ とおく。
高性¦共役な解¦P(a+bi)=0\ \Rightarrow\ P(a-bi)=0¦係数がすべて実数の方程式のとき。
高性¦不等式の性質¦A<B,\ C<0\ \Rightarrow\ AC>BC¦負の数をかけたり、負の数でわったりすると、不等号の向きが変わる。
高公¦2 次不等式¦(x-\alpha)(x-\beta)>0\iff x<\alpha,\ \beta<x\\(x-\alpha)(x-\beta)<0\iff\alpha<x<\beta¦$\alpha<\beta$ のとき。
高公¦絶対値を含む不等式¦|x|<c\iff-c<x<c\\|x|>c\iff x<-c,\ c<x¦$c>0$ のとき。
高理¦相加平均と相乗平均¦\frac{a+b}{2}\geqq\sqrt{ab}¦$a>0$, $b>0$ のとき。等号は $a=b$ のとき成り立つ。
高理¦コーシー・シュワルツの不等式¦(a^2+b^2)(x^2+y^2)\geqq(ax+by)^2¦等号は $ay=bx$ のとき。
高理¦三角不等式¦|a|-|b|\leqq|a+b|\leqq|a|+|b|¦
高定¦恒等式¦ax^2+bx+c=a'x^2+b'x+c'\\\iff a=a',\ b=b',\ c=c'¦どんな $x$ でも成り立つ等式。
高理¦3 つの数の相加平均と相乗平均¦\frac{a+b+c}{3}\geqq\sqrt[3]{abc}¦$a>0$, $b>0$, $c>0$ のとき。等号は $a=b=c$ のとき成り立つ。
# 関数
中公¦比例と反比例¦y=ax,\quad y=\frac{a}{x}¦$a$ は比例定数。反比例では $xy=a$ が一定。
中公¦1 次関数¦y=ax+b,\quad a=\frac{y\text{ の増加量}}{x\text{ の増加量}}¦$a$ が傾き(変化の割合)、$b$ が切片。¦+30,62 .A8,62 .B78,12 AB* t22,41:b
中公¦関数 y=ax² の変化の割合¦\frac{aq^2-ap^2}{q-p}=a(p+q)¦$x$ が $p$ から $q$ まで増加するとき。
高公¦2 次関数の頂点¦y=a(x-p)^2+q¦軸は直線 $x=p$、頂点は $(p,q)$。¦+22,72 ~30,10,38,38,48,58,58,62,68,58,78,38,86,10* |58,62,58,72- t58,80:p t14,62:q |22,62,58,62-
高公¦平方完成¦ax^2+bx+c=a\left(x+\frac{b}{2a}\right)^2-\frac{b^2-4ac}{4a}¦頂点は $\left(-\frac{b}{2a},-\frac{b^2-4ac}{4a}\right)$。
高公¦グラフの平行移動¦y=f(x-p)+q¦$y=f(x)$ を $x$ 軸方向に $p$、$y$ 軸方向に $q$ だけ動かしたグラフ。
高公¦グラフの対称移動¦y=-f(x),\quad y=f(-x),\quad y=-f(-x)¦順に、$x$ 軸、$y$ 軸、原点について対称。
高定¦偶関数と奇関数¦f(-x)=f(x),\quad f(-x)=-f(x)¦偶関数のグラフは $y$ 軸対称、奇関数のグラフは原点対称。
高定¦逆関数¦y=f(x)\iff x=f^{-1}(y)¦グラフは直線 $y=x$ について対称。
高定¦合成関数¦(g\circ f)(x)=g(f(x))¦
高公¦分数関数¦y=\frac{k}{x-p}+q¦漸近線は $x=p$ と $y=q$ の直角双曲線。
高公¦無理関数¦y=\sqrt{a(x-p)}¦$y=\sqrt{ax}$ を $x$ 軸方向に $p$ だけ動かした曲線。
小性¦比例・反比例の表の見方¦\text{比例}:\ y\div x=\text{決まった数}\\\text{反比例}:\ x\times y=\text{決まった数}¦比例では $x$ が 2 倍、3 倍になると $y$ も 2 倍、3 倍。反比例では $y$ は $\frac12$ 倍、$\frac13$ 倍になる。
中公¦点の平行移動と対称な点¦(x,y)\to(x+p,\ y+q)\\\text{点 }(a,b)\text{ について対称}:\ (2a-x,\ 2b-y)¦$x$ 軸について対称な点は $(x,-y)$、$y$ 軸は $(-x,y)$、原点は $(-x,-y)$。
# 平面図形: 角と線
小理¦三角形の内角の和¦\angle A+\angle B+\angle C=180\degree¦¦A38,10 B10,76 C90,76 [ABC] <BAC <ABC <ACB
中理¦三角形の外角¦\angle ACD=\angle A+\angle B¦外角は、それととなり合わない 2 つの内角の和に等しい。¦A32,12 B8,74 C62,74 D94,74 [ABC] CD <ACD <BAC <ABC
中公¦多角形の内角の和¦180\degree\times(n-2)¦$n$ 角形。正 $n$ 角形の 1 つの内角はこれを $n$ でわる。
中理¦多角形の外角の和¦360\degree¦何角形でも変わらない。
中公¦対角線の本数¦\frac{n(n-3)}{2}¦$n$ 角形の対角線。
中性¦対頂角¦\angle a=\angle b¦2 直線が交わるとき、向かい合う角は等しい。¦.A10,20 .B90,70 .C10,70 .D90,20 .O50,45 AB CD <<BOD=a <<AOC=b
中性¦平行線と角¦\ell\parallel m\iff\text{同位角が等しい}\\\ell\parallel m\iff\text{錯角が等しい}¦¦.A8,28 .B92,28 .C8,64 .D92,64 .E70,6 .F30,86 .P57.8,28 .Q41.8,64 AB CD EF /AB /CD <BPE=a <DQE=a <APF=a
中定¦垂直二等分線¦PA=PB¦線分 $AB$ の垂直二等分線の上の点は、$A$ と $B$ から等しい距離にある。¦A12,60 B88,60 P50,14 .M50,60 .N50,84 AB PN* PA- PB- =PA =PB <|BMP
中定¦角の二等分線¦PH=PK¦角の二等分線の上の点は、角の 2 辺から等しい距離にある。¦O10,74 .A92,74 .B72,8 P66,44 H66,74 K48.4,33.6 OA OB OP* PH PK =PH =PK <|OHP <|OKP
# 平面図形: 三角形
中理¦三角形の合同条件¦\triangle ABC\equiv\triangle DEF¦1. 3 組の辺がそれぞれ等しい。2. 2 組の辺とその間の角がそれぞれ等しい。3. 1 組の辺とその両端の角がそれぞれ等しい。¦@130,70 A24,12 B8,54 C52,54 D90,12 E74,54 F118,54 [ABC] [DEF] =AB =DE ==BC ==EF
中理¦直角三角形の合同条件¦¦1. 斜辺と 1 つの鋭角がそれぞれ等しい。2. 斜辺と他の 1 辺がそれぞれ等しい。¦@130,70 A48,10 B8,56 C48,56 D112,10 E72,56 F112,56 [ABC] [DEF] <|BCA <|EFD =AB =DE
中理¦三角形の相似条件¦\triangle ABC\backsim\triangle DEF¦1. 3 組の辺の比がすべて等しい。2. 2 組の辺の比とその間の角がそれぞれ等しい。3. 2 組の角がそれぞれ等しい。¦@130,80 A20,34 B8,66 C40,66 D86,8 E66,66 F120,66 [ABC] [DEF] <ABC <DEF <<ACB <<DFE
中理¦二等辺三角形の性質¦AB=AC\iff\angle B=\angle C¦頂角の二等分線は、底辺を垂直に二等分する。¦A50,10 B18,76 C82,76 .M50,76 [ABC] AM- =AB =AC <ABC <ACB <|CMA
中理¦三平方の定理(ピタゴラスの定理)¦a^2+b^2=c^2¦直角三角形の直角をはさむ 2 辺を $a$, $b$、斜辺を $c$ とする。逆も成り立つ。¦A84,12 B12,74 C84,74 [ABC] <|BCA BC:a AC:b AB:c
中例¦おもなピタゴラス数¦3:4:5,\quad5:12:13\\8:15:17,\quad7:24:25¦
中公¦三角定規の辺の比¦1:1:\sqrt2\quad(45\degree,45\degree,90\degree)\\1:\sqrt3:2\quad(30\degree,60\degree,90\degree)¦¦@140,80 .A12,66 .B62,66 .C62,16 .D76,66 .E128,66 .F128,36 [ABC] [DEF] <|ABC <|DEF t37,73:1 t68,42:1 t28,38:\sqrt2 t134,52:1 t102,73:\sqrt3 t98,42:2
中公¦正三角形の高さと面積¦h=\frac{\sqrt3}{2}a,\quad S=\frac{\sqrt3}{4}a^2¦1 辺が $a$。¦.A50,10 .B12,76 .C88,76 .M50,76 [ABC]#1 AM- t56,50:h BC:a <|CMA
中理¦中点連結定理¦MN\parallel BC,\quad MN=\frac12BC¦$M$, $N$ が辺 $AB$, $AC$ の中点のとき。¦A40,8 B8,78 C92,78 M24,43 N66,43 [ABC] MN* =AM =MB ==AN ==NC
中理¦平行線と線分の比¦\frac{AD}{AB}=\frac{AE}{AC}=\frac{DE}{BC}¦$DE\parallel BC$ のとき。$AD:DB=AE:EC$ も成り立つ。¦A40,8 B8,78 C92,78 D26,38 E62,38 [ABC] DE* /DE /BC
高理¦角の二等分線と比(内角)¦BD:DC=AB:AC¦$\angle A$ の二等分線と辺 $BC$ の交点を $D$ とする。¦A34,10 B10,76 C92,76 D41,76 [ABC] AD* <BAD <DAC
高理¦角の二等分線と比(外角)¦BD:DC=AB:AC¦$\angle A$ の外角の二等分線と直線 $BC$ の交点を $D$ とする($AB\neq AC$)。¦@130,76 A42,36 B6,66 C46,66 D119,66 .F69,13.5 [ABC] CD- AD* AF- <DAC <FAD
高定¦重心¦AG:GD=2:1¦3 本の中線の交点。¦A36,8 B8,78 C94,78 D51,78 E65,43 F22,43 G46,54.7 [ABC] AD* BE CF =BD =DC
高定¦外心¦OA=OB=OC¦3 辺の垂直二等分線の交点。外接円の中心。¦O50,46 A34,9.7 B14,63 C86,63 [ABC] oO,39.6 OA- OB- OC-
高定¦内心¦\angle BIC=90\degree+\frac12\angle A¦3 つの内角の二等分線の交点。内接円の中心で、3 辺までの距離が等しい。¦A34,8 B8,80 C94,80 I40.6,57.4 [ABC] oI,22.6 AI- BI- CI-
高定¦垂心¦AH\perp BC¦3 つの頂点から対辺にひいた垂線の交点。¦A40,8 B8,78 C92,78 H40,54.2 .D40,78 .E62.2,37.6 .F19.1,53.7 [ABC] AD BE CF <|CDA <|AEB <|AFC
高定¦傍心¦I_A¦1 つの内角の二等分線と、他の 2 つの外角の二等分線の交点。1 つの三角形に 3 つある。
高理¦オイラー線¦OG:GH=1:2¦外心 $O$、重心 $G$、垂心 $H$ は 1 直線上にある(正三角形を除く)。
大理¦九点円の定理¦r=\frac{R}{2}¦各辺の中点、垂線の足、頂点と垂心の中点の 9 点は 1 つの円周上にある。半径は外接円の半分。
高理¦チェバの定理¦\frac{BP}{PC}\cdot\frac{CQ}{QA}\cdot\frac{AR}{RB}=1¦3 直線 $AP$, $BQ$, $CR$ が 1 点で交わるとき。逆も成り立つ。¦A40,8 B8,78 C92,78 P43.4,78 Q60.5,35.6 R25.6,39.5 [ABC] AP BQ CR
高理¦メネラウスの定理¦\frac{BP}{PC}\cdot\frac{CQ}{QA}\cdot\frac{AR}{RB}=1¦三角形の 3 辺またはその延長と 1 本の直線が $P$, $Q$, $R$ で交わるとき。¦@120,84 A34,8 B8,72 C70,72 P112,72 Q55.7,46.7 R21.8,38 [ABC] CP PR* .S14,31
高理¦中線定理(パップスの定理)¦AB^2+AC^2=2(AM^2+BM^2)¦$M$ は辺 $BC$ の中点。¦A36,10 B8,76 C92,76 M50,76 [ABC] AM* =BM =MC
高理¦スチュワートの定理¦AB^2\cdot DC+AC^2\cdot BD=BC(AD^2+BD\cdot DC)¦$D$ は辺 $BC$ 上の点。
高性¦三角形の辺と角の大小¦|b-c|<a<b+c¦2 辺の和は残りの辺より長い。大きい辺に向かい合う角は大きい。
# 平面図形: 四角形と面積
小公¦長方形・正方形の面積¦S=ab,\quad S=a^2¦¦.A14,20 .B86,20 .C86,70 .D14,70 [ABCD]#1 DC:a BC:b
小公¦平行四辺形の面積¦S=ah¦底辺×高さ。¦.A34,18 .B94,18 .C68,70 .D8,70 .H34,70 [ABCD]#1 AH- <|CHA DC:a t42,46:h
小公¦三角形の面積¦S=\frac12ah¦底辺×高さ÷2。¦.A38,10 .B8,74 .C92,74 .H38,74 [ABC]#1 AH- <|CHA BC:a t46,48:h
小公¦台形の面積¦S=\frac12(a+b)h¦(上底+下底)×高さ÷2。¦.A34,16 .B74,16 .C92,72 .D8,72 .H34,72 [ABCD]#1 AH- <|CHA AB:a DC:b t42,46:h
小公¦ひし形の面積¦S=\frac12pq¦対角線×対角線÷2。¦.A50,8 .B90,45 .C50,82 .D10,45 [ABCD]#1 AC- BD- t58,28:p t30,39:q
小公¦円の面積と円周¦S=\pi r^2,\quad\ell=2\pi r¦小学校では円周率を 3.14 とする。¦.O50,45 .A88,45 oO,38#1 OA t68,39:r
中公¦おうぎ形の弧と面積¦\ell=2\pi r\times\frac{a}{360}\\S=\pi r^2\times\frac{a}{360}=\frac12\ell r¦$a$ は中心角(度)。¦.O50,78 .A12,40 .B88,40 ~12,40,28,28.6,50,24.3,72,28.6,88,40 OA OB <AOB=a t76,66:r t50,15:\ell
中性¦平行四辺形になる条件¦¦1. 2 組の対辺が平行。2. 2 組の対辺が等しい。3. 2 組の対角が等しい。4. 対角線がそれぞれの中点で交わる。5. 1 組の対辺が平行で長さが等しい。¦A30,16 D92,16 C70,72 B8,72 [ABCD] AC- BD- =AD =BC ==AB ==DC
中性¦特別な平行四辺形¦¦長方形: 対角線の長さが等しい。ひし形: 対角線が垂直に交わる。正方形: 両方が成り立つ。
高公¦三角形の面積(2 辺とその間の角)¦S=\frac12bc\sin A¦¦A12,74 B70,12 C90,74 [ABC]#1 <CAB AC:b AB:c
高公¦ヘロンの公式¦S=\sqrt{s(s-a)(s-b)(s-c)}\\s=\frac{a+b+c}{2}¦3 辺の長さから面積を求める。
高公¦内接円の半径と面積¦S=\frac12r(a+b+c)¦¦.A34,8 .B8,80 .C94,80 .I40.6,57.4 .H40.6,80 [ABC] oI,22.6#2 IH t47,69:r BC:a AC:b AB:c
高公¦外接円の半径と面積¦S=\frac{abc}{4R}¦
高理¦ブラーマグプタの公式¦S=\sqrt{(s-a)(s-b)(s-c)(s-d)}¦円に内接する四角形の面積。$s$ は周の半分。
高公¦正 n 角形の面積¦S=\frac{n}{2}R^2\sin\frac{2\pi}{n}¦半径 $R$ の円に内接する正 $n$ 角形。
中公¦相似比と面積比・体積比¦\text{面積比}=m^2:n^2\\\text{体積比}=m^3:n^3¦相似比が $m:n$ のとき。
高理¦ピックの定理¦S=I+\frac{B}{2}-1¦格子点を頂点とする多角形の面積。$I$ は内部、$B$ は周上の格子点の数。
# 平面図形: 円
中理¦円周角の定理¦\angle APB=\frac12\angle AOB¦同じ弧に対する円周角はどれも等しく、中心角の半分になる。¦O50,46 A18,67 B82,67 P38,9.6 oO,38.3 PA PB OA OB <APB <<AOB
中理¦直径と円周角(タレスの定理)¦\angle APB=90\degree¦$AB$ が直径のとき。¦O50,46 A12,46 B88,46 P64,10.7 oO,38 AB PA PB <|APB
中理¦円周角の定理の逆¦\angle APB=\angle AQB¦$P$, $Q$ が直線 $AB$ の同じ側にあり、角が等しければ、4 点 $A$, $B$, $P$, $Q$ は 1 つの円周上にある。¦.O50,46 A18,67 B82,67 P32,12 Q72,14.8 oO,38.3- PA PB QA QB AB <APB <AQB
中理¦円に内接する四角形¦\angle A+\angle C=180\degree¦向かい合う角の和は 180°。1 つの外角は、それととなり合う角の対角に等しい。¦.O50,46 A30,13.4 B14,59.2 C78,72 D82,25.6 oO,38.3 [ABCD] <BAD <<BCD
中性¦円の接線¦OP\perp\ell¦円の接線は、接点を通る半径に垂直。¦O50,38 P50,72 .A8,72 .B92,72 oO,34 OP AB* <|BPO
中理¦円外の点からの 2 本の接線¦PA=PB¦円の外の 1 点からひいた 2 本の接線の長さは等しい。¦@120,90 O38,45 P108,45 A50.9,14.7 B50.9,75.3 oO,33 PA* PB* OA OB OP- <|OAP <|OBP =PA =PB
高理¦接弦定理(接線と弦のつくる角)¦\angle BAT=\angle ACB¦接線と弦のつくる角は、その角の内部にある弧に対する円周角に等しい。¦.O50,40 A50,74 B82,51.6 C36,9 T94,74 .S6,74 oO,34 ST* [ABC] <BAT <ACB
高理¦方べきの定理(2 つの弦)¦PA\cdot PB=PC\cdot PD¦円の 2 つの弦、またはその延長が $P$ で交わるとき。¦.O50,45 A15,31 B80,68.5 C22,71 D82,24.4 P49.8,49.1 oO,38 AB CD
高理¦方べきの定理(接線)¦PT^2=PA\cdot PB¦$PT$ は円の接線。¦@124,90 .O42,46 P116,72 A78.3,61.2 B7.9,40.8 T51.6,81.8 oO,37 PB PT*
高性¦2 つの円の位置関係¦|r-r'|<d<r+r'¦2 点で交わる条件。$d=r+r'$ で外接、$d=|r-r'|$ で内接。$d$ は中心間の距離。¦@130,80 .A44,40 .B84,40 oA,32 oB,24 AB t64,34:d
高公¦共通接線の長さ¦\sqrt{d^2-(r-r')^2},\quad\sqrt{d^2-(r+r')^2}¦左が共通外接線、右が共通内接線。$d$ は中心間の距離。
高理¦トレミーの定理¦AB\cdot CD+AD\cdot BC=AC\cdot BD¦円に内接する四角形の辺と対角線の関係。¦.O50,46 A30,13.4 B14,59.2 C78,72 D82,25.6 oO,38.3 [ABCD] AC* BD*
高理¦シムソンの定理¦¦三角形の外接円上の点から 3 辺(またはその延長)に下ろした 3 本の垂線の足は 1 直線上にある。
高定¦アポロニウスの円¦PA:PB=m:n\ (m\neq n)¦2 定点からの距離の比が一定の点の軌跡は円になる。
大理¦モーリーの定理¦¦三角形の 3 つの内角の三等分線のうち、隣り合うものの交点を結ぶと正三角形になる。
大理¦デザルグの定理¦¦2 つの三角形の対応する頂点を結ぶ 3 直線が 1 点で交わるなら、対応する辺の交点 3 つは 1 直線上にある。
大理¦パスカルの定理¦¦円錐曲線に内接する六角形の、向かい合う辺の延長の交点 3 つは 1 直線上にある。
中性¦弦と弧の長さ¦\text{弦 }AB<\text{弧 }AB¦2 点を結ぶ線のうち、いちばん短いのは線分。同じ円では、等しい中心角に対する弦と弧はそれぞれ等しい。弧の長さは中心角に比例するが、弦の長さは比例しない。¦.O50,48 A16,66 B84,66 oO,38 AB* AO- BO-
# 空間図形
小公¦直方体・立方体の体積¦V=abc,\quad V=a^3¦直方体の対角線の長さは $\sqrt{a^2+b^2+c^2}$。¦.A10,34 .B64,34 .C64,82 .D10,82 .E30,12 .F84,12 .G84,60 .H30,60 [ABCD] AE BF CG EF FG DH- HG- EH- DC:a CG:b FG:c
小公¦角柱・円柱の体積¦V=Sh¦$S$ は底面積、$h$ は高さ。円柱は $V=\pi r^2h$。¦e50,18,30,10#1 e50,18,30,10 |20,18,20,72 |80,18,80,72 ~20,72,28,79,50,82,72,79,80,72 ~20,72,28,65,50,62,72,65,80,72- t88,46:h |50,18,80,18 t64,13:r
中公¦角錐・円錐の体積¦V=\frac13Sh¦円錐は $V=\frac13\pi r^2h$。¦.A50,8 .O50,72 .R82,72 |18,72,50,8,82,72 ~18,72,28,80,50,82.5,72,80,82,72 ~18,72,28,64,50,61.5,72,64,82,72- AO- OR- <|ROA t44,44:h t66,67:r
中公¦円錐の側面積¦S=\pi r\ell¦$\ell$ は母線の長さ。展開図のおうぎ形の中心角は $360\degree\times\frac{r}{\ell}$。
中公¦球の体積と表面積¦V=\frac43\pi r^3,\quad S=4\pi r^2¦体積は「身の上に心配ある参上」、表面積は「心配ある事情」。¦.O50,45 .A86,45 oO,36#1 oO,36 e50,45,36,10- OA t68,40:r
高公¦正四面体¦h=\frac{\sqrt6}{3}a,\quad V=\frac{\sqrt2}{12}a^3¦1 辺が $a$。¦.A48,8 .B10,66 .C66,82 .D90,54 AB AC AD BC CD BD- t42,82:a
高公¦切頭錐体(錐台)の体積¦V=\frac{h}{3}\left(S_1+\sqrt{S_1S_2}+S_2\right)¦$S_1$, $S_2$ は上下の底面積。円錐台は $\frac{\pi h}{3}(r_1^2+r_1r_2+r_2^2)$。
中理¦オイラーの多面体定理¦V-E+F=2¦(頂点の数)-(辺の数)+(面の数)=2。へこみのない多面体で成り立つ。
中事¦正多面体¦¦正四面体(面 4、辺 6、頂点 4)、正六面体(6、12、8)、正八面体(8、12、6)、正十二面体(12、30、20)、正二十面体(20、30、12)の 5 種類だけ。
高理¦三垂線の定理¦PO\perp\alpha,\ OH\perp\ell\ \Rightarrow\ PH\perp\ell¦$\ell$ は平面 $\alpha$ 上の直線。逆の組み合わせも成り立つ。¦@120,90 .A6,74 .B34,40 .C114,40 .D86,74 [ABCD]#1 P56,8 O56,54 H82,60 .L72,72 .M96,42 PO OH PH* LM <|HOP <|LHO t102,48:\ell
高理¦カヴァリエリの原理¦¦同じ高さで切った切り口の面積がいつも等しい 2 つの立体は、体積が等しい。
大理¦パップス・ギュルダンの定理¦V=2\pi\bar{y}\,S¦面積 $S$ の図形を、交わらない軸のまわりに回転した体積。$\bar{y}$ は重心から軸までの距離。
中公¦角柱・円柱の表面積¦S=ph+2B¦$p$ は底面の周の長さ、$h$ は高さ、$B$ は底面積。側面を開くと、横が底面の周、縦が高さの長方形になる。円柱は $S=2\pi rh+2\pi r^2$。
中公¦球の切り口の半径¦r=\sqrt{R^2-d^2}¦半径 $R$ の球を、中心から $d$ はなれた平面で切ったとき。切り口はいつも円。¦.O50,48 .M50,28 .P82,28 oO,38 e50,28,32,7#1 OM OP* <|OMP t42,38:d t72,44:R MP t64,22:r
# 三角比
高定¦三角比の定義¦\sin\theta=\frac{b}{c},\ \cos\theta=\frac{a}{c},\ \tan\theta=\frac{b}{a}¦直角三角形の底辺を $a$、高さを $b$、斜辺を $c$ とする。¦.A12,74 .B84,74 .C84,14 [ABC] <|ABC <BAC=\theta AB:a BC:b AC:c
高公¦三角比の相互関係¦\sin^2\theta+\cos^2\theta=1\\\tan\theta=\frac{\sin\theta}{\cos\theta}\\1+\tan^2\theta=\frac{1}{\cos^2\theta}¦
高例¦有名な角の三角比¦\begin{matrix}\theta&30\degree&45\degree&60\degree\\\sin&\frac12&\frac{\sqrt2}{2}&\frac{\sqrt3}{2}\\\cos&\frac{\sqrt3}{2}&\frac{\sqrt2}{2}&\frac12\\\tan&\frac{\sqrt3}{3}&1&\sqrt3\end{matrix}¦
高公¦90°−θ の三角比¦\sin(90\degree-\theta)=\cos\theta\\\cos(90\degree-\theta)=\sin\theta\\\tan(90\degree-\theta)=\frac{1}{\tan\theta}¦
高公¦180°−θ の三角比¦\sin(180\degree-\theta)=\sin\theta\\\cos(180\degree-\theta)=-\cos\theta\\\tan(180\degree-\theta)=-\tan\theta¦
高理¦正弦定理¦\frac{a}{\sin A}=\frac{b}{\sin B}=\frac{c}{\sin C}=2R¦$R$ は外接円の半径。¦.O50,46 A34,11.2 B14,60 C86,60 oO,38.4- [ABC] BC:a AC:b AB:c
高理¦余弦定理¦a^2=b^2+c^2-2bc\cos A\\\cos A=\frac{b^2+c^2-a^2}{2bc}¦¦A12,74 B66,12 C90,74 [ABC] <CAB BC:a AC:b AB:c
高理¦第 1 余弦定理¦a=b\cos C+c\cos B¦
# 三角関数
高定¦弧度法¦180\degree=\pi\text{ ラジアン}¦おうぎ形の弧の長さは $\ell=r\theta$、面積は $S=\frac12r^2\theta=\frac12r\ell$。
高定¦三角関数の定義¦\cos\theta=x,\ \sin\theta=y,\ \tan\theta=\frac{y}{x}¦単位円の周上の点 $(x,y)$、動径の角 $\theta$。¦+44,46 o44,46,32 .O44,46 P65,21.8 .H65,46 .X80,46 OP* PH- <XOP=\theta
高公¦負角・π の公式¦\sin(-\theta)=-\sin\theta,\ \cos(-\theta)=\cos\theta\\\sin(\theta+\pi)=-\sin\theta,\ \cos(\theta+\pi)=-\cos\theta\\\sin\left(\theta+\frac{\pi}{2}\right)=\cos\theta,\ \cos\left(\theta+\frac{\pi}{2}\right)=-\sin\theta¦
高理¦加法定理¦\sin(\alpha\pm\beta)=\sin\alpha\cos\beta\pm\cos\alpha\sin\beta\\\cos(\alpha\pm\beta)=\cos\alpha\cos\beta\mp\sin\alpha\sin\beta\\\tan(\alpha\pm\beta)=\frac{\tan\alpha\pm\tan\beta}{1\mp\tan\alpha\tan\beta}¦複号同順。「咲いたコスモスコスモス咲いた」。
高公¦2 倍角の公式¦\sin2\alpha=2\sin\alpha\cos\alpha\\\cos2\alpha=\cos^2\alpha-\sin^2\alpha\\=1-2\sin^2\alpha=2\cos^2\alpha-1\\\tan2\alpha=\frac{2\tan\alpha}{1-\tan^2\alpha}¦
高公¦半角の公式¦\sin^2\frac{\alpha}{2}=\frac{1-\cos\alpha}{2}\\\cos^2\frac{\alpha}{2}=\frac{1+\cos\alpha}{2}\\\tan^2\frac{\alpha}{2}=\frac{1-\cos\alpha}{1+\cos\alpha}¦
高公¦3 倍角の公式¦\sin3\alpha=3\sin\alpha-4\sin^3\alpha\\\cos3\alpha=4\cos^3\alpha-3\cos\alpha¦
高公¦三角関数の合成¦a\sin\theta+b\cos\theta=\sqrt{a^2+b^2}\sin(\theta+\alpha)¦$\cos\alpha=\frac{a}{\sqrt{a^2+b^2}}$, $\sin\alpha=\frac{b}{\sqrt{a^2+b^2}}$。¦+20,70 .O20,70 P74,24 .H74,70 OP* PH- t47,78:a t81,48:b .X90,70 <XOP=\alpha
高公¦積を和に直す公式¦\sin\alpha\cos\beta=\frac12\{\sin(\alpha+\beta)+\sin(\alpha-\beta)\}\\\cos\alpha\cos\beta=\frac12\{\cos(\alpha+\beta)+\cos(\alpha-\beta)\}\\\sin\alpha\sin\beta=-\frac12\{\cos(\alpha+\beta)-\cos(\alpha-\beta)\}¦
高公¦和を積に直す公式¦\sin A+\sin B=2\sin\frac{A+B}{2}\cos\frac{A-B}{2}\\\sin A-\sin B=2\cos\frac{A+B}{2}\sin\frac{A-B}{2}\\\cos A+\cos B=2\cos\frac{A+B}{2}\cos\frac{A-B}{2}\\\cos A-\cos B=-2\sin\frac{A+B}{2}\sin\frac{A-B}{2}¦
高性¦三角関数の周期¦\sin k\theta,\ \cos k\theta:\ \frac{2\pi}{|k|}\\\tan k\theta:\ \frac{\pi}{|k|}¦
高公¦媒介変数 t=tan(θ/2)¦\sin\theta=\frac{2t}{1+t^2},\ \cos\theta=\frac{1-t^2}{1+t^2}¦
# 指数と対数
高定¦指数の拡張¦a^0=1,\quad a^{-n}=\frac{1}{a^n},\quad a^{\frac{m}{n}}=\sqrt[n]{a^m}¦$a>0$、$m$, $n$ は正の整数。
高法¦指数法則¦a^ra^s=a^{r+s},\quad\frac{a^r}{a^s}=a^{r-s}\\(a^r)^s=a^{rs},\quad(ab)^r=a^rb^r¦$a>0$, $b>0$。
高性¦累乗根の性質¦\sqrt[n]{a}\sqrt[n]{b}=\sqrt[n]{ab},\quad\sqrt[m]{\sqrt[n]{a}}=\sqrt[mn]{a}¦$a>0$, $b>0$。
高定¦対数¦a^p=M\iff p=\log_aM¦底 $a>0$, $a\neq1$、真数 $M>0$。
高法¦対数の性質¦\log_aMN=\log_aM+\log_aN\\\log_a\frac{M}{N}=\log_aM-\log_aN\\\log_aM^k=k\log_aM\\\log_a1=0,\quad\log_aa=1¦
高公¦底の変換公式¦\log_ab=\frac{\log_cb}{\log_ca}¦特に $\log_ab=\frac{1}{\log_ba}$。
高性¦指数関数と対数関数のグラフ¦y=a^x,\quad y=\log_ax¦互いに逆関数で、直線 $y=x$ について対称。$a>1$ なら増加、$0<a<1$ なら減少。¦+36,56 ~4,54,20,51,36,44,48,30,58,8* ~38,86,42,68,48,56,62,44,90,34 .A8,84 .B84,8 AB- t70,8:a^x t84,26:\log_ax
高公¦けた数と小数首位¦n-1\leqq\log_{10}N<n\\-n\leqq\log_{10}N<-n+1¦上: $N$ の整数部分は $n$ けた。下: 小数第 $n$ 位に初めて 0 でない数字が現れる。
高例¦常用対数の値¦\log_{10}2\approx0.3010,\ \log_{10}3\approx0.4771\\\log_{10}7\approx0.8451¦
# 図形と方程式
高公¦2 点間の距離¦AB=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}¦¦+14,78 A28,62 B82,20 .H82,62 AB* AH- BH- <|AHB
高公¦内分点と外分点¦\left(\frac{nx_1+mx_2}{m+n},\frac{ny_1+my_2}{m+n}\right)\\\left(\frac{-nx_1+mx_2}{m-n},\frac{-ny_1+my_2}{m-n}\right)¦$A(x_1,y_1)$, $B(x_2,y_2)$ を $m:n$ に分ける点。
高公¦重心の座標¦\left(\frac{x_1+x_2+x_3}{3},\frac{y_1+y_2+y_3}{3}\right)¦
高公¦直線の方程式¦y-y_1=m(x-x_1)\\\frac{x}{a}+\frac{y}{b}=1¦上: 傾き $m$ で点 $(x_1,y_1)$ を通る。下: $x$ 切片 $a$、$y$ 切片 $b$。
高性¦2 直線の平行と垂直¦\text{平行}:\ m_1=m_2\\\text{垂直}:\ m_1m_2=-1¦
高公¦点と直線の距離¦d=\frac{|ax_0+by_0+c|}{\sqrt{a^2+b^2}}¦点 $(x_0,y_0)$ と直線 $ax+by+c=0$ の距離。¦.A8,70 .B92,34 P40,12 .H56.4,49.3 AB PH* <|BHP t54,28:d
高公¦三角形の面積(座標)¦S=\frac12|x_1y_2-x_2y_1|¦3 点 $O(0,0)$, $(x_1,y_1)$, $(x_2,y_2)$ を頂点とする。
高公¦円の方程式¦(x-a)^2+(y-b)^2=r^2\\x^2+y^2+lx+my+n=0¦中心 $(a,b)$、半径 $r$。¦+14,80 .C54,42 .R80,42 oC,28* CR t67,36:r t54,50:(a,b)
高公¦円の接線の方程式¦x_1x+y_1y=r^2¦円 $x^2+y^2=r^2$ の上の点 $(x_1,y_1)$ における接線。
高性¦円と直線の位置関係¦d<r,\quad d=r,\quad d>r¦順に、2 点で交わる、接する、共有点がない。$d$ は中心と直線の距離。
高性¦2 円の交点を通る図形¦f(x,y)+kg(x,y)=0¦$f=0$ と $g=0$ の交点を通る円または直線。
高性¦不等式の表す領域¦y>f(x),\quad(x-a)^2+(y-b)^2<r^2¦左は曲線の上側、右は円の内部。
# 数列
高公¦等差数列¦a_n=a+(n-1)d\\S_n=\frac{n(a+\ell)}{2}=\frac{n\{2a+(n-1)d\}}{2}¦初項 $a$、公差 $d$、末項 $\ell$。
高公¦等比数列¦a_n=ar^{n-1}\\S_n=\frac{a(1-r^n)}{1-r}=\frac{a(r^n-1)}{r-1}\quad(r\neq1)¦初項 $a$、公比 $r$。$r=1$ なら $S_n=na$。
高性¦等差中項・等比中項¦2b=a+c,\quad b^2=ac¦$a$, $b$, $c$ がこの順に等差数列、等比数列。
高公¦自然数の和¦\sum_{k=1}^{n}k=\frac12n(n+1)¦
高公¦平方の和¦\sum_{k=1}^{n}k^2=\frac16n(n+1)(2n+1)¦
高公¦立方の和¦\sum_{k=1}^{n}k^3=\left\{\frac12n(n+1)\right\}^2¦
高公¦奇数の和¦1+3+5+\cdots+(2n-1)=n^2¦
高性¦Σ の性質¦\sum_{k=1}^{n}(pa_k+qb_k)=p\sum_{k=1}^{n}a_k+q\sum_{k=1}^{n}b_k¦
高公¦階差数列¦a_n=a_1+\sum_{k=1}^{n-1}b_k\quad(n\geqq2)¦$b_n=a_{n+1}-a_n$。
高公¦和と一般項¦a_1=S_1,\quad a_n=S_n-S_{n-1}\ (n\geqq2)¦
高公¦漸化式(2 項間)¦a_{n+1}=pa_n+q\\a_{n+1}-\alpha=p(a_n-\alpha),\quad\alpha=p\alpha+q¦$p\neq1$ のとき。
高公¦漸化式(3 項間)¦a_{n+2}+pa_{n+1}+qa_n=0¦特性方程式 $x^2+px+q=0$ の異なる解 $\alpha$, $\beta$ を使うと $a_n=A\alpha^n+B\beta^n$。
高例¦フィボナッチ数列¦F_{n+2}=F_{n+1}+F_n\\F_n=\frac{1}{\sqrt5}\left\{\left(\frac{1+\sqrt5}{2}\right)^n-\left(\frac{1-\sqrt5}{2}\right)^n\right\}¦$F_1=F_2=1$。隣り合う項の比は黄金比 $\frac{1+\sqrt5}{2}\approx1.618$ に近づく。
高法¦数学的帰納法¦¦1. $n=1$ のとき成り立つ。2. $n=k$ で成り立つと仮定すると $n=k+1$ でも成り立つ。この 2 つを示せば、すべての自然数 $n$ で成り立つ。
# ベクトル
高性¦ベクトルの和と差¦\overrightarrow{AB}+\overrightarrow{BC}=\overrightarrow{AC}\\\overrightarrow{AB}=\overrightarrow{OB}-\overrightarrow{OA}¦¦A10,70 B54,18 C92,62 AB> BC> AC>*
高定¦内積¦\vec{a}\cdot\vec{b}=|\vec{a}||\vec{b}|\cos\theta\\=a_1b_1+a_2b_2¦空間では $+a_3b_3$ が加わる。¦.O14,70 .A90,70 .B62,18 OA> OB> <AOB=\theta t60,79:\vec{a} t30,38:\vec{b}
高性¦内積の性質¦\vec{a}\cdot\vec{a}=|\vec{a}|^2\\|\vec{a}+\vec{b}|^2=|\vec{a}|^2+2\vec{a}\cdot\vec{b}+|\vec{b}|^2¦
高公¦ベクトルの大きさとなす角¦|\vec{a}|=\sqrt{a_1^2+a_2^2}\\\cos\theta=\frac{\vec{a}\cdot\vec{b}}{|\vec{a}||\vec{b}|}¦
高性¦ベクトルの平行と垂直¦\vec{a}\parallel\vec{b}\iff\vec{b}=k\vec{a}\\\vec{a}\perp\vec{b}\iff\vec{a}\cdot\vec{b}=0¦$\vec{a}$, $\vec{b}$ は $\vec{0}$ でない。
高公¦分点の位置ベクトル¦\vec{p}=\frac{n\vec{a}+m\vec{b}}{m+n}¦線分 $AB$ を $m:n$ に内分する点。重心は $\frac{\vec{a}+\vec{b}+\vec{c}}{3}$。
高性¦3 点が一直線上にある条件¦\overrightarrow{OP}=s\overrightarrow{OA}+t\overrightarrow{OB},\quad s+t=1¦$s\geqq0$, $t\geqq0$ なら点 $P$ は線分 $AB$ 上。
高公¦ベクトルと三角形の面積¦S=\frac12\sqrt{|\vec{a}|^2|\vec{b}|^2-(\vec{a}\cdot\vec{b})^2}¦
高公¦直線のベクトル方程式¦\vec{p}=\vec{a}+t\vec{d}\\\vec{n}\cdot(\vec{p}-\vec{a})=0¦$\vec{d}$ は方向ベクトル、$\vec{n}$ は法線ベクトル。
高公¦平面の方程式¦a(x-x_0)+b(y-y_0)+c(z-z_0)=0¦点 $(x_0,y_0,z_0)$ を通り、$\vec{n}=(a,b,c)$ に垂直。
高公¦球面の方程式¦(x-a)^2+(y-b)^2+(z-c)^2=r^2¦
高性¦4 点が同じ平面上にある条件¦\overrightarrow{OP}=s\overrightarrow{OA}+t\overrightarrow{OB}+u\overrightarrow{OC}\\s+t+u=1¦
高公¦空間の直線の方程式¦\frac{x-x_0}{a}=\frac{y-y_0}{b}=\frac{z-z_0}{c}¦点 $(x_0,y_0,z_0)$ を通り、$(a,b,c)$ に平行な直線($abc\neq0$)。媒介変数 $t$ では $x=x_0+at$, $y=y_0+bt$, $z=z_0+ct$。
高公¦点と平面の距離¦h=\frac{|ax_0+by_0+cz_0+d|}{\sqrt{a^2+b^2+c^2}}¦点 $(x_0,y_0,z_0)$ と平面 $ax+by+cz+d=0$ の距離。
# 場合の数と確率
中定¦確率の定義¦P(A)=\frac{a}{n}¦起こりうる場合が全部で $n$ 通りあり、どれも同じ程度に確からしいとき。$0\leqq P(A)\leqq1$。
高法¦和の法則と積の法則¦n(A\cup B)=n(A)+n(B)-n(A\cap B)\\\text{続けて起こる場合}:\ m\times n¦
高公¦順列¦{}_nP_r=n(n-1)\cdots(n-r+1)=\frac{n!}{(n-r)!}¦異なる $n$ 個から $r$ 個を取って並べる。
高公¦組み合わせ¦{}_nC_r=\frac{{}_nP_r}{r!}=\frac{n!}{r!(n-r)!}¦異なる $n$ 個から $r$ 個を選ぶ。
高性¦組み合わせの性質¦{}_nC_r={}_nC_{n-r}\\{}_nC_r={}_{n-1}C_{r-1}+{}_{n-1}C_r¦下の式はパスカルの三角形の作り方。
高公¦円順列・じゅず順列¦(n-1)!,\quad\frac{(n-1)!}{2}¦じゅず順列は、裏返して同じになるものを同じと考える($n\geqq3$)。
高公¦重複順列¦n^r¦異なる $n$ 個から、くり返しを許して $r$ 個並べる。
高公¦重複組み合わせ¦{}_nH_r={}_{n+r-1}C_r¦
高公¦同じものを含む順列¦\frac{n!}{p!\,q!\,r!}\quad(p+q+r=n)¦
高法¦ド・モルガンの法則¦\overline{A\cup B}=\overline{A}\cap\overline{B}\\\overline{A\cap B}=\overline{A}\cup\overline{B}¦
高公¦確率の加法定理¦P(A\cup B)=P(A)+P(B)-P(A\cap B)¦排反なら $P(A\cap B)=0$。
高公¦余事象の確率¦P(\overline{A})=1-P(A)¦「少なくとも 1 つ」のときに使うことが多い。
高性¦独立な試行の確率¦P(A\cap B)=P(A)P(B)¦
高公¦反復試行の確率¦{}_nC_r\,p^r(1-p)^{n-r}¦確率 $p$ の事象が $n$ 回のうちちょうど $r$ 回起こる確率。
高定¦条件付き確率¦P_A(B)=\frac{P(A\cap B)}{P(A)}¦$A$ が起こったときに $B$ が起こる確率。乗法定理は $P(A\cap B)=P(A)P_A(B)$。
高定¦期待値¦E(X)=\sum_{k=1}^{n}x_kp_k¦
# データの分析と統計
小定¦代表値¦¦平均値: 合計÷個数。中央値: 大きさの順に並べたときの真ん中の値。最頻値: いちばん多く出てくる値。
中公¦相対度数¦\text{相対度数}=\frac{\text{その階級の度数}}{\text{度数の合計}}¦
中定¦四分位範囲¦\text{四分位範囲}=Q_3-Q_1¦$Q_1$ は第 1 四分位数、$Q_3$ は第 3 四分位数。箱ひげ図の箱の長さ。
高公¦外れ値の目安¦x<Q_1-1.5(Q_3-Q_1)\\x>Q_3+1.5(Q_3-Q_1)¦
高定¦分散と標準偏差¦s^2=\frac1n\sum_{i=1}^{n}(x_i-\bar{x})^2=\overline{x^2}-(\bar{x})^2\\s=\sqrt{s^2}¦
高定¦共分散と相関係数¦s_{xy}=\frac1n\sum_{i=1}^{n}(x_i-\bar{x})(y_i-\bar{y})\\r=\frac{s_{xy}}{s_xs_y}\quad(-1\leqq r\leqq1)¦1 に近いほど強い正の相関、-1 に近いほど強い負の相関。相関があっても因果関係があるとは限らない。
高公¦変量の変換¦y=ax+b\ \Rightarrow\ \bar{y}=a\bar{x}+b,\\s_y^2=a^2s_x^2,\quad s_y=|a|s_x¦
高公¦偏差値¦\frac{x-\bar{x}}{s}\times10+50¦平均が 50、標準偏差が 10 になるように直した値。
高公¦期待値と分散の性質¦E(aX+b)=aE(X)+b\\V(aX+b)=a^2V(X)\\V(X)=E(X^2)-\{E(X)\}^2¦
高性¦和の期待値と分散¦E(X+Y)=E(X)+E(Y)\\V(X+Y)=V(X)+V(Y)¦下の式は $X$ と $Y$ が独立のとき。
高公¦二項分布¦E(X)=np,\quad V(X)=np(1-p)¦$X$ が二項分布 $B(n,p)$ に従うとき。
高公¦正規分布と標準化¦Z=\frac{X-m}{\sigma}¦$X$ が $N(m,\sigma^2)$ に従うとき、$Z$ は標準正規分布 $N(0,1)$ に従う。±1σ に約 68.3%、±2σ に約 95.4%、±3σ に約 99.7%。¦@120,80 |6,66,114,66 ~8,65,22,63,36,52,48,26,60,12,72,26,84,52,98,63,112,65* |60,12,60,66- |42,40,42,66- |78,40,78,66- t60,74:m t36,74:m-\sigma t84,74:m+\sigma
高公¦標本平均¦E(\overline{X})=m,\quad\sigma(\overline{X})=\frac{\sigma}{\sqrt{n}}¦母平均 $m$、母標準偏差 $\sigma$、標本の大きさ $n$。
高公¦母平均の推定(信頼度 95%)¦\overline{X}-1.96\frac{\sigma}{\sqrt{n}}\leqq m\leqq\overline{X}+1.96\frac{\sigma}{\sqrt{n}}¦信頼度 99% なら 1.96 を 2.58 に変える。
高公¦母比率の推定(信頼度 95%)¦R\pm1.96\sqrt{\frac{R(1-R)}{n}}¦$R$ は標本比率。
高法¦仮説検定の手順¦¦1. 帰無仮説を立てる。2. 有意水準(5% など)を決める。3. 検定統計量を求める。4. 棄却域に入れば帰無仮説を捨てる。入らなければ「否定できない」と結論する。
小定¦範囲(レンジ)¦\text{範囲}=\text{最大の値}-\text{最小の値}¦散らばりの大きさの目安。はずれた値が 1 つあるだけで大きく変わる。
中定¦階級値と累積相対度数¦\text{階級値}=\frac{\text{階級の下の端}+\text{上の端}}{2}\\\text{累積相対度数}=\frac{\text{その階級までの度数の合計}}{\text{度数の合計}}¦10 以上 20 未満の階級値は 15。累積相対度数は、最後の階級で 1 になる。
中公¦標本調査による推定¦N\approx M\times\frac{k}{n}¦全体の数 $M$、標本の大きさ $n$、標本の中であてはまった数 $k$。標本はかたよりなく(無作為に)選ぶ。
高公¦加重平均¦\bar{x}=\frac{w_1x_1+w_2x_2+\cdots+w_nx_n}{w_1+w_2+\cdots+w_n}¦平均 60 点の 10 人と平均 80 点の 30 人を合わせると、(600+2400)÷40=75 点。70 点ではない。
高定¦変動係数¦CV=\frac{s}{\bar{x}}¦平均に対する散らばりの割合。平均が大きくちがうものどうしを比べるときに使う。0 が「何もない」を表す正の量に限る。
# 集合と論理
高定¦必要条件と十分条件¦p\Rightarrow q¦$p$ は $q$ であるための十分条件、$q$ は $p$ であるための必要条件。両向きなら必要十分条件(同値)。
高性¦逆・裏・対偶¦p\Rightarrow q\iff\overline{q}\Rightarrow\overline{p}¦もとの命題と対偶の真偽は一致する。逆 $q\Rightarrow p$ と裏 $\overline{p}\Rightarrow\overline{q}$ の真偽は一致するとは限らない。
高法¦背理法¦¦命題が成り立たないと仮定して矛盾を導き、もとの命題が正しいことを示す。例: $\sqrt2$ が無理数であることの証明。
高性¦「すべて」と「ある」の否定¦\overline{\forall x\,p(x)}\iff\exists x\,\overline{p(x)}¦「すべての $x$ で $p$」の否定は「ある $x$ で $p$ でない」。
高公¦集合の要素の個数(3 つ)¦n(A\cup B\cup C)=n(A)+n(B)+n(C)\\-n(A\cap B)-n(B\cap C)-n(C\cap A)\\+n(A\cap B\cap C)¦
# 複素数平面
高定¦極形式¦z=r(\cos\theta+i\sin\theta)¦$r=|z|=\sqrt{a^2+b^2}$、$\theta=\arg z$。¦+24,68:実,虚 .O24,68 .Z72,24 .H72,68 OZ* ZH- .X88,68 <XOZ=\theta t42,40:r t80,18:z
高性¦共役な複素数¦z\bar{z}=|z|^2,\quad\overline{zw}=\bar{z}\,\bar{w}\\z\text{ が実数}\iff\bar{z}=z¦
高公¦積と商¦|z_1z_2|=|z_1||z_2|\\\arg(z_1z_2)=\arg z_1+\arg z_2\\\arg\frac{z_1}{z_2}=\arg z_1-\arg z_2¦$r(\cos\theta+i\sin\theta)$ をかけると、$r$ 倍して $\theta$ 回転する。
高理¦ド・モアブルの定理¦(\cos\theta+i\sin\theta)^n=\cos n\theta+i\sin n\theta¦$n$ は整数。
高公¦1 の n 乗根¦z_k=\cos\frac{2k\pi}{n}+i\sin\frac{2k\pi}{n}\\(k=0,1,\ldots,n-1)¦単位円に内接する正 $n$ 角形の頂点になる。
高公¦点の回転¦\beta-\gamma=(\cos\theta+i\sin\theta)(\alpha-\gamma)¦点 $\alpha$ を点 $\gamma$ のまわりに $\theta$ だけ回転した点が $\beta$。
# 2 次曲線
高公¦放物線¦y^2=4px¦焦点 $(p,0)$、準線 $x=-p$。接線は $y_1y=2p(x+x_1)$。¦+34,45 ~84,8,58,20,42,33,34,45,42,57,58,70,84,82* |16,6,16,84- .F54,45 t56,54:F .P64,17 .H16,17 PF PH- t70,14:P
高公¦楕円¦\frac{x^2}{a^2}+\frac{y^2}{b^2}=1\quad(a>b>0)¦焦点 $(\pm\sqrt{a^2-b^2},0)$。2 つの焦点からの距離の和は $2a$。面積は $\pi ab$。¦@120,84 +60,42 e60,42,48,30* .F22,42 .G98,42 .P78,14.2 PF PG t24,50:F' t97,50:F t82,9:P
高公¦双曲線¦\frac{x^2}{a^2}-\frac{y^2}{b^2}=1¦焦点 $(\pm\sqrt{a^2+b^2},0)$。距離の差は $2a$。漸近線は $y=\pm\frac{b}{a}x$。¦@120,90 +60,45 ~106,8,88,25,80,37,78,45,80,53,88,65,106,82* ~14,8,32,25,40,37,42,45,40,53,32,65,14,82* |14,6,106,84- |14,84,106,6-
高公¦2 次曲線の接線¦\frac{x_1x}{a^2}\pm\frac{y_1y}{b^2}=1¦楕円は $+$、双曲線は $-$。接点は $(x_1,y_1)$。
高定¦離心率¦e=\frac{PF}{PH}¦焦点と準線からの距離の比。$0<e<1$ で楕円、$e=1$ で放物線、$e>1$ で双曲線。
高公¦極座標¦x=r\cos\theta,\quad y=r\sin\theta\\r^2=x^2+y^2¦
高公¦2 次曲線の極方程式¦r=\frac{ea}{1+e\cos\theta}¦極が焦点、準線が $x=a$($a>0$)、離心率 $e$。
高例¦サイクロイド¦x=a(\theta-\sin\theta),\ y=a(1-\cos\theta)¦円が直線の上を転がるときの、円周上の 1 点の軌跡。1 つ分の長さは $8a$、面積は $3\pi a^2$。¦@130,60 |4,48,126,48 ~10,48,11,42,17,30,31,17,47,10,65,8,83,10,99,17,113,30,119,42,120,48* o65,28,20
高例¦アステロイド¦x=a\cos^3\theta,\ y=a\sin^3\theta¦$x^{\frac23}+y^{\frac23}=a^{\frac23}$。全体の長さは $6a$、面積は $\frac38\pi a^2$。
高例¦カージオイド(心臓形)¦r=a(1+\cos\theta)¦長さは $8a$、面積は $\frac32\pi a^2$。
# 極限
高公¦数列の極限¦\lim_{n\to\infty}r^n=\begin{cases}\infty&(r>1)\\1&(r=1)\\0&(|r|<1)\end{cases}¦$r\leqq-1$ のときは振動して極限がない。
高公¦無限等比級数¦\sum_{n=1}^{\infty}ar^{n-1}=\frac{a}{1-r}\quad(|r|<1)¦
高理¦はさみうちの原理¦a_n\leqq c_n\leqq b_n,\ a_n\to\alpha,\ b_n\to\alpha\\\Rightarrow\ c_n\to\alpha¦
高公¦三角関数の極限¦\lim_{x\to0}\frac{\sin x}{x}=1\\\lim_{x\to0}\frac{1-\cos x}{x^2}=\frac12¦$x$ はラジアン。
高定¦ネイピア数 e¦e=\lim_{h\to0}(1+h)^{\frac1h}=\lim_{n\to\infty}\left(1+\frac1n\right)^n\\e=2.71828\cdots¦
高公¦指数と対数の極限¦\lim_{x\to0}\frac{e^x-1}{x}=1,\quad\lim_{x\to0}\frac{\log(1+x)}{x}=1¦
高定¦関数の連続¦\lim_{x\to a}f(x)=f(a)¦
高理¦中間値の定理¦f(a)f(b)<0\ \Rightarrow\ f(c)=0¦閉区間 $[a,b]$ で連続なら、$a<c<b$ となる $c$ が少なくとも 1 つある。
高性¦不定形の種類¦\frac00,\ \frac{\infty}{\infty},\ 0\times\infty,\ \infty-\infty,\ 1^\infty,\ 0^0,\ \infty^0¦そのままでは極限が決まらない形。因数分解、有理化、対数をとるなどして変形する。
# 微分
高定¦導関数の定義¦f'(x)=\lim_{h\to0}\frac{f(x+h)-f(x)}{h}¦¦+14,76 ~18,72,36,64,54,44,68,22,76,6* .A22,76 .B84,18 AB t60,28:傾き
高公¦基本の微分¦(x^n)'=nx^{n-1},\quad(c)'=0\\(e^x)'=e^x,\quad(a^x)'=a^x\log a\\(\log|x|)'=\frac1x,\quad(\log_a|x|)'=\frac{1}{x\log a}¦
高公¦三角関数の微分¦(\sin x)'=\cos x\\(\cos x)'=-\sin x\\(\tan x)'=\frac{1}{\cos^2x}¦
高公¦積の微分¦(fg)'=f'g+fg'¦
高公¦商の微分¦\left(\frac{f}{g}\right)'=\frac{f'g-fg'}{g^2}¦
高公¦合成関数の微分¦\{f(g(x))\}'=f'(g(x))\,g'(x)\\\frac{dy}{dx}=\frac{dy}{du}\cdot\frac{du}{dx}¦
高公¦逆関数・媒介変数の微分¦\frac{dy}{dx}=\frac{1}{\frac{dx}{dy}},\quad\frac{dy}{dx}=\frac{\frac{dy}{dt}}{\frac{dx}{dt}}¦
高公¦接線と法線¦y-f(a)=f'(a)(x-a)\\y-f(a)=-\frac{1}{f'(a)}(x-a)¦上が接線、下が法線($f'(a)\neq0$)。
高理¦平均値の定理¦\frac{f(b)-f(a)}{b-a}=f'(c)\quad(a<c<b)¦$[a,b]$ で連続、$(a,b)$ で微分可能のとき。¦+12,80 ~18,64,30,38,46,24,62,20,78,24,90,34* .A18,64 .B78,24 AB .C24,31 .D70,1 CD- t18,72:a t78,32:b
高性¦増減と極値¦f'(x)>0:\ \text{増加},\quad f'(x)<0:\ \text{減少}¦$f'(a)=0$ で符号が正から負に変われば極大、負から正に変われば極小。
高性¦凹凸と変曲点¦f''(x)>0:\ \text{下に凸},\quad f''(x)<0:\ \text{上に凸}¦$f''(x)$ の符号が変わる点が変曲点。
高公¦3 次関数の極値の条件¦b^2-3ac>0¦$f(x)=ax^3+bx^2+cx+d$ が極値をもつ条件。
高公¦速度と加速度¦v=\frac{dx}{dt},\quad a=\frac{dv}{dt}=\frac{d^2x}{dt^2}¦
高公¦1 次の近似式¦f(a+h)\approx f(a)+f'(a)h¦$h$ が 0 に近いとき。例: $(1+x)^p\approx1+px$。
# 積分
高公¦基本の不定積分¦\int x^n\,dx=\frac{x^{n+1}}{n+1}+C\ (n\neq-1)\\\int\frac1x\,dx=\log|x|+C\\\int e^x\,dx=e^x+C,\quad\int a^x\,dx=\frac{a^x}{\log a}+C¦$C$ は積分定数。
高公¦三角関数の不定積分¦\int\sin x\,dx=-\cos x+C\\\int\cos x\,dx=\sin x+C\\\int\frac{dx}{\cos^2x}=\tan x+C\\\int\tan x\,dx=-\log|\cos x|+C¦
高理¦微分積分学の基本定理¦\int_a^bf(x)\,dx=F(b)-F(a)\\\frac{d}{dx}\int_a^xf(t)\,dt=f(x)¦$F'(x)=f(x)$。¦+14,72 ~24,72,24,40,40,24,58,26,72,40,84,44,84,72#1 ~18,50,24,40,40,24,58,26,72,40,84,44,92,42* |24,40,24,72 |84,44,84,72 t24,80:a t84,80:b
高公¦置換積分法¦\int f(x)\,dx=\int f(g(t))\,g'(t)\,dt¦$x=g(t)$ とおく。
高公¦部分積分法¦\int f(x)g'(x)\,dx=f(x)g(x)-\int f'(x)g(x)\,dx¦
高公¦f'(x)/f(x) の積分¦\int\frac{f'(x)}{f(x)}\,dx=\log|f(x)|+C¦
高公¦log x の積分¦\int\log x\,dx=x\log x-x+C¦
高公¦曲線の間の面積¦S=\int_a^b\{f(x)-g(x)\}\,dx¦$a\leqq x\leqq b$ で $f(x)\geqq g(x)$。
高公¦1/6 公式¦\int_\alpha^\beta a(x-\alpha)(x-\beta)\,dx=-\frac{a}{6}(\beta-\alpha)^3¦放物線と直線で囲まれた面積は $\frac{|a|}{6}(\beta-\alpha)^3$。¦~16,14,28,44,40,62,50,68,60,62,72,44,84,14* .A22,30 .B68,52 ~22,30,34,55,50,68,60,62,68,52#1 .C10,24 .D90,62 CD
高公¦1/12 公式¦\int_\alpha^\beta(x-\alpha)^2(\beta-x)\,dx=\frac{(\beta-\alpha)^4}{12}¦3 次関数のグラフとその接線で囲まれた面積などに使う。
高性¦偶関数・奇関数の定積分¦\int_{-a}^{a}f(x)\,dx=2\int_0^af(x)\,dx\ (\text{偶関数})\\\int_{-a}^{a}f(x)\,dx=0\ (\text{奇関数})¦
高公¦回転体の体積¦V=\pi\int_a^b\{f(x)\}^2\,dx¦$x$ 軸のまわり。$y$ 軸のまわりは $2\pi\int_a^bx|f(x)|\,dx$($0\leqq a<b$)でも求められる。
高公¦曲線の長さ¦L=\int_a^b\sqrt{1+\{f'(x)\}^2}\,dx\\L=\int_\alpha^\beta\sqrt{\left(\frac{dx}{dt}\right)^2+\left(\frac{dy}{dt}\right)^2}\,dt¦
高公¦区分求積法¦\lim_{n\to\infty}\frac1n\sum_{k=1}^{n}f\left(\frac{k}{n}\right)=\int_0^1f(x)\,dx¦
高公¦置き換えの定番¦\sqrt{a^2-x^2}:\ x=a\sin\theta\\\frac{1}{x^2+a^2}:\ x=a\tan\theta¦
高公¦1/3 公式¦\int_\alpha^\beta a(x-\alpha)^2dx=\frac{a}{3}(\beta-\alpha)^3¦放物線と、$x=\alpha$ での接線、直線 $x=\beta$ で囲まれた面積($a>0$)。¦~14,20,24,46,38,62,52,64,66,52,78,30,84,12* |14,75,90,75 |45,75,45,64 t45,82:\alpha |80,75,80,25- t80,82:\beta |20,64,90,64
高公¦媒介変数で表した曲線の面積¦S=\int_\alpha^\beta y\,\frac{dx}{dt}\,dt¦$x=f(t)$, $y=g(t)$ で、$y\geqq0$、$x$ が増え続けるとき、$x$ 軸との間の面積。
高公¦極方程式で表した図形の面積¦S=\frac12\int_\alpha^\beta r^2d\theta¦曲線 $r=f(\theta)$ と 2 本の半直線 $\theta=\alpha$, $\theta=\beta$ で囲まれた部分。
`);
