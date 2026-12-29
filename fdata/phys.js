/* 公式集: 物理 */
Fml.book('物理', String.raw`
# 力と運動
中公¦速さ¦v=\frac{x}{t}¦$x$[m]、$t$[s]、$v$[m/s]。1 m/s = 3.6 km/h。
中公¦圧力¦p=\frac{F}{S}¦$p$[Pa]、$F$[N]、$S$[m²]。1 Pa = 1 N/m²。
中公¦密度¦\rho=\frac{m}{V}¦水はほぼ 1.0 g/cm³ = 1000 kg/m³。
中法¦フックの法則¦F=kx¦ばねの伸び $x$ は力 $F$ に比例する。$k$ はばね定数[N/m]。¦|10,8,60,8 |35,8,35,14,28,17,42,21,28,25,42,29,28,33,42,37,35,40,35,46 |28,46,42,46,42,60,28,60,28,46 .A35,60 .B35,84 AB>* t48,76:F .C60,20 .D60,46 CD> t70,34:x
高公¦平均の速度と加速度¦\bar{v}=\frac{\Delta x}{\Delta t},\quad a=\frac{\Delta v}{\Delta t}¦
高公¦等加速度直線運動¦v=v_0+at\\x=v_0t+\frac12at^2\\v^2-v_0^2=2ax¦$v_0$ は初速度、$a$ は加速度。¦+18,72:t,v .A18,54 .B80,18 .C80,72 .D80,54 .E18,72 [ABCE]#1 AB* BC- AD- t10,54:v_0 t88,36:at t48,60:x
高公¦自由落下・鉛直投射¦v=gt,\quad y=\frac12gt^2\\v=v_0-gt,\quad y=v_0t-\frac12gt^2¦下は鉛直投げ上げ(上向きが正)。$g\approx9.8$ m/s²。
高公¦斜方投射¦x=v_0\cos\theta\cdot t\\y=v_0\sin\theta\cdot t-\frac12gt^2\\h=\frac{v_0^2\sin^2\theta}{2g},\quad\ell=\frac{v_0^2\sin2\theta}{g}¦$h$ は最高点の高さ、$\ell$ は水平到達距離。$\theta=45\degree$ で最も遠くまで届く。¦@130,80 |6,70,126,70 ~14,70,20,58,26,47.7,32,38.9,38,31.8,44,26.2,50,22.2,56,19.8,62,19,68,19.8,74,22.2,80,26.2,86,31.8,92,38.9,98,47.7,104,58,110,70* .A14,70 .B25,46.6 .C40,70 AB> <CAB=\theta |62,19,62,70- t68,46:h t62,77:\ell t11,50:v_0
高公¦相対速度¦\vec{v}_{AB}=\vec{v}_B-\vec{v}_A¦$A$ から見た $B$ の速度。
高法¦運動の 3 法則¦ma=F¦第 1 法則: 力がはたらかない(つり合っている)物体は、静止または等速直線運動を続ける(慣性の法則)。第 2 法則: 運動方程式 $m\vec{a}=\vec{F}$。第 3 法則: 作用と反作用は、同じ大きさで向きが反対。
高公¦重力¦W=mg¦
高公¦摩擦力¦F_0=\mu N,\quad F'=\mu'N¦$F_0$ は最大摩擦力、$F'$ は動摩擦力。ふつう $\mu>\mu'$。¦@120,80 |8,60,112,60 .A40,34 .B72,34 .C72,60 .D40,60 [ABCD]#2 .E72,48 .F104,48 EF>* .G40,56 .H16,56 GH> .M56,60 .N56,10 MN> t64,14:N t100,41:F t24,48:\mu'N
高公¦斜面の上の物体¦\text{斜面方向}:\ mg\sin\theta\\\text{垂直方向}:\ mg\cos\theta¦すべり出す直前は $\mu=\tan\theta$。¦@120,84 .A8,74 .B110,74 .C110,20 [ABC] <BAC=\theta .P59.7,41 .Q59.7,73 PQ>* .R46.4,48 PR> .S72.9,66 PS> |46.4,48,59.7,73- |72.9,66,59.7,73- t68.7,76:mg o59.7,41,5#2
高公¦水圧と浮力¦p=p_0+\rho hg,\quad F=\rho Vg¦アルキメデスの原理: 浮力は、物体がおしのけた流体の重さに等しい。
高公¦力のモーメント¦M=F\ell¦$\ell$ は回転軸から力の作用線までの距離(うでの長さ)。
高性¦剛体のつり合い¦\sum\vec{F}=\vec{0},\quad\sum M=0¦
高公¦重心の位置¦x_G=\frac{m_1x_1+m_2x_2}{m_1+m_2}¦
高公¦ばねの合成¦\text{並列}:\ k=k_1+k_2\\\text{直列}:\ \frac1k=\frac{1}{k_1}+\frac{1}{k_2}¦
高公¦静止摩擦力の範囲¦0\leqq f\leqq\mu N¦静止摩擦力は、押す力に合わせて大きさが変わる。いつも $\mu N$ になるわけではない。すべり出す直前だけ最大になる。
中公¦浮いている物体の沈む割合¦\frac{V_{\text{沈}}}{V}=\frac{\rho_{\text{物体}}}{\rho_{\text{液体}}}¦重さと浮力がつり合うことから出る。氷(0.92)は海水(1.02)に約 90% が沈む。
# エネルギーと運動量
中公¦仕事と仕事率¦W=Fx,\quad P=\frac{W}{t}¦$W$[J]、$P$[W]。力の向きと動く向きの角が $\theta$ なら $W=Fx\cos\theta$。
中法¦仕事の原理¦¦道具を使って力を小さくしても、動かす距離が長くなり、仕事の大きさは変わらない。
高公¦運動エネルギー¦K=\frac12mv^2¦
高公¦位置エネルギー¦U=mgh,\quad U=\frac12kx^2¦左が重力、右が弾性力による位置エネルギー。
高性¦仕事と運動エネルギーの関係¦\frac12mv^2-\frac12mv_0^2=W¦
高法¦力学的エネルギー保存の法則¦K+U=\text{一定}¦重力や弾性力(保存力)だけが仕事をするとき。
高公¦運動量と力積¦m\vec{v'}-m\vec{v}=\vec{F}\Delta t¦
高法¦運動量保存の法則¦m_1\vec{v}_1+m_2\vec{v}_2=m_1\vec{v}_1'+m_2\vec{v}_2'¦外から力積を受けないとき。
高公¦反発係数¦e=-\frac{v_1'-v_2'}{v_1-v_2}¦$e=1$ は弾性衝突、$0\leqq e<1$ は非弾性衝突。
高公¦重心の運動¦M\vec{a}_G=\vec{F}_{\text{外}}¦物体の集まりの重心は、全質量が重心に集まり、外力の合計を受けたように動く。外力がなければ、重心の速度は変わらない。
大公¦ロケットの式(ツィオルコフスキー)¦\Delta v=v_e\log\frac{m_0}{m}¦$v_e$ はガスをふき出す速さ、$m_0$ は初めの質量、$m$ は燃料を使った後の質量。重力や空気の抵抗は考えない。
# 円運動・単振動・万有引力
高公¦等速円運動¦v=r\omega,\quad T=\frac{2\pi}{\omega}=\frac{2\pi r}{v}\\a=r\omega^2=\frac{v^2}{r}¦¦.O50,46 .A82,30 .B70,2 .C66,38 oO,36- OA- AB>* AC> o82,30,3#2 t82,8:v t64,46:a t62,30:r
高公¦向心力¦F=m\frac{v^2}{r}=mr\omega^2¦円の中心に向かう力。物体といっしょに回る人からは、同じ大きさの遠心力が外向きにはたらいて見える。
高公¦慣性力¦\vec{F'}=-m\vec{a}¦加速度 $\vec{a}$ で動く観測者から見たときに現れる力。
高公¦単振動¦x=A\sin\omega t,\quad v=A\omega\cos\omega t\\a=-\omega^2x¦$A$ は振幅、$\omega$ は角振動数。
高公¦ばね振り子の周期¦T=2\pi\sqrt{\frac{m}{k}}¦
高公¦単振り子の周期¦T=2\pi\sqrt{\frac{\ell}{g}}¦振れ幅が小さいとき。周期はおもりの重さによらない(振り子の等時性)。¦|20,8,80,8 .A50,8 .B76,66 .C50,71.6 AB AC- <CAB=\theta o76,66,5#2 t70,34:\ell ~20.2,64.1,24.5,66.2,29,68,33.6,69.4,38.3,70.5,43,71.2,47.8,71.5,52.7,71.5,57.5,71.1,62.2,70.4,66.9,69.3,71.5,67.8,76,66-
高法¦ケプラーの法則¦\frac{T^2}{a^3}=\text{一定}¦第 1: 惑星は太陽を 1 つの焦点とする楕円軌道を動く。第 2: 太陽と惑星を結ぶ線分が一定時間に通る面積は一定。第 3: 公転周期の 2 乗は軌道の長半径の 3 乗に比例する。
高法¦万有引力の法則¦F=G\frac{Mm}{r^2}¦$G\approx6.67\times10^{-11}$ N·m²/kg²。
高公¦万有引力の位置エネルギー¦U=-G\frac{Mm}{r}¦無限に遠い所を基準とする。
高公¦第 1・第 2 宇宙速度¦v_1=\sqrt{gR}\approx7.9\ \text{km/s}\\v_2=\sqrt{2gR}\approx11.2\ \text{km/s}¦$v_1$ は地表すれすれを回る速さ、$v_2$ は地球から脱出する速さ。
# 熱
中公¦熱量(電熱線)¦Q=Pt¦$Q$[J]、$P$[W]、$t$[s]。1 cal ≈ 4.2 J。
高公¦比熱と熱容量¦Q=mc\Delta T=C\Delta T¦水の比熱は約 4.2 J/(g·K)。
高法¦熱量の保存¦\text{高温の物体が失った熱量}\\=\text{低温の物体が得た熱量}¦外との熱の出入りがないとき。
高公¦絶対温度¦T=t+273¦$T$[K]、$t$[℃](正確には 273.15)。
高法¦ボイル・シャルルの法則¦\frac{pV}{T}=\text{一定}¦温度が一定なら $pV$ が一定(ボイル)、圧力が一定なら $\frac{V}{T}$ が一定(シャルル)。
高公¦理想気体の状態方程式¦pV=nRT¦$R\approx8.31$ J/(mol·K)。
高公¦気体の分子運動¦p=\frac{Nm\overline{v^2}}{3V}\\\frac12m\overline{v^2}=\frac32kT¦$k=\frac{R}{N_A}\approx1.38\times10^{-23}$ J/K はボルツマン定数。
高公¦気体の内部エネルギー¦U=\frac32nRT¦単原子分子の理想気体。
高法¦熱力学第一法則¦\Delta U=Q+W¦$Q$ は気体がもらった熱、$W$ は気体がされた仕事。気体がした仕事は $W'=-W$(定圧なら $W'=p\Delta V$)。
高公¦モル比熱¦C_p=C_V+R¦マイヤーの関係。単原子分子では $C_V=\frac32R$, $C_p=\frac52R$。
高公¦断熱変化(ポアソンの法則)¦pV^\gamma=\text{一定},\quad\gamma=\frac{C_p}{C_V}¦
高公¦熱効率¦e=\frac{W'}{Q_1}=1-\frac{Q_2}{Q_1}¦$Q_1$ は高温側からもらう熱、$Q_2$ は低温側に捨てる熱。
高法¦熱力学第二法則¦¦熱は、自然には低温の物体から高温の物体へ移らない。1 つの熱源から得た熱を、すべて仕事に変える機関はない。
大公¦カルノー効率¦\eta=1-\frac{T_2}{T_1}¦$T_1$ が高温熱源、$T_2$ が低温熱源の温度[K]。どの熱機関もこれを超えられない。
大定¦エントロピー¦dS=\frac{\delta Q_{\text{rev}}}{T}¦孤立した系のエントロピーは減らない(増大則)。
大公¦ボルツマンの原理¦S=k\ln W¦$W$ は微視的な状態の数。
大定¦熱力学ポテンシャル¦H=U+pV,\quad F=U-TS\\G=H-TS¦順に、エンタルピー、ヘルムホルツの自由エネルギー、ギブズの自由エネルギー。
大公¦熱力学の基本式¦dU=T\,dS-p\,dV\\dG=-S\,dT+V\,dp¦粒子の数が変わらないとき。
大公¦マクスウェルの関係式¦\left(\frac{\partial S}{\partial V}\right)_T=\left(\frac{\partial p}{\partial T}\right)_V\\\left(\frac{\partial S}{\partial p}\right)_T=-\left(\frac{\partial V}{\partial T}\right)_p¦
大公¦ファンデルワールスの状態方程式¦\left(p+\frac{an^2}{V^2}\right)(V-nb)=nRT¦実在気体の近似。$a$ は分子間の引力、$b$ は分子の大きさの補正。
大公¦ボルツマン分布と分配関数¦P_i=\frac{e^{-\frac{E_i}{kT}}}{Z},\quad Z=\sum_ie^{-\frac{E_i}{kT}}\\F=-kT\ln Z¦
大公¦マクスウェルの速度分布¦f(v)=4\pi\left(\frac{m}{2\pi kT}\right)^{\frac32}v^2e^{-\frac{mv^2}{2kT}}¦
大公¦フェルミ分布とボース分布¦f(E)=\frac{1}{e^{\frac{E-\mu}{kT}}\pm1}¦$+$ がフェルミ粒子(電子など)、$-$ がボース粒子(光子など)。
大公¦熱伝導(フーリエの法則)¦\vec{q}=-\lambda\nabla T¦
高公¦潜熱(融解熱・蒸発熱)¦Q=mL¦状態が変わる間は温度が一定。水の融解熱は約 334 J/g、蒸発熱は約 2257 J/g(100℃)。
大法¦熱力学の第零法則と第三法則¦¦第零法則: A と B、B と C が熱平衡なら、A と C も熱平衡。温度を決められる理由になる。第三法則: 絶対零度に近づくと、完全な結晶のエントロピーは 0 に近づく。
大公¦平らな壁の熱抵抗¦R=\frac{d}{kA},\quad\frac{Q}{t}=\frac{\Delta T}{R}¦厚さ $d$、熱伝導率 $k$、面積 $A$。重ねた壁は、電気抵抗の直列と同じように $R$ を足す。
# 波動
中公¦振動数と周期¦f=\frac1T¦$f$[Hz]。
高公¦波の基本式¦v=f\lambda=\frac{\lambda}{T}¦¦@130,70 |6,36,126,36- ~8,36,10.9,27.8,13.8,20.9,16.7,16,19.6,14,22.5,15.2,25.4,19.3,28.3,25.8,31.2,33.7,34.1,42,37,49.4,39.9,54.9,42.8,57.7,45.7,57.5,48.6,54.1,51.5,48.2,54.4,40.6,57.3,32.3,60.2,24.5,63.1,18.4,66,14.7,68.9,14.2,71.8,16.7,74.7,21.9,77.6,29.2,80.5,37.4,83.4,45.5,86.3,52.2,89.2,56.5,92.1,58,95,56.3,97.9,51.8,100.8,44.9,103.7,36.9,106.6,28.7,109.5,21.5,112.4,16.4,115.3,14.1,118.2,14.9,121.1,18.7,124,25* |20,8,68,8 |20,5,20,11 |68,5,68,11 t44,3:\lambda .A68,36 .B68,14 AB> t74,29:A
高公¦正弦波の式¦y=A\sin2\pi\left(\frac{t}{T}-\frac{x}{\lambda}\right)¦$x$ 軸の正の向きに進む波。
高法¦重ね合わせの原理¦y=y_1+y_2¦
高性¦波の干渉¦|\ell_1-\ell_2|=m\lambda\ (\text{強め合う})\\|\ell_1-\ell_2|=\left(m+\frac12\right)\lambda\ (\text{弱め合う})¦同じ位相で振動する 2 つの波源。$m=0,1,2,\ldots$
高法¦反射の法則¦\theta=\theta'¦入射角と反射角は等しい。¦|8,70,92,70 .A14,20 .O50,70 .B86,20 .N50,8 AO>* OB>* ON- <AON=\theta <NOB=\theta'
高法¦屈折の法則(スネルの法則)¦n_{12}=\frac{\sin\theta_1}{\sin\theta_2}=\frac{v_1}{v_2}=\frac{\lambda_1}{\lambda_2}¦振動数は変わらない。¦|6,45,94,45 .A16,10 .O50,45 .B70,84 .N50,4 .M50,86 AO>* OB>* ON- OM- <AON=\theta_1 <BOM=\theta_2 t88,38:n_1 t88,54:n_2
高公¦全反射の臨界角¦\sin\theta_0=\frac{n_2}{n_1}¦屈折率が大きい $n_1$ から小さい $n_2$ へ進むとき、$\theta_0$ より大きい角では全反射する。
高公¦弦の固有振動¦\lambda_m=\frac{2L}{m},\quad f_m=\frac{m}{2L}\sqrt{\frac{S}{\rho}}¦$S$ は張力、$\rho$ は線密度。$m=1$ が基本振動。
高公¦気柱の固有振動¦\text{開管}:\ f_m=\frac{mv}{2L}\ (m=1,2,3,\ldots)\\\text{閉管}:\ f_m=\frac{mv}{4L}\ (m=1,3,5,\ldots)¦
高公¦音の速さ¦v=331.5+0.6t¦$t$ は気温[℃]、$v$[m/s]。
高公¦うなり¦f=|f_1-f_2|¦1 秒間のうなりの回数。
高公¦ドップラー効果¦f'=\frac{V-v_O}{V-v_S}f¦音源から観測者へ向かう向きを正とする。$v_O$ は観測者、$v_S$ は音源の速度。
高公¦レンズの公式¦\frac1a+\frac1b=\frac1f,\quad m=\left|\frac{b}{a}\right|¦$f$ は凸レンズで正、凹レンズで負。$b<0$ なら虚像。¦@140,80 |4,42,136,42 e70,42,4,30#1 .A28,42 .B28,20 .C112,42 .D112,64 AB> CD>* |28,20,70,20,112,64 |28,20,112,64 |49,39,49,45 |91,39,91,45 t49,52:F t91,53:F |28,72,112,72 |28,69,28,75 |70,69,70,75 |112,69,112,75 t49,78:a t91,78:b
高公¦ヤングの実験¦\Delta x=\frac{L\lambda}{d}¦明線の間隔。$d$ はスリットの間隔、$L$ はスクリーンまでの距離。
高公¦回折格子¦d\sin\theta=m\lambda¦$d$ は格子定数。
高公¦薄膜の干渉¦2nd\cos r=\left(m+\frac12\right)\lambda¦空気中の薄膜の反射光が強め合う条件。$r$ は屈折角、片方の反射だけで位相が $\pi$ ずれる。
高公¦ニュートンリング¦\frac{r^2}{R}=\left(m+\frac12\right)\lambda¦反射光の明環の半径 $r$。$R$ は平凸レンズの曲率半径。
大公¦ブラッグの条件¦2d\sin\theta=n\lambda¦結晶による X 線の回折。$\theta$ は結晶面と X 線のなす角。
大公¦位相速度と群速度¦v_p=\frac{\omega}{k},\quad v_g=\frac{d\omega}{dk}¦
高公¦球面鏡の公式¦\frac1a+\frac1b=\frac1f,\quad f=\frac{R}{2}¦凹面鏡は $f>0$、凸面鏡は $f<0$。$b>0$ なら鏡の前の実像、$b<0$ なら鏡の後ろの虚像。
高法¦マリュスの法則(偏光)¦I=I_0\cos^2\theta¦直線偏光が、軸を $\theta$ だけ傾けた偏光板を通った後の光の強さ。90° では通らない。
高公¦ブリュースター角¦\tan\theta_B=\frac{n_2}{n_1}¦反射光が完全に偏光する入射角。このとき反射光と屈折光は直角になる。
# 電気
中法¦オームの法則¦V=RI¦$V$[V]、$R$[Ω]、$I$[A]。
中公¦合成抵抗¦\text{直列}:\ R=R_1+R_2\\\text{並列}:\ \frac1R=\frac{1}{R_1}+\frac{1}{R_2}¦¦@130,80 |6,22,22,22 .A22,16 .B44,16 .C44,28 .D22,28 [ABCD]#2 |44,22,60,22 .E60,16 .F82,16 .G82,28 .H60,28 [EFGH]#2 |82,22,98,22 t33,9:R_1 t71,9:R_2 |6,62,26,62 |26,50,26,74 |26,50,40,50 |26,74,40,74 .I40,45 .J64,45 .K64,55 .L40,55 [IJKL]#1 .M40,69 .N64,69 .P64,79 .Q40,79 [MNPQ]#1 |64,50,78,50 |64,74,78,74 |78,50,78,74 |78,62,98,62 t52,39:R_1 t52,63:R_2 t114,22:直列 t114,62:並列
中公¦電力と電力量¦P=VI=RI^2=\frac{V^2}{R}\\W=Pt¦1 kWh = 3.6×10⁶ J。
高公¦電流¦I=\frac{Q}{t}=envS¦$e$ は電気素量、$n$ は自由電子の数密度、$v$ は平均の速さ、$S$ は断面積。
高公¦抵抗率¦R=\rho\frac{L}{S},\quad\rho=\rho_0(1+\alpha t)¦
高法¦キルヒホッフの法則¦\sum I_{\text{入}}=\sum I_{\text{出}}\\\sum E=\sum RI¦第 1 法則: 分かれ道に入る電流と出る電流は等しい。第 2 法則: 回路を 1 周すると、起電力の和と電圧降下の和は等しい。
高公¦電池の内部抵抗¦V=E-rI¦
高性¦ホイートストンブリッジ¦\frac{R_1}{R_2}=\frac{R_3}{R_4}¦検流計に電流が流れないとき。
高法¦クーロンの法則¦F=k\frac{|q_1q_2|}{r^2}¦$k\approx9.0\times10^9$ N·m²/C²(真空中)。
高公¦電場¦\vec{F}=q\vec{E},\quad E=k\frac{|Q|}{r^2}¦
高公¦電位¦V=k\frac{Q}{r},\quad W=qV\\V=Ed\ (\text{一様な電場})¦
高法¦ガウスの法則¦N=4\pi kQ=\frac{Q}{\varepsilon_0}¦電気量 $Q$ から出る電気力線の本数。
高公¦コンデンサー¦Q=CV,\quad C=\varepsilon\frac{S}{d}¦¦|8,45,40,45 |40,18,40,72 |54,18,54,72 |54,45,90,45 .A46,30 t47,82:d t30,20:+Q t68,20:-Q t47,8:S
高公¦コンデンサーの静電エネルギー¦U=\frac12QV=\frac12CV^2=\frac{Q^2}{2C}¦
高公¦コンデンサーの合成¦\text{並列}:\ C=C_1+C_2\\\text{直列}:\ \frac1C=\frac{1}{C_1}+\frac{1}{C_2}¦
大公¦電気双極子の電位¦V=\frac{1}{4\pi\varepsilon_0}\frac{p\cos\theta}{r^2}¦$p=qd$ は電気双極子モーメント、$\theta$ は双極子の向きからの角。$r$ が $d$ よりずっと大きいとき。
大公¦電気伝導率(ドルーデ模型)¦\sigma=\frac{ne^2\tau}{m}¦$n$ は自由電子の数密度、$\tau$ は次にぶつかるまでの平均の時間。オームの法則を電子の動きから説明する。
高事¦半導体とダイオード¦¦p 型は正孔(ホール)、n 型は電子がおもな電気の運び手。pn 接合は、p 側を高い電位にしたとき(順方向)だけ電流をよく通す。
# 磁気と電磁誘導
高公¦直線電流がつくる磁場¦H=\frac{I}{2\pi r}¦向きは右ねじの法則。$B=\mu H$。
高公¦円形電流・ソレノイドの磁場¦H=\frac{I}{2r}\ (\text{円の中心})\\H=nI\ (\text{ソレノイドの内部})¦$n$ は 1 m あたりの巻き数。
高公¦電流が磁場から受ける力¦F=IBL\sin\theta¦向きはフレミングの左手の法則(中指: 電流、人さし指: 磁場、親指: 力)。
高公¦平行電流が及ぼし合う力¦F=\frac{\mu_0I_1I_2}{2\pi r}L¦同じ向きなら引き合い、反対向きならしりぞけ合う。
高公¦ローレンツ力¦f=qvB\sin\theta¦磁場に垂直に入ると円運動する。半径 $r=\frac{mv}{qB}$、周期 $T=\frac{2\pi m}{qB}$。
高法¦ファラデーの電磁誘導の法則¦V=-N\frac{\Delta\Phi}{\Delta t}¦$\Phi=BS$ は磁束。マイナスは、磁束の変化をさまたげる向き(レンツの法則)を表す。
高公¦磁場を横切る導線の起電力¦V=vBL¦
高公¦自己誘導と相互誘導¦V=-L\frac{\Delta I}{\Delta t},\quad V_2=-M\frac{\Delta I_1}{\Delta t}¦コイルのエネルギーは $U=\frac12LI^2$。
高公¦交流の実効値¦V_e=\frac{V_0}{\sqrt2},\quad I_e=\frac{I_0}{\sqrt2}¦家庭用の 100 V は実効値で、最大値は約 141 V。
高公¦リアクタンス¦X_L=\omega L,\quad X_C=\frac{1}{\omega C}¦コイルでは電流の位相が電圧より $\frac{\pi}{2}$ 遅れ、コンデンサーでは $\frac{\pi}{2}$ 進む。
高公¦RLC 直列回路のインピーダンス¦Z=\sqrt{R^2+\left(\omega L-\frac{1}{\omega C}\right)^2}¦平均の消費電力は $V_eI_e\cos\varphi$($\cos\varphi$ は力率)。
高公¦共振周波数・電気振動¦f=\frac{1}{2\pi\sqrt{LC}}¦
高公¦変圧器¦\frac{V_1}{V_2}=\frac{N_1}{N_2},\quad V_1I_1=V_2I_2¦理想的な変圧器(エネルギーの損失がない)。
高例¦電磁波の種類¦¦波長が長い順に、電波、赤外線、可視光線(約 770〜380 nm)、紫外線、X 線、ガンマ線。真空中の速さは $c\approx3.0\times10^8$ m/s。
大公¦磁気双極子にはたらく力のモーメント¦\vec{N}=\vec{m}\times\vec{B},\quad U=-\vec{m}\cdot\vec{B}¦$\vec{m}=I\vec{S}$ は、電流 $I$ が流れる面積 $S$ のコイルの磁気モーメント。
# 電磁気学(大学)
大法¦マクスウェル方程式(微分形)¦\nabla\cdot\vec{D}=\rho,\quad\nabla\cdot\vec{B}=0\\\nabla\times\vec{E}=-\frac{\partial\vec{B}}{\partial t}\\\nabla\times\vec{H}=\vec{j}+\frac{\partial\vec{D}}{\partial t}¦$\vec{D}=\varepsilon\vec{E}$, $\vec{B}=\mu\vec{H}$。
大法¦マクスウェル方程式(積分形)¦\oint_S\vec{D}\cdot d\vec{S}=Q,\quad\oint_S\vec{B}\cdot d\vec{S}=0\\\oint_C\vec{E}\cdot d\vec{\ell}=-\frac{d\Phi}{dt}\\\oint_C\vec{H}\cdot d\vec{\ell}=I+\frac{d\Psi}{dt}¦$\Phi$ は磁束、$\Psi$ は電束。
大法¦ビオ・サバールの法則¦d\vec{B}=\frac{\mu_0}{4\pi}\frac{I\,d\vec{\ell}\times\hat{r}}{r^2}¦
大法¦アンペールの法則¦\oint_C\vec{B}\cdot d\vec{\ell}=\mu_0I¦定常電流のとき。
大公¦電磁ポテンシャル¦\vec{E}=-\nabla\phi-\frac{\partial\vec{A}}{\partial t},\quad\vec{B}=\nabla\times\vec{A}¦
大公¦ポアソン方程式¦\nabla^2\phi=-\frac{\rho}{\varepsilon_0}¦
大公¦電磁波の速さ¦c=\frac{1}{\sqrt{\varepsilon_0\mu_0}}¦
大公¦ポインティングベクトル¦\vec{S}=\vec{E}\times\vec{H}¦単位時間に単位面積を通る電磁場のエネルギー。エネルギー密度は $u=\frac12(\varepsilon E^2+\mu H^2)$。
大公¦電荷の保存(連続の式)¦\frac{\partial\rho}{\partial t}+\nabla\cdot\vec{j}=0¦
大公¦RC 回路・RL 回路の時定数¦\tau=RC,\quad\tau=\frac{L}{R}\\V_C=V\left(1-e^{-\frac{t}{\tau}}\right)¦下は、充電するコンデンサーの電圧。
# 原子
高公¦光子のエネルギーと運動量¦E=h\nu=\frac{hc}{\lambda},\quad p=\frac{h}{\lambda}¦$h\approx6.63\times10^{-34}$ J·s はプランク定数。
高公¦光電効果¦\frac12mv_{\max}^2=h\nu-W¦$W$ は仕事関数。限界振動数は $\nu_0=\frac{W}{h}$。
高公¦物質波(ド・ブロイ波)¦\lambda=\frac{h}{mv}¦
高公¦コンプトン効果¦\Delta\lambda=\frac{h}{mc}(1-\cos\theta)¦$m$ は電子の質量。
高公¦ボーアの量子条件・振動数条件¦mvr=n\frac{h}{2\pi}\\h\nu=E_n-E_{n'}¦
高公¦水素原子のエネルギー準位¦E_n=-\frac{13.6}{n^2}\ \text{eV}\\\frac1\lambda=R\left(\frac{1}{n'^2}-\frac{1}{n^2}\right)¦$R\approx1.10\times10^7$ /m はリュードベリ定数。
高公¦質量とエネルギー¦E=mc^2¦原子核の結合エネルギーは質量欠損 $\Delta m$ を使って $\Delta mc^2$。
高公¦半減期¦N=N_0\left(\frac12\right)^{\frac{t}{T}}¦$T$ は半減期。¦+16,72:t,N ~16,14,21.4,21.8,26.9,28.6,32.3,34.4,37.7,39.5,43.1,43.9,48.6,47.7,54,50.9,59.4,53.8,64.9,56.2,70.3,58.4,75.7,60.2,81.1,61.8,86.6,63.2,92,64.4* |16,43,42,43,42,72- |16,57.5,68,57.5,68,72- t42,80:T t68,80:2T t6,20:N_0
高事¦放射線の種類¦¦α 線: ヘリウムの原子核。質量数が 4、原子番号が 2 減る。β 線: 電子。原子番号が 1 増える。γ 線: 電磁波。どちらも変わらない。透過力は α < β < γ。
高公¦X 線の最短波長¦\lambda_{\min}=\frac{hc}{eV}¦電圧 $V$ で加速した電子を金属に当てたとき。電子のエネルギーがすべて 1 個の光子になる場合にあたる。
# 解析力学・相対論・量子力学
大公¦ラグランジュ方程式¦\frac{d}{dt}\frac{\partial L}{\partial\dot{q}_i}-\frac{\partial L}{\partial q_i}=0,\quad L=T-U¦
大法¦最小作用の原理¦\delta\int_{t_1}^{t_2}L\,dt=0¦
大公¦ハミルトンの正準方程式¦\dot{q}_i=\frac{\partial H}{\partial p_i},\quad\dot{p}_i=-\frac{\partial H}{\partial q_i}¦
大定¦ポアソン括弧¦\{A,B\}=\sum_i\left(\frac{\partial A}{\partial q_i}\frac{\partial B}{\partial p_i}-\frac{\partial A}{\partial p_i}\frac{\partial B}{\partial q_i}\right)¦
大理¦ネーターの定理¦¦連続的な対称性 1 つにつき、保存量が 1 つある。時間の並進: エネルギー、空間の並進: 運動量、回転: 角運動量。
大公¦角運動量¦\vec{L}=\vec{r}\times\vec{p},\quad\frac{d\vec{L}}{dt}=\vec{N}¦$\vec{N}$ は力のモーメント。$\vec{N}=\vec{0}$ なら角運動量は保存する。
大公¦剛体の回転運動¦I\frac{d\omega}{dt}=N,\quad K=\frac12I\omega^2¦
大例¦おもな慣性モーメント¦\text{細い棒(中心)}:\frac{1}{12}ML^2\\\text{円板}:\frac12MR^2,\quad\text{球}:\frac25MR^2,\quad\text{薄い球殻}:\frac23MR^2¦平行軸の定理: $I=I_G+Mh^2$。
大公¦コリオリの力¦\vec{F}=-2m\vec{\omega}\times\vec{v}¦角速度 $\vec{\omega}$ で回る座標系。北半球では進む向きの右にそれる。
大公¦減衰振動¦m\ddot{x}+c\dot{x}+kx=0¦$c^2<4mk$ で減衰振動、$c^2=4mk$ で臨界減衰、$c^2>4mk$ で過減衰。
大公¦ローレンツ変換¦x'=\gamma(x-vt),\quad t'=\gamma\left(t-\frac{vx}{c^2}\right)\\\gamma=\frac{1}{\sqrt{1-\frac{v^2}{c^2}}}¦
大公¦時間の遅れとローレンツ収縮¦\Delta t=\gamma\Delta\tau,\quad L=\frac{L_0}{\gamma}¦
大公¦相対論的エネルギー¦E^2=(pc)^2+(mc^2)^2\\E=\gamma mc^2¦
大公¦アインシュタイン方程式¦G_{\mu\nu}+\Lambda g_{\mu\nu}=\frac{8\pi G}{c^4}T_{\mu\nu}¦一般相対性理論。物質が時空を曲げる。
大公¦シュワルツシルト半径¦r_s=\frac{2GM}{c^2}¦太陽なら約 3 km。
大公¦シュレーディンガー方程式¦i\hbar\frac{\partial\psi}{\partial t}=\left(-\frac{\hbar^2}{2m}\nabla^2+V\right)\psi\\\hat{H}\psi=E\psi¦下は時間によらない形。$|\psi|^2$ が存在確率の密度。
大法¦不確定性関係¦\Delta x\,\Delta p\ge\frac{\hbar}{2}¦$\hbar=\frac{h}{2\pi}$。
大公¦交換関係¦[\hat{x},\hat{p}]=i\hbar¦
大公¦井戸型ポテンシャル¦E_n=\frac{n^2\pi^2\hbar^2}{2mL^2},\quad\psi_n=\sqrt{\frac2L}\sin\frac{n\pi x}{L}¦幅 $L$ の無限に深い井戸。
大公¦調和振動子(量子)¦E_n=\left(n+\frac12\right)\hbar\omega¦
大法¦パウリの排他原理¦¦2 つ以上の電子(フェルミ粒子)は、同じ量子状態に入ることができない。
大公¦プランクの放射公式¦B(\nu,T)=\frac{2h\nu^3}{c^2}\frac{1}{e^{\frac{h\nu}{kT}}-1}¦
大法¦シュテファン・ボルツマンの法則とウィーンの変位則¦E=\sigma T^4,\quad\lambda_{\max}T\approx2.90\times10^{-3}\ \text{m·K}¦$\sigma\approx5.67\times10^{-8}$ W/(m²·K⁴)。
大公¦強制振動と共振¦m\ddot{x}+c\dot{x}+kx=F_0\cos\omega t\\A=\frac{F_0}{\sqrt{(k-m\omega^2)^2+(c\omega)^2}}¦減衰が小さいとき、$\omega$ が $\omega_0=\sqrt{\frac{k}{m}}$ に近いところで振幅が大きくなる。
大公¦クライン・ゴルドン方程式¦\left(\frac{1}{c^2}\frac{\partial^2}{\partial t^2}-\nabla^2+\frac{m^2c^2}{\hbar^2}\right)\psi=0¦スピン 0 の粒子の相対論的な方程式。
大公¦ディラック方程式¦(i\hbar\gamma^\mu\partial_\mu-mc)\psi=0¦電子など、スピン $\frac12$ の粒子の相対論的な方程式。反粒子の存在を予言した。
大公¦フェルミの黄金律¦w_{i\to f}=\frac{2\pi}{\hbar}|\langle f|V|i\rangle|^2\rho(E_f)¦摂動 $V$ による、単位時間あたりの遷移確率。$\rho$ は終状態の状態密度。
大理¦ブロッホの定理¦\psi_{\boldsymbol{k}}(\boldsymbol{r})=e^{i\boldsymbol{k}\cdot\boldsymbol{r}}u_{\boldsymbol{k}}(\boldsymbol{r})¦結晶の中の電子の波動関数。$u_{\boldsymbol{k}}$ は結晶格子と同じ周期をもつ。
# 流体・弾性
大公¦連続の式(流体)¦\rho_1S_1v_1=\rho_2S_2v_2¦
大理¦ベルヌーイの定理¦p+\frac12\rho v^2+\rho gh=\text{一定}¦粘りけのない、縮まない流体の定常流で、1 本の流線に沿って成り立つ。
大公¦トリチェリの定理¦v=\sqrt{2gh}¦水面から深さ $h$ の小さな穴から出る水の速さ。
大公¦ナビエ・ストークス方程式¦\rho\left(\frac{\partial\vec{v}}{\partial t}+(\vec{v}\cdot\nabla)\vec{v}\right)=-\nabla p+\mu\nabla^2\vec{v}+\rho\vec{g}¦縮まない流体。
大公¦レイノルズ数¦Re=\frac{\rho vL}{\mu}¦小さいと層流、大きいと乱流になりやすい。
大法¦ストークスの法則(粘性抵抗)¦F=6\pi\mu rv¦小さな球がゆっくり動くとき。
大公¦応力とひずみ(ヤング率)¦\sigma=E\varepsilon,\quad\sigma=\frac{F}{S},\quad\varepsilon=\frac{\Delta L}{L}¦
大公¦ポアソン比と弾性率の関係¦G=\frac{E}{2(1+\nu)},\quad K=\frac{E}{3(1-2\nu)}¦等方的な弾性体。
大法¦ハーゲン・ポアズイユの法則¦Q=\frac{\pi r^4\Delta p}{8\mu L}¦細い管をゆっくり流れる粘り気のある液体の流量。半径が半分になると、流量は $\frac{1}{16}$ になる。
大公¦単純支持ばりの反力¦R_A=\frac{P(L-a)}{L},\quad R_B=\frac{Pa}{L}\\M_{\max}=\frac{Pa(L-a)}{L}¦両端で支えた長さ $L$ のはりの、左から $a$ の所に力 $P$ がかかるとき。曲げモーメントは力の真下で最大。
大公¦オイラーの座屈荷重¦P=\frac{\pi^2EI}{L^2}¦両端が自由に回る細長い柱が、急に曲がり始める力。$E$ はヤング率、$I$ は断面二次モーメント。
大公¦負帰還の伝達関数¦\frac{Y}{R}=\frac{G}{1+GH}¦前向きの伝達関数 $G$、もどりの伝達関数 $H$。初めの値が 0 の線形で時間によって変わらない系のとき。
# 単位と定数
高事¦SI 基本単位¦¦長さ m、質量 kg、時間 s、電流 A、温度 K、物質量 mol、光度 cd の 7 つ。
高事¦SI 接頭語¦¦T $10^{12}$、G $10^9$、M $10^6$、k $10^3$、h $10^2$、d $10^{-1}$、c $10^{-2}$、m $10^{-3}$、μ $10^{-6}$、n $10^{-9}$、p $10^{-12}$。
高事¦おもな物理定数¦c=299792458\ \text{m/s}\\h=6.62607015\times10^{-34}\ \text{J·s}\\e=1.602176634\times10^{-19}\ \text{C}\\k=1.380649\times10^{-23}\ \text{J/K}\\N_A=6.02214076\times10^{23}\ \text{/mol}¦この 5 つは、いまの単位の定義で決められた正確な値。
高事¦組立単位¦1\,\text{N}=1\,\text{kg·m/s}^2,\quad1\,\text{J}=1\,\text{N·m}\\1\,\text{W}=1\,\text{J/s},\quad1\,\text{Pa}=1\,\text{N/m}^2¦
`);
