/* 公式集: 数学(大学) */
Fml.book('数学', String.raw`
# 微分積分学
大定¦数列の収束(ε-N)¦\forall\varepsilon>0,\ \exists N,\ n\ge N\Rightarrow|a_n-\alpha|<\varepsilon¦$\lim_{n\to\infty}a_n=\alpha$ の厳密な定義。
大定¦関数の極限(ε-δ)¦\forall\varepsilon>0,\ \exists\delta>0,\\0<|x-a|<\delta\Rightarrow|f(x)-A|<\varepsilon¦$\lim_{x\to a}f(x)=A$ の厳密な定義。
大性¦実数の連続性¦¦上に有界で空でない実数の集合は上限をもつ。「有界な単調数列は収束する」「コーシー列は収束する」などと同値(アルキメデスの性質を認めた場合)。
大理¦ボルツァーノ・ワイエルシュトラスの定理¦¦有界な数列は、収束する部分列をもつ。
大定¦コーシー列¦\forall\varepsilon>0,\ \exists N,\ m,n\ge N\Rightarrow|a_m-a_n|<\varepsilon¦実数の数列では、収束することと同値。
大理¦最大値・最小値の定理¦¦有界閉区間で連続な関数は、最大値と最小値をもつ。
大理¦ロルの定理¦f(a)=f(b)\ \Rightarrow\ f'(c)=0¦$[a,b]$ で連続、$(a,b)$ で微分可能なら、$a<c<b$ となる $c$ がある。¦|10,76,92,76 ~14,56,30,30,50,18,70,30,86,56* |26,18,76,18 .A14,56 .B86,56 AB- t14,64:a t86,64:b t51,10:c
大理¦コーシーの平均値の定理¦\frac{f(b)-f(a)}{g(b)-g(a)}=\frac{f'(c)}{g'(c)}¦$(a,b)$ で $g'(x)\neq0$。
大理¦ロピタルの定理¦\lim_{x\to a}\frac{f(x)}{g(x)}=\lim_{x\to a}\frac{f'(x)}{g'(x)}¦$\frac00$ または $\frac{\infty}{\infty}$ の形で、右辺の極限があるとき。
大公¦逆三角関数の微分¦(\arcsin x)'=\frac{1}{\sqrt{1-x^2}}\\(\arccos x)'=-\frac{1}{\sqrt{1-x^2}}\\(\arctan x)'=\frac{1}{1+x^2}¦
大定¦双曲線関数¦\sinh x=\frac{e^x-e^{-x}}{2},\ \cosh x=\frac{e^x+e^{-x}}{2}\\\cosh^2x-\sinh^2x=1¦$(\sinh x)'=\cosh x$, $(\cosh x)'=\sinh x$。
大公¦ライプニッツの公式¦(fg)^{(n)}=\sum_{k=0}^{n}\binom{n}{k}f^{(n-k)}g^{(k)}¦
大理¦テイラーの定理¦f(x)=\sum_{k=0}^{n-1}\frac{f^{(k)}(a)}{k!}(x-a)^k+R_n\\R_n=\frac{f^{(n)}(c)}{n!}(x-a)^n¦$c$ は $a$ と $x$ の間の数(ラグランジュの剰余項)。
大公¦マクローリン展開(指数・三角)¦e^x=\sum_{n=0}^{\infty}\frac{x^n}{n!}=1+x+\frac{x^2}{2!}+\cdots\\\sin x=\sum_{n=0}^{\infty}\frac{(-1)^n}{(2n+1)!}x^{2n+1}\\\cos x=\sum_{n=0}^{\infty}\frac{(-1)^n}{(2n)!}x^{2n}¦すべての $x$ で成り立つ。
大公¦マクローリン展開(対数・逆正接・べき)¦\log(1+x)=\sum_{n=1}^{\infty}\frac{(-1)^{n-1}}{n}x^n\quad(-1<x\le1)\\\arctan x=\sum_{n=0}^{\infty}\frac{(-1)^n}{2n+1}x^{2n+1}\quad(|x|\le1)\\(1+x)^\alpha=\sum_{n=0}^{\infty}\binom{\alpha}{n}x^n\quad(|x|<1)¦
大公¦オイラーの公式¦e^{i\theta}=\cos\theta+i\sin\theta\\e^{i\pi}+1=0¦
大公¦収束半径¦\frac1R=\lim_{n\to\infty}\left|\frac{a_{n+1}}{a_n}\right|,\quad\frac1R=\limsup_{n\to\infty}\sqrt[n]{|a_n|}¦べき級数 $\sum a_nx^n$ は $|x|<R$ で絶対収束する。右はコーシー・アダマールの公式。
大法¦級数の収束判定法¦\lim_{n\to\infty}\left|\frac{a_{n+1}}{a_n}\right|=r¦$r<1$ で絶対収束、$r>1$ で発散、$r=1$ は判定できない(ダランベールの判定法)。
大例¦ゼータ関数と有名な級数¦\sum_{n=1}^{\infty}\frac{1}{n^2}=\frac{\pi^2}{6}\\\sum_{n=0}^{\infty}\frac{(-1)^n}{2n+1}=\frac{\pi}{4}¦$\sum\frac{1}{n^s}$ は $s>1$ のとき収束する。$s=1$(調和級数)は発散。
大定¦広義積分¦\int_a^\infty f(x)\,dx=\lim_{R\to\infty}\int_a^Rf(x)\,dx¦$\int_1^\infty\frac{dx}{x^p}$ は $p>1$ のとき収束する。
大公¦ガウス積分¦\int_{-\infty}^{\infty}e^{-ax^2}dx=\sqrt{\frac{\pi}{a}}\quad(a>0)¦
大定¦ガンマ関数¦\Gamma(s)=\int_0^\infty x^{s-1}e^{-x}dx\quad(s>0)¦$\Gamma(s+1)=s\Gamma(s)$, $\Gamma(n+1)=n!$, $\Gamma\left(\frac12\right)=\sqrt{\pi}$。
大定¦ベータ関数¦B(p,q)=\int_0^1x^{p-1}(1-x)^{q-1}dx=\frac{\Gamma(p)\Gamma(q)}{\Gamma(p+q)}¦
大公¦ウォリスの積分¦\int_0^{\frac{\pi}{2}}\sin^nx\,dx=\frac{n-1}{n}\cdot\frac{n-3}{n-2}\cdots\\\text{最後は }n\text{ が偶数なら }\frac12\cdot\frac{\pi}{2},\ \text{奇数なら }\frac23¦$\cos^nx$ でも同じ値。$n\geqq2$。
大公¦スターリングの公式¦n!\approx\sqrt{2\pi n}\left(\frac{n}{e}\right)^n¦$n$ が大きいとき。
大公¦おもな不定積分¦\int\frac{dx}{x^2+a^2}=\frac1a\arctan\frac{x}{a}+C\\\int\frac{dx}{\sqrt{a^2-x^2}}=\arcsin\frac{x}{a}+C\\\int\frac{dx}{\sqrt{x^2+A}}=\log\left|x+\sqrt{x^2+A}\right|+C¦$a>0$, $A\neq0$。
大理¦ワイエルシュトラスの M 判定法¦|f_n(x)|\le M_n,\quad\sum_{n=1}^{\infty}M_n<\infty¦このとき $\sum f_n(x)$ は一様収束する。各 $f_n$ が連続なら和も連続で、項別積分ができる。
大理¦ルベーグの優収束定理¦\lim_{n\to\infty}\int f_n\,d\mu=\int f\,d\mu¦可測関数 $f_n$ がほとんどいたるところ $f$ に収束し、$n$ によらない可積分な $g$ で $|f_n|\le g$ と押さえられるとき。極限と積分の順序を入れかえられる。
# 多変数の微積分
大定¦偏微分¦\frac{\partial f}{\partial x}=\lim_{h\to0}\frac{f(x+h,y)-f(x,y)}{h}¦
大理¦シュワルツの定理¦\frac{\partial^2f}{\partial x\partial y}=\frac{\partial^2f}{\partial y\partial x}¦2 階の偏導関数が連続のとき、微分の順番を入れかえられる。
大公¦全微分¦df=\frac{\partial f}{\partial x}dx+\frac{\partial f}{\partial y}dy¦
大公¦連鎖律¦\frac{dz}{dt}=\frac{\partial z}{\partial x}\frac{dx}{dt}+\frac{\partial z}{\partial y}\frac{dy}{dt}¦$z=f(x(t),y(t))$ のとき。
大公¦接平面の方程式¦z-f(a,b)=f_x(a,b)(x-a)+f_y(a,b)(y-b)¦
大公¦2 変数の極値の判定¦H=f_{xx}f_{yy}-(f_{xy})^2¦$f_x=f_y=0$ の点で、$H>0,\ f_{xx}>0$: 極小。$H>0,\ f_{xx}<0$: 極大。$H<0$: 鞍点。$H=0$: 判定できない。
大法¦ラグランジュの未定乗数法¦\nabla f=\lambda\nabla g,\quad g(x,y)=0¦条件 $g=0$ のもとでの $f$ の極値の候補($\nabla g\neq0$)。
大理¦陰関数定理¦\frac{dy}{dx}=-\frac{F_x}{F_y}¦$F(x,y)=0$, $F_y\neq0$ の点の近くで $y$ は $x$ の関数になる。
大公¦重積分の変数変換¦\iint_Df(x,y)\,dx\,dy=\iint_Ef\,|J|\,du\,dv\\J=\begin{vmatrix}x_u&x_v\\y_u&y_v\end{vmatrix}¦$J$ はヤコビアン。
大公¦極座標と球座標のヤコビアン¦dx\,dy=r\,dr\,d\theta\\dx\,dy\,dz=r^2\sin\theta\,dr\,d\theta\,d\varphi¦
大理¦フビニの定理¦\iint_Df\,dx\,dy=\int_a^b\left(\int_{c}^{d}f(x,y)\,dy\right)dx¦長方形 $[a,b]\times[c,d]$ の上で連続な関数は、くり返しの積分で計算できる。
大公¦曲面積¦S=\iint_D\sqrt{1+f_x^2+f_y^2}\,dx\,dy¦曲面 $z=f(x,y)$ の面積。
大理¦逆関数定理¦\det J_f(\boldsymbol{a})\neq0¦$C^1$ 級の写像 $f:\mathbb{R}^n\to\mathbb{R}^n$ は、ヤコビ行列式が 0 でない点 $\boldsymbol{a}$ の近くで、$C^1$ 級の逆写像をもつ。
# ベクトル解析
大定¦勾配・発散・回転¦\nabla f=\left(\frac{\partial f}{\partial x},\frac{\partial f}{\partial y},\frac{\partial f}{\partial z}\right)\\\nabla\cdot\boldsymbol{A}=\frac{\partial A_x}{\partial x}+\frac{\partial A_y}{\partial y}+\frac{\partial A_z}{\partial z}\\\nabla\times\boldsymbol{A}=\begin{vmatrix}\boldsymbol{i}&\boldsymbol{j}&\boldsymbol{k}\\\partial_x&\partial_y&\partial_z\\A_x&A_y&A_z\end{vmatrix}¦
大定¦外積¦\boldsymbol{a}\times\boldsymbol{b}=(a_2b_3-a_3b_2,\ a_3b_1-a_1b_3,\ a_1b_2-a_2b_1)\\|\boldsymbol{a}\times\boldsymbol{b}|=|\boldsymbol{a}||\boldsymbol{b}|\sin\theta¦大きさは 2 つのベクトルがつくる平行四辺形の面積。向きは両方に垂直(右ねじ)。¦.O20,64 .A84,72 .B66,38 .C20,8 .D130,46 OA> OB> OC>* t66,78:\boldsymbol{a} t50,42:\boldsymbol{b} t44,12:\boldsymbol{a}\times\boldsymbol{b}
大公¦スカラー三重積¦\boldsymbol{a}\cdot(\boldsymbol{b}\times\boldsymbol{c})=\det(\boldsymbol{a},\boldsymbol{b},\boldsymbol{c})¦絶対値は平行六面体の体積。
大公¦ベクトル解析の恒等式¦\nabla\times(\nabla f)=\boldsymbol{0}\\\nabla\cdot(\nabla\times\boldsymbol{A})=0\\\nabla\times(\nabla\times\boldsymbol{A})=\nabla(\nabla\cdot\boldsymbol{A})-\nabla^2\boldsymbol{A}¦
大定¦ラプラシアン¦\nabla^2f=\frac{\partial^2f}{\partial x^2}+\frac{\partial^2f}{\partial y^2}+\frac{\partial^2f}{\partial z^2}¦$\nabla^2f=0$ をラプラス方程式という。
大理¦グリーンの定理¦\oint_CP\,dx+Q\,dy=\iint_D\left(\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}\right)dx\,dy¦$C$ は領域 $D$ の境界(反時計回り)。
大理¦ガウスの発散定理¦\iiint_V\nabla\cdot\boldsymbol{A}\,dV=\iint_S\boldsymbol{A}\cdot\boldsymbol{n}\,dS¦$S$ は立体 $V$ の表面、$\boldsymbol{n}$ は外向きの単位法線ベクトル。
大理¦ストークスの定理¦\iint_S(\nabla\times\boldsymbol{A})\cdot\boldsymbol{n}\,dS=\oint_C\boldsymbol{A}\cdot d\boldsymbol{r}¦$C$ は曲面 $S$ の境界。
大公¦曲率¦\kappa=\frac{|y''|}{(1+y'^2)^{\frac32}}¦曲線 $y=f(x)$ の曲がりぐあい。曲率半径は $\frac{1}{\kappa}$。
大公¦フレネ・セレの公式¦\frac{d\boldsymbol{T}}{ds}=\kappa\boldsymbol{N}\\\frac{d\boldsymbol{N}}{ds}=-\kappa\boldsymbol{T}+\tau\boldsymbol{B}\\\frac{d\boldsymbol{B}}{ds}=-\tau\boldsymbol{N}¦$\kappa$ は曲率、$\tau$ は捩率。
大理¦ガウス・ボンネの定理¦\iint_MK\,dA=2\pi\chi(M)¦境界のないコンパクトな曲面 $M$。$K$ はガウス曲率、$\chi$ はオイラー数。
# 線形代数
大定¦行列の積¦(AB)_{ij}=\sum_{k}a_{ik}b_{kj}¦一般に $AB\neq BA$。
大公¦2 次の逆行列¦A^{-1}=\frac{1}{ad-bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}¦$A=\begin{pmatrix}a&b\\c&d\end{pmatrix}$, $ad-bc\neq0$。
大性¦転置と逆行列の性質¦(AB)^T=B^TA^T\\(AB)^{-1}=B^{-1}A^{-1}¦
大公¦2 次・3 次の行列式¦\begin{vmatrix}a&b\\c&d\end{vmatrix}=ad-bc\\\begin{vmatrix}a&b&c\\d&e&f\\g&h&i\end{vmatrix}=aei+bfg+cdh-ceg-bdi-afh¦サラスの方法。
大定¦行列式¦\det A=\sum_{\sigma}\operatorname{sgn}(\sigma)\,a_{1\sigma(1)}a_{2\sigma(2)}\cdots a_{n\sigma(n)}¦$\sigma$ は $n$ 個の数の置換すべてを動く。
大性¦行列式の性質¦\det(AB)=\det A\det B\\\det A^T=\det A,\quad\det A^{-1}=\frac{1}{\det A}¦2 つの行を入れかえると符号が変わる。ある行の定数倍を別の行にたしても変わらない。
大公¦余因子展開¦\det A=\sum_{j=1}^{n}(-1)^{i+j}a_{ij}\det A_{ij}¦$A_{ij}$ は $i$ 行と $j$ 列を除いた小行列。
大公¦逆行列(余因子行列)¦A^{-1}=\frac{1}{\det A}\tilde{A}¦$\tilde{A}$ は $(i,j)$ 成分が $(-1)^{i+j}\det A_{ji}$ の行列。
大公¦クラメルの公式¦x_i=\frac{\det A_i}{\det A}¦$A\boldsymbol{x}=\boldsymbol{b}$ の解。$A_i$ は $A$ の第 $i$ 列を $\boldsymbol{b}$ で置きかえた行列。
大公¦ヴァンデルモンドの行列式¦\begin{vmatrix}1&x_1&x_1^2\\1&x_2&x_2^2\\1&x_3&x_3^2\end{vmatrix}\\=(x_2-x_1)(x_3-x_1)(x_3-x_2)¦
大定¦1 次独立¦c_1\boldsymbol{v}_1+\cdots+c_n\boldsymbol{v}_n=\boldsymbol{0}\ \Rightarrow\ c_1=\cdots=c_n=0¦
大定¦ベクトル空間の基底と次元¦\dim V¦1 次独立で、$V$ 全体を張るベクトルの組が基底。基底の個数が次元。
大理¦連立 1 次方程式の解の存在¦\operatorname{rank}A=\operatorname{rank}(A\,|\,\boldsymbol{b})¦このとき解がある。さらに $\operatorname{rank}A=n$(未知数の数)なら解はただ 1 つ。
大理¦次元定理¦\dim V=\dim\operatorname{Ker}f+\dim\operatorname{Im}f¦線形写像 $f:V\to W$。行列では $n=\operatorname{rank}A+\dim\operatorname{Ker}A$。
大公¦部分空間の和の次元¦\dim(U+W)=\dim U+\dim W-\dim(U\cap W)¦
大定¦固有値と固有ベクトル¦A\boldsymbol{x}=\lambda\boldsymbol{x}\ (\boldsymbol{x}\neq\boldsymbol{0})\\\det(A-\lambda E)=0¦下の式が固有方程式。
大性¦固有値とトレース・行列式¦\operatorname{tr}A=\sum\lambda_i,\quad\det A=\prod\lambda_i¦
大公¦行列の対角化¦P^{-1}AP=\begin{pmatrix}\lambda_1&&0\\&\ddots&\\0&&\lambda_n\end{pmatrix}¦$n$ 個の 1 次独立な固有ベクトルを並べた行列が $P$。$A^n=PD^nP^{-1}$。
大理¦ケイリー・ハミルトンの定理¦A^2-(a+d)A+(ad-bc)E=O¦2 次の場合。一般には、固有多項式 $f$ について $f(A)=O$。
大理¦スペクトル定理(実対称行列)¦P^TAP=D¦実対称行列の固有値はすべて実数で、直交行列 $P$ で対角化できる。
大定¦直交行列とユニタリ行列¦P^TP=E,\quad U^*U=E¦長さと角度を変えない変換を表す。
大公¦グラム・シュミットの直交化法¦\boldsymbol{u}_k=\boldsymbol{v}_k-\sum_{j=1}^{k-1}\frac{\boldsymbol{v}_k\cdot\boldsymbol{u}_j}{\boldsymbol{u}_j\cdot\boldsymbol{u}_j}\boldsymbol{u}_j¦
大公¦回転行列¦\begin{pmatrix}\cos\theta&-\sin\theta\\\sin\theta&\cos\theta\end{pmatrix}¦原点のまわりに $\theta$ 回転する。
大理¦ジョルダン標準形¦P^{-1}AP=J¦複素数の範囲では、どんな正方行列もジョルダン細胞を並べた形に直せる。
大理¦特異値分解¦A=U\Sigma V^*¦$U$, $V$ はユニタリ行列、$\Sigma$ は特異値を対角に並べた行列。どんな行列でもできる。
大定¦2 次形式の正定値¦\boldsymbol{x}^TA\boldsymbol{x}>0\ (\boldsymbol{x}\neq\boldsymbol{0})¦実対称行列 $A$ の固有値がすべて正であることと同値。
大定¦行列の指数関数¦e^{A}=\sum_{n=0}^{\infty}\frac{A^n}{n!}¦$\boldsymbol{x}'=A\boldsymbol{x}$ の解は $\boldsymbol{x}=e^{tA}\boldsymbol{x}_0$。
大理¦コーシー・シュワルツの不等式(内積空間)¦|\langle\boldsymbol{x},\boldsymbol{y}\rangle|\le\|\boldsymbol{x}\|\,\|\boldsymbol{y}\|¦
大公¦正規方程式(最小二乗法)¦A^{\mathrm{T}}A\boldsymbol{x}=A^{\mathrm{T}}\boldsymbol{b}¦$A\boldsymbol{x}=\boldsymbol{b}$ に解がないとき、ずれ $\|A\boldsymbol{x}-\boldsymbol{b}\|$ をいちばん小さくする $\boldsymbol{x}$ が満たす式。
大定¦LU 分解と QR 分解¦A=LU,\quad A=QR¦$L$ は下三角行列、$U$ と $R$ は上三角行列、$Q$ は直交行列(ユニタリ行列)。LU 分解は、行の入れかえ $PA=LU$ が必要なことがある。
大理¦シルベスターの慣性法則¦¦実 2 次形式を正則な変数変換で平方の和と差に直すとき、プラスの項の数とマイナスの項の数は、変換の選び方によらず決まる。
# 微分方程式
大公¦変数分離形¦\frac{dy}{dx}=f(x)g(y)\ \Rightarrow\ \int\frac{dy}{g(y)}=\int f(x)\,dx+C¦
大公¦1 階線形微分方程式¦y'+P(x)y=Q(x)\\y=e^{-\int P\,dx}\left(\int Qe^{\int P\,dx}dx+C\right)¦
大公¦同次形¦\frac{dy}{dx}=f\left(\frac{y}{x}\right)¦$u=\frac{y}{x}$ とおくと変数分離形になる。
大公¦ベルヌーイの微分方程式¦y'+P(x)y=Q(x)y^n¦$u=y^{1-n}$ とおくと 1 階線形になる($n\neq0,1$)。
大公¦完全微分形¦P\,dx+Q\,dy=0,\quad\frac{\partial P}{\partial y}=\frac{\partial Q}{\partial x}¦このとき $F_x=P$, $F_y=Q$ となる $F$ があり、解は $F(x,y)=C$。
大公¦2 階定数係数(同次)¦y''+ay'+by=0,\quad\lambda^2+a\lambda+b=0¦異なる実数解: $y=C_1e^{\lambda_1x}+C_2e^{\lambda_2x}$。重解: $y=(C_1+C_2x)e^{\lambda x}$。虚数解 $p\pm qi$: $y=e^{px}(C_1\cos qx+C_2\sin qx)$。
大性¦非同次の一般解¦y=y_h+y_p¦同次方程式の一般解 $y_h$ と、もとの方程式の特殊解 $y_p$ の和。
大定¦ロンスキアン¦W=\begin{vmatrix}y_1&y_2\\y_1'&y_2'\end{vmatrix}¦$W\neq0$ なら $y_1$, $y_2$ は 1 次独立な解。
大理¦解の存在と一意性¦|f(x,y_1)-f(x,y_2)|\le L|y_1-y_2|¦$f$ が連続でこのリプシッツ条件を満たせば、初期値問題 $y'=f(x,y)$, $y(x_0)=y_0$ の解はただ 1 つ。
大公¦オイラー法とルンゲ・クッタ法¦y_{n+1}=y_n+hf(x_n,y_n)\\y_{n+1}=y_n+\frac{h}{6}(k_1+2k_2+2k_3+k_4)¦数値解法。$k_1=f(x_n,y_n)$, $k_2=f(x_n+\frac{h}{2},y_n+\frac{h}{2}k_1)$, $k_3=f(x_n+\frac{h}{2},y_n+\frac{h}{2}k_2)$, $k_4=f(x_n+h,y_n+hk_3)$。
大公¦熱伝導方程式¦\frac{\partial u}{\partial t}=k\frac{\partial^2u}{\partial x^2}¦
大公¦波動方程式¦\frac{\partial^2u}{\partial t^2}=c^2\frac{\partial^2u}{\partial x^2}\\u=f(x-ct)+g(x+ct)¦下の式はダランベールの解。
大公¦ロジスティック方程式¦\frac{dN}{dt}=rN\left(1-\frac{N}{K}\right)\\N=\frac{K}{1+Ce^{-rt}}¦人口や生物の数の増え方のモデル。$K$ は環境収容力。
大公¦定数変化法(2 階)¦y_p=u_1y_1+u_2y_2\\u_1'y_1+u_2'y_2=0,\quad u_1'y_1'+u_2'y_2'=r(x)¦$y''+p(x)y'+q(x)y=r(x)$ の特殊解。$y_1$, $y_2$ は右辺を 0 とした方程式の基本解。
大定¦方向場と解曲線¦y'=f(x,y)¦平面の各点に傾き $f(x,y)$ の短い線を引いた図。初めの点を決めて線に沿ってたどると、解のグラフのおよその形がわかる。
# フーリエ解析とラプラス変換
大公¦フーリエ級数¦f(x)=\frac{a_0}{2}+\sum_{n=1}^{\infty}(a_n\cos nx+b_n\sin nx)\\a_n=\frac1\pi\int_{-\pi}^{\pi}f(x)\cos nx\,dx\\b_n=\frac1\pi\int_{-\pi}^{\pi}f(x)\sin nx\,dx¦周期 $2\pi$ の関数。
大公¦複素フーリエ級数¦f(x)=\sum_{n=-\infty}^{\infty}c_ne^{inx}\\c_n=\frac{1}{2\pi}\int_{-\pi}^{\pi}f(x)e^{-inx}dx¦
大公¦パーセバルの等式¦\frac1\pi\int_{-\pi}^{\pi}|f(x)|^2dx=\frac{a_0^2}{2}+\sum_{n=1}^{\infty}(a_n^2+b_n^2)¦
大定¦フーリエ変換¦\hat{f}(\omega)=\int_{-\infty}^{\infty}f(t)e^{-i\omega t}dt\\f(t)=\frac{1}{2\pi}\int_{-\infty}^{\infty}\hat{f}(\omega)e^{i\omega t}d\omega¦係数の置き方は本によって違う。
大理¦たたみこみの定理¦(f*g)(t)=\int_{-\infty}^{\infty}f(\tau)g(t-\tau)\,d\tau\\\widehat{f*g}=\hat{f}\,\hat{g}¦
大定¦ラプラス変換¦F(s)=\int_0^\infty f(t)e^{-st}dt¦
大公¦おもなラプラス変換¦1\to\frac1s,\quad t^n\to\frac{n!}{s^{n+1}},\quad e^{at}\to\frac{1}{s-a}\\\sin\omega t\to\frac{\omega}{s^2+\omega^2},\quad\cos\omega t\to\frac{s}{s^2+\omega^2}¦
大公¦微分のラプラス変換¦f'(t)\to sF(s)-f(0)\\f''(t)\to s^2F(s)-sf(0)-f'(0)¦微分方程式を代数の式に変えて解ける。
大定¦ディラックのデルタ関数¦\int_{-\infty}^{\infty}f(x)\delta(x-a)\,dx=f(a)¦
# 複素関数論
大公¦コーシー・リーマンの方程式¦\frac{\partial u}{\partial x}=\frac{\partial v}{\partial y},\quad\frac{\partial u}{\partial y}=-\frac{\partial v}{\partial x}¦$f=u+iv$ が正則であるための条件($u$, $v$ は全微分可能)。
大理¦コーシーの積分定理¦\oint_Cf(z)\,dz=0¦$f$ が閉曲線 $C$ とその内部で正則のとき。
大公¦コーシーの積分公式¦f(a)=\frac{1}{2\pi i}\oint_C\frac{f(z)}{z-a}\,dz\\f^{(n)}(a)=\frac{n!}{2\pi i}\oint_C\frac{f(z)}{(z-a)^{n+1}}\,dz¦
大公¦ローラン展開¦f(z)=\sum_{n=-\infty}^{\infty}c_n(z-a)^n¦$c_{-1}$ を $a$ における留数という。
大理¦留数定理¦\oint_Cf(z)\,dz=2\pi i\sum_k\operatorname{Res}(f,a_k)¦$a_k$ は $C$ の内部にある孤立特異点。
大公¦留数の求め方¦\operatorname{Res}(f,a)=\frac{1}{(m-1)!}\lim_{z\to a}\frac{d^{m-1}}{dz^{m-1}}\{(z-a)^mf(z)\}¦$a$ が $m$ 位の極のとき。
大理¦リウヴィルの定理¦¦複素平面全体で正則かつ有界な関数は定数だけ。
大理¦代数学の基本定理¦¦複素数を係数とする 1 次以上の多項式は、複素数の範囲に少なくとも 1 つの根をもつ。$n$ 次方程式は重なりを含めて $n$ 個の解をもつ。
大理¦最大値の原理¦¦定数でない正則関数の絶対値は、領域の内部で最大値をとらない。
大理¦ルーシェの定理¦|f(z)|>|g(z)|\ (z\in C)¦このとき $f$ と $f+g$ は、$C$ の内部に同じ個数の零点をもつ。
# 集合・位相
大定¦写像の単射・全射・全単射¦f(x)=f(y)\Rightarrow x=y\\\forall y,\ \exists x,\ f(x)=y¦上が単射、下が全射。両方を満たすのが全単射。
大定¦同値関係¦¦反射律 $a\sim a$、対称律 $a\sim b\Rightarrow b\sim a$、推移律 $a\sim b,\ b\sim c\Rightarrow a\sim c$ を満たす関係。
大理¦ベルンシュタインの定理¦|A|\le|B|,\ |B|\le|A|\ \Rightarrow\ |A|=|B|¦
大理¦カントールの定理¦|A|<|2^A|¦実数の集合は可算ではない(対角線論法)。
大定¦距離の公理¦d(x,y)\ge0,\quad d(x,y)=0\iff x=y\\d(x,y)=d(y,x)\\d(x,z)\le d(x,y)+d(y,z)¦
大定¦位相空間¦¦集合 $X$ の部分集合の族 $\mathcal{O}$ で、1. $\emptyset$, $X$ を含む。2. 有限個の共通部分で閉じる。3. 任意個の和集合で閉じる。$\mathcal{O}$ の元を開集合という。
大定¦連続写像(位相)¦O\text{ が開集合}\Rightarrow f^{-1}(O)\text{ も開集合}¦
大定¦コンパクト¦¦どんな開被覆からも、有限個で全体をおおうものを選べること。
大理¦ハイネ・ボレルの定理¦¦$\mathbb{R}^n$ の部分集合がコンパクトであることは、有界閉集合であることと同値。
大理¦縮小写像の原理(バナッハの不動点定理)¦d(f(x),f(y))\le k\,d(x,y),\ 0\le k<1¦完備距離空間の縮小写像は、不動点 $f(x)=x$ をただ 1 つもつ。
大理¦ブラウワーの不動点定理¦¦閉球からそれ自身への連続写像には、必ず不動点がある。
# 代数学と整数論
大定¦群¦¦演算をもつ集合で、1. 結合法則が成り立つ。2. 単位元がある。3. すべての元に逆元がある。交換法則も成り立てばアーベル群。
大定¦環と体¦¦環: 加法についてアーベル群で、乗法が結合法則と分配法則を満たす。体: 可換環で、0 以外の元に乗法の逆元がある($0\neq1$)。
大理¦ラグランジュの定理(群論)¦|G|=[G:H]\,|H|¦有限群 $G$ の部分群 $H$ の位数は、$G$ の位数の約数。
大理¦準同型定理¦G/\operatorname{Ker}f\cong\operatorname{Im}f¦
大定¦正規部分群¦gNg^{-1}=N\quad(\forall g\in G)¦このとき剰余群 $G/N$ がつくれる。
大理¦シローの定理¦|G|=p^am\ (p\nmid m)¦位数 $p^a$ の部分群(シロー $p$ 部分群)があり、その個数は $p$ を法として 1 に合同で、$m$ の約数。
大理¦フェルマーの小定理¦a^{p-1}\equiv1\pmod{p}¦$p$ は素数、$a$ は $p$ の倍数でない整数。
大理¦オイラーの定理¦a^{\varphi(n)}\equiv1\pmod{n}¦$a$ と $n$ は互いに素。$\varphi(n)=n\prod_{p|n}\left(1-\frac1p\right)$。
大理¦ウィルソンの定理¦(p-1)!\equiv-1\pmod{p}¦$p$ が素数であることと同値($p\geqq2$)。
大理¦中国の剰余定理¦x\equiv a\pmod{m},\ x\equiv b\pmod{n}¦$m$, $n$ が互いに素なら、$mn$ を法としてただ 1 つの解がある。
大理¦平方剰余の相互法則¦\left(\frac{p}{q}\right)\left(\frac{q}{p}\right)=(-1)^{\frac{p-1}{2}\cdot\frac{q-1}{2}}¦$p$, $q$ は異なる奇素数。
大理¦素数定理¦\pi(x)\sim\frac{x}{\log x}¦$\pi(x)$ は $x$ 以下の素数の個数。
大理¦素数は無限にある(ユークリッド)¦¦有限個しかないと仮定し、すべての素数の積に 1 をたした数を考えると矛盾する。
大理¦フェルマーの最終定理¦x^n+y^n=z^n¦$n\geqq3$ のとき、これを満たす正の整数の組はない(1995 年にワイルズが証明を発表)。
大理¦ガロアの理論(5 次方程式)¦¦5 次以上の一般の方程式には、四則と累乗根だけで表す解の公式はない(アーベル・ルフィニの定理)。
# 確率論と統計学
大定¦確率の公理¦P(A)\ge0,\quad P(\Omega)=1\\P\left(\bigcup_iA_i\right)=\sum_iP(A_i)¦$A_i$ は互いに排反(コルモゴロフの公理)。
大理¦ベイズの定理¦P(A_i|B)=\frac{P(B|A_i)P(A_i)}{\sum_jP(B|A_j)P(A_j)}¦結果 $B$ から原因 $A_i$ の確率を求める。
大定¦確率密度関数¦P(a\le X\le b)=\int_a^bf(x)\,dx\\E[X]=\int_{-\infty}^{\infty}xf(x)\,dx¦
大公¦ポアソン分布¦P(X=k)=\frac{\lambda^ke^{-\lambda}}{k!}¦平均と分散はどちらも $\lambda$。めったに起こらない出来事の回数。
大公¦幾何分布¦P(X=k)=(1-p)^{k-1}p¦初めて成功するまでの回数。平均 $\frac1p$、分散 $\frac{1-p}{p^2}$。
大公¦一様分布¦f(x)=\frac{1}{b-a}\ (a\le x\le b)¦平均 $\frac{a+b}{2}$、分散 $\frac{(b-a)^2}{12}$。
大公¦指数分布¦f(x)=\lambda e^{-\lambda x}\ (x\ge0)¦平均 $\frac1\lambda$、分散 $\frac{1}{\lambda^2}$。
大公¦正規分布の密度関数¦f(x)=\frac{1}{\sqrt{2\pi}\sigma}e^{-\frac{(x-\mu)^2}{2\sigma^2}}¦
大定¦積率母関数¦M(t)=E[e^{tX}],\quad E[X^n]=M^{(n)}(0)¦
大理¦チェビシェフの不等式¦P(|X-\mu|\ge k\sigma)\le\frac{1}{k^2}¦
大理¦大数の法則¦\overline{X}_n\to\mu\quad(n\to\infty)¦標本を大きくすると、標本平均は母平均に近づく。
大理¦中心極限定理¦\frac{\overline{X}-\mu}{\frac{\sigma}{\sqrt{n}}}\to N(0,1)¦もとの分布が正規分布でなくても、$n$ が大きければ標本平均はほぼ正規分布に従う(分散が有限のとき)。
大公¦不偏分散¦u^2=\frac{1}{n-1}\sum_{i=1}^{n}(X_i-\overline{X})^2¦$E[u^2]=\sigma^2$。
大公¦t 検定(1 標本)¦t=\frac{\overline{X}-\mu_0}{\frac{u}{\sqrt{n}}}¦自由度 $n-1$ の $t$ 分布に従う(母集団は正規分布)。
大公¦χ²検定(適合度・独立性)¦\chi^2=\sum\frac{(O-E)^2}{E}¦$O$ は観測度数、$E$ は期待度数。$r\times c$ の表の独立性では自由度 $(r-1)(c-1)$。
大公¦F 検定(等分散)¦F=\frac{u_1^2}{u_2^2}¦自由度 $(n_1-1,n_2-1)$ の $F$ 分布に従う。
大公¦最小二乗法(回帰直線)¦y=ax+b\\a=\frac{s_{xy}}{s_x^2},\quad b=\bar{y}-a\bar{x}¦
大公¦決定係数¦R^2=1-\frac{\sum(y_i-\hat{y}_i)^2}{\sum(y_i-\bar{y})^2}¦
大法¦最尤推定¦L(\theta)=\prod_{i=1}^{n}f(x_i;\theta)¦尤度 $L$ を最大にする $\theta$ を推定値とする。
大定¦第 1 種・第 2 種の誤り¦\alpha=P(H_0\text{を棄却}\mid H_0\text{が正しい})\\\beta=P(H_0\text{を棄却しない}\mid H_0\text{が誤り})¦検出力は $1-\beta$。
大公¦マルコフ連鎖の定常分布¦\boldsymbol{\pi}P=\boldsymbol{\pi},\quad\sum_i\pi_i=1¦$P$ は推移確率行列。
大理¦マルコフの不等式¦P(X\ge a)\le\frac{E[X]}{a}¦$X\ge0$, $a>0$ のとき。チェビシェフの不等式はここから導ける。
大理¦イェンセンの不等式¦f(E[X])\le E[f(X)]¦$f$ が下に凸の関数のとき。上に凸なら不等号の向きが逆になる。
大公¦分散の加法と共分散¦V(X+Y)=V(X)+V(Y)+2\,\text{Cov}(X,Y)¦$X$, $Y$ が無相関(独立ならば必ず無相関)なら、共分散の項は 0 になる。
大公¦一元配置分散分析¦S_T=S_A+S_E\\F=\frac{\frac{S_A}{k-1}}{\frac{S_E}{N-k}}¦$S_A$ は群の間の平方和、$S_E$ は群の中の平方和、$k$ は群の数、$N$ は全体の数。$k$ 個の平均が等しいかどうかを $F$ 分布で調べる。
大公¦相関係数の検定¦t=r\sqrt{\frac{n-2}{1-r^2}}¦母相関が 0 かどうかを、自由度 $n-2$ の $t$ 分布で調べる。2 変量正規分布からの標本とみなせるとき。
大理¦クラメール・ラオの下限¦V(\hat{\theta})\ge\frac{1}{nI(\theta)}\\I(\theta)=E\left[\left(\frac{\partial}{\partial\theta}\log f(X;\theta)\right)^2\right]¦独立な $n$ 個の標本から作る不偏推定量の分散の下限。$I(\theta)$ は 1 個あたりのフィッシャー情報量。
# 数値計算
大公¦ニュートン法¦x_{n+1}=x_n-\frac{f(x_n)}{f'(x_n)}¦$f(x)=0$ の解を求める。¦+10,68 ~22,82,26.8,81.5,31.7,79.9,36.5,77.2,41.3,73.6,46.2,68.8,51,63,55.8,56.1,60.7,48.2,65.5,39.2,70.3,29.2,75.2,18.1,80,6* .A70,29.9 .B52.5,68 .D70,68 AB AD- t74,76:x_n t51.5,76:x_{n+1}
大公¦台形公式¦\int_a^bf(x)\,dx\approx\frac{h}{2}\left\{f(x_0)+2\sum_{i=1}^{n-1}f(x_i)+f(x_n)\right\}¦$h=\frac{b-a}{n}$。
大公¦シンプソンの公式¦\int_a^bf(x)\,dx\approx\frac{b-a}{6}\left\{f(a)+4f\left(\frac{a+b}{2}\right)+f(b)\right\}¦3 次以下の多項式では正確な値になる。
大公¦ラグランジュ補間¦P(x)=\sum_{i=0}^{n}y_i\prod_{j\neq i}\frac{x-x_j}{x_i-x_j}¦$n+1$ 個の点を通る $n$ 次以下の多項式。
# 論理と離散数学
大法¦命題論理の基本法則¦\neg(P\wedge Q)\Leftrightarrow\neg P\vee\neg Q\\P\to Q\Leftrightarrow\neg P\vee Q\\P\wedge(P\to Q)\Rightarrow Q¦3 行目はモーダスポネンス(前件肯定)。
大理¦包除原理¦\left|\bigcup_{i=1}^{n}A_i\right|=\sum|A_i|-\sum|A_i\cap A_j|+\cdots¦
大理¦鳩の巣原理¦¦$n$ 個の箱に $n+1$ 個以上のものを入れると、2 個以上入る箱が必ずある。
大理¦握手の補題¦\sum_{v}\deg(v)=2|E|¦グラフの頂点の次数の合計は、辺の数の 2 倍。
大理¦一筆書きの条件(オイラー路)¦¦連結なグラフで、次数が奇数の頂点が 0 個か 2 個のとき一筆書きができる。
大公¦平面グラフのオイラーの公式¦V-E+F=2¦連結な平面グラフ。$F$ は外側の面も数える。
大理¦四色定理¦¦平面上の地図は、4 色あれば、となり合う国が違う色になるように塗り分けられる。
大公¦カタラン数¦C_n=\frac{1}{n+1}\binom{2n}{n}¦1, 1, 2, 5, 14, 42, …。かっこの正しい並べ方の数など。
大理¦ゲーデルの不完全性定理¦¦自然数論を含む、無矛盾で公理が機械的に数え上げられる体系には、証明も反証もできない命題がある。また、その体系の無矛盾性をその体系の中では証明できない。
大理¦最大フロー最小カット定理¦\text{最大流量}=\text{最小カットの容量}¦ネットワークで始点から終点へ流せる量の最大は、始点と終点を切りはなす辺の集まりの容量の最小に等しい。
`, 1);
