const q = s => document.querySelector(s)
let en = new URLSearchParams(location.search).get('lang') === 'en'
function render(){
 const t=(zh,eng)=>en?eng:zh
 const hash=location.hash.slice(1)
 document.documentElement.lang=t('zh-CN','en')
 q('button').textContent=t('EN','中文')
 const labels=[t('研究','Research'),t('笔记','Notes'),t('其他','Other')]
 document.querySelectorAll('nav a').forEach((a,i)=>{if(i)a.textContent=labels[i-1]})
 q('footer a').textContent=t('回到首页','Home')
 const title='Analog-Assisted DC Solver',book='Approximately Linear Circuits'
 const back='<a class="back" href="#home">'+t('返回首页','Back to home')+'</a>'
 const pages={
 home:`<header><div><h1>Jasper</h1>
 <div class="meta">${t('浙江大学本科生　/　IC Design and EDA','Undergraduate · IC Design and EDA · Zhejiang University')}</div>
 <p>${t('我研究模拟电路仿真与非线性方程求解。我的毕业设计尝试把设计师分析偏置和反馈的经验写进 SPICE 求解器。','I study analog circuit simulation and nonlinear solvers. My undergraduate thesis explores how SPICE can use the bias and feedback relationships that analog designers rely on when analyzing a circuit by hand.')}</p>
 <a class="github" href="https://github.com/JasperWoof">GitHub ↗</a></div>
</header>
 <section id="research"><h2><small>01</small>${t('研究项目','Research')}</h2>
 <div class="entry"><div class="row"><h3><a href="#solver">${title}</a></h3></div>
 <p>${t('在 ngspice 中识别电流镜、共源共栅结构和反馈回路。用临时辅助支路引导偏置建立，或先求解降维后的反馈网络，再回到原电路验证直流工作点。','I identify current mirrors, cascodes and feedback loops in ngspice. I use temporary branches to guide biasing or solve a reduced feedback network, then verify the operating point on the original circuit.')}</p>
 <div class="meta">C　/　ngspice　/　Newton–Raphson　/　KLU</div></div>
 </section><section id="notes"><h2><small>02</small>${t('技术笔记','Technical notes')}</h2>
 <div class="entry"><div class="row"><h3><a href="#book">${book}</a></h3></div>
 <p>${t('这本正在写的书从二端口网络出发，推导放大器模型，讨论变量选择、负载效应和线性近似的适用条件。','My book in progress takes a mathematical look at amplifier models, variable choices, loading and the limits of linearization, starting with two-port networks.')}</p>
 <a href="#loading">${t('选读 · 为什么开路增益不等于带载增益？','Excerpt · How does a load change voltage gain?')}</a></div>
 </section><section id="other"><h2><small>03</small>${t('其他项目','Other projects')}</h2><div>
 <p><b>${t('中国高速公路发展史','China’s expressway network')}</b>　${t('整理各路段的通车记录，用地图呈现路网随时间的变化。','Mapping how the network grew from individual road opening records.')}</p>
 <p><b>${t('童年','Childhood')}</b>　${t('个人影像习作，尝试用分镜和剪辑表现音乐节奏。','A personal study of storyboarding and editing to music.')}</p></div></section>`,
 solver:`<h1>${title}</h1><p class="meta">SPICE · DC operating point</p>
 <p>${t('设计师看到电流镜时，通常先找参考支路，再看哪些支路接受偏置。求解器能否利用这种方向性，在冷启动时更快建立偏置？','Designers trace a mirror from its reference branch to the branches it biases. Can a solver use that directionality to establish bias during a cold start?')}</p>
 <h2>Weak Ties</h2><p>${t('识别偏置结构后，在原电路上临时加入辅助支路。例如，对适合栅压引导的镜像输出管，辅助电流取决于栅漏电压差，只注入输出侧。参考栅极不承担这条辅助支路的电流。','After identifying bias structures, I introduce temporary branches. For a mirror output suitable for gate guidance, the auxiliary current depends on the gate–drain voltage difference and acts only on the output side. The reference gate supplies no auxiliary current.')}</p>
 <p>${t('辅助电路收敛后，先尝试直接撤掉辅助。若原方程修正失败，再逐步减小辅助电导。两步都可能失败，所以需要分开记录辅助建立与撤除的代价。','After the assisted circuit converges, I first remove the assistance in one step. If correction fails, I reduce the conductance gradually. Both establishing and withdrawing assistance can fail, so I track their costs separately.')}</p>
 <h2>Macro</h2><p>${t('对适合降维的负反馈放大器，先采样端口的直流关系，保留外部反馈网络，求出候选端口电压。把候选值带回完整晶体管电路，再求解原方程。端口接近目标时，内部高阻节点仍可能偏离工作点。','For suitable negative-feedback amplifiers, I sample DC port relations and solve for candidate port voltages with the external feedback network intact. The full transistor circuit is then solved using these candidates. Internal high-impedance nodes may still be far from equilibrium.')}</p>
 <h2>${t('如何评价','Evaluation')}</h2><p>${t('在相同网表和容差下对照原生 ngspice，比较工作点差异、总牛顿迭代次数和分析耗时。单独记录是否调用原生步进，并把采样和降维求解计入 Macro 的成本。','I compare operating points, total Newton iterations and analysis time with native ngspice on identical netlists and tolerances. I track native stepping separately and include sampling and reduced solves in the cost of Macro.')}</p>${back}`,
 book:`<h1>${book}</h1><p>${t('这份笔记从一个问题开始。把放大器画成输入电阻、受控源和输出电阻时，我们已经对电路做了哪些假设？','What have we assumed by drawing an amplifier as an input resistance, a controlled source and an output resistance?')}</p>
 <h2>${t('第 0 章　二端口网络','Chapter 0 · Two-port networks')}</h2><p>${t('用阻抗参数描述网络时，我们给定端口电流，求端口电压。换成导纳参数时，求解方向反过来。如果阻抗矩阵不可逆，同一组电压就不能唯一确定电流。选择参数，实际也选择了要解的问题。','Impedance parameters map port currents to voltages. Admittance parameters reverse that direction. If the impedance matrix is singular, the voltages cannot uniquely determine the currents. The parameter choice determines the problem we solve.')}</p>
 <h2>${t('第 1 章　从二端口网络到放大器','Chapter 1 · From two ports to amplifiers')}</h2><p>${t('单向电压放大器忽略了输出端对输入端的反向传输。在混合参数中，这对应 h₁₂ = 0。但即使反向传输为零，输出电阻仍会影响负载端的电压。','A unilateral voltage amplifier neglects reverse transmission, so h₁₂ = 0 in the hybrid model. Output resistance still affects the voltage across the load.')}</p><a href="#loading">${t('阅读负载效应算例','Read the loading example')}</a><br>${back}`,
 loading:`<h1>${t('为什么开路增益不等于带载增益？','How does a load change voltage gain?')}</h1><a href="#book">${book}</a>
 <p>${t('固定放大器输入端电压 vᵢ。令单向线性模型的开路电压增益为 A₀，输出电阻为 Rₒ。接上负载 Rₗ 后，受控电压源 A₀vᵢ 通过 Rₒ 向负载供电。两个电阻分压，得到','Hold the amplifier input voltage vᵢ fixed. A unilateral linear model has open-circuit gain A₀ and output resistance Rₒ. Once a load Rₗ is connected, the controlled source A₀vᵢ drives it through Rₒ. Voltage division gives')}</p>
 <code>vₒ / vᵢ = A₀ · Rₗ / (Rₒ + Rₗ)</code><p>${t('取 A₀ = 100 V/V，Rₒ = 1 kΩ。','Let A₀ = 100 V/V and Rₒ = 1 kΩ.')}</p>
 <table><tr><th>Rₗ</th><th>vₒ / vᵢ</th></tr>${[1,10,100].map(x=>'<tr><td>'+x+' kΩ</td><td>'+(100*x/(1+x)).toFixed(2)+' V/V</td></tr>').join('')}</table>
 <p>${t('当下一级输入电阻只有 1 kΩ 时，前一级送到下一级的电压只有开路值的一半。计算级联增益时，每一级都要计入下一级的输入负载。','With a 1 kΩ input resistance in the next stage, only half the open-circuit voltage reaches it. Each stage gain in a cascade must account for the input loading of the following stage.')}</p>${back}`
 }
 const key=Object.hasOwn(pages,hash)?hash:'home'
 q('main').innerHTML=key==='home'?pages.home:'<article>'+pages[key]+'</article>'
 document.title=key==='home'?'Jasper | IC Design and EDA':q('h1').textContent+' | Jasper'
 const section=document.getElementById(hash)
 if(section)section.scrollIntoView();else window.scrollTo(0,0)
}
q('button').onclick=()=>{en=!en;history.replaceState(null,'',location.pathname+(en?'?lang=en':'')+location.hash);render()}
addEventListener('hashchange',render)
render()
