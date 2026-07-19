(function(){
  "use strict";

  function fmt43(value, digits){
    const n = Number(value);
    if(!Number.isFinite(n)) return String(value);
    const d = digits == null ? 3 : digits;
    const rounded = Math.round(n * Math.pow(10,d)) / Math.pow(10,d);
    if(Math.abs(rounded - Math.round(rounded)) < 1e-10) return String(Math.round(rounded));
    return rounded.toFixed(d).replace(/0+$/,'').replace(/\.$/,'');
  }
  function pct43(value, digits){ return fmt43(Number(value)*100, digits == null ? 1 : digits) + "%"; }
  function sum43(arr){ return arr.reduce((a,b)=>a+Number(b),0); }
  function mean43(arr){ return sum43(arr)/arr.length; }
  function calc43(xs,ys){
    const n=xs.length, xbar=mean43(xs), ybar=mean43(ys);
    let sxx=0, syy=0, sxy=0, sumXY=0, sumX2=0, sumY2=0;
    for(let i=0;i<n;i++){
      const dx=xs[i]-xbar, dy=ys[i]-ybar;
      sxx+=dx*dx; syy+=dy*dy; sxy+=dx*dy;
      sumXY+=xs[i]*ys[i]; sumX2+=xs[i]*xs[i]; sumY2+=ys[i]*ys[i];
    }
    const b=sxx===0?NaN:sxy/sxx;
    const a=Number.isFinite(b)?ybar-b*xbar:NaN;
    const r=(sxx===0||syy===0)?NaN:sxy/Math.sqrt(sxx*syy);
    const sx=n>1?Math.sqrt(sxx/(n-1)):NaN;
    const sy=n>1?Math.sqrt(syy/(n-1)):NaN;
    return {n,xbar,ybar,sxx,syy,sxy,b,a,r,r2:Number.isFinite(r)?r*r:NaN,sx,sy,
      sumX:sum43(xs),sumY:sum43(ys),sumXY,sumX2,sumY2};
  }
  function eq43(a,b,ySymbol, xSymbol){
    const y=ySymbol||"\\hat{Y}", x=xSymbol||"X";
    const bs=fmt43(Math.abs(b),4);
    const term=(b>=0?"+":"-")+bs+x;
    return y+"="+fmt43(a,4)+term;
  }
  function eqHtml43(a,b,ySymbol,xSymbol){ return "\\("+eq43(a,b,ySymbol,xSymbol)+"\\)"; }
  function dataTable43(xs,ys,xLabel,yLabel){
    const headers=["المشاهدة \\(i\\)"].concat(xs.map((_,i)=>String(i+1)));
    const rows=[
      [xLabel||"\\(X\\)"].concat(xs.map(v=>fmt43(v,3))),
      [yLabel||"\\(Y\\)"].concat(ys.map(v=>fmt43(v,3)))
    ];
    return lessonTable(headers,rows,true);
  }
  function sumsTable43(c){
    return lessonTable(["الكمية","القيمة"],[
      ["\\(n\\)",fmt43(c.n)],
      ["\\(\\sum x_i\\)",fmt43(c.sumX)],
      ["\\(\\sum y_i\\)",fmt43(c.sumY)],
      ["\\(\\sum x_i y_i\\)",fmt43(c.sumXY)],
      ["\\(\\sum x_i^2\\)",fmt43(c.sumX2)],
      ["\\(\\bar{x}\\)",fmt43(c.xbar)],
      ["\\(\\bar{y}\\)",fmt43(c.ybar)]
    ],true);
  }
  function deviationTable43(xs,ys,c){
    const rows=xs.map((x,i)=>{
      const dx=x-c.xbar,dy=ys[i]-c.ybar;
      return [fmt43(x),fmt43(ys[i]),fmt43(dx),fmt43(dy),fmt43(dx*dy),fmt43(dx*dx),fmt43(dy*dy)];
    });
    rows.push(["<b>المجموع</b>","","0","0","<b>"+fmt43(c.sxy)+"</b>","<b>"+fmt43(c.sxx)+"</b>","<b>"+fmt43(c.syy)+"</b>"]);
    return lessonTable(["\\(x_i\\)","\\(y_i\\)","\\(x_i-\\bar{x}\\)","\\(y_i-\\bar{y}\\)","\\((x_i-\\bar{x})(y_i-\\bar{y})\\)","\\((x_i-\\bar{x})^2\\)","\\((y_i-\\bar{y})^2\\)"],rows,true);
  }
  function productTable43(xs,ys,c){
    const rows=xs.map((x,i)=>[fmt43(x),fmt43(ys[i]),fmt43(x*ys[i]),fmt43(x*x)]);
    rows.push(["<b>المجموع</b>","<b>"+fmt43(c.sumY)+"</b>","<b>"+fmt43(c.sumXY)+"</b>","<b>"+fmt43(c.sumX2)+"</b>"]);
    return lessonTable(["\\(x_i\\)","\\(y_i\\)","\\(x_i y_i\\)","\\(x_i^2\\)"],rows,true);
  }
  function shuffleCopy43(items,r){ const a=items.map(x=>typeof x==="object"?Object.assign({},x):x); shuffleInPlace(a,r); return a; }
  function makeEqOptions43(a,b,r){
    const vals=[eq43(a,b),eq43(b,a),eq43(-a,b),eq43(a,-b)];
    const uniq=[]; vals.forEach(v=>{if(!uniq.includes(v))uniq.push(v);});
    while(uniq.length<4) uniq.push(eq43(a+uniq.length,b));
    const opts=uniq.map(v=>"\\("+v+"\\)");
    shuffleInPlace(opts,r);
    return {options:opts,answer:"\\("+eq43(a,b)+"\\)"};
  }
  function plotSvg43(xs,ys,a,b,xLabel,yLabel,mode){
    let px=xs.slice(),py=ys.slice(),pa=a,pb=b,swap=false,verticalLine=false;
    if(mode==="reverse") pb=(Math.abs(b)<1e-12?1:-b);
    if(mode==="zero") pa=0;
    if(mode==="swap"){
      px=ys.slice(); py=xs.slice(); swap=true;
      const cc=calc43(px,py);
      if(Number.isFinite(cc.b)){pa=cc.a;pb=cc.b;}
      else {verticalLine=true;pa=0;pb=0;}
    }
    const pred=verticalLine?py.slice():px.map(x=>pa+pb*x);
    let xmin=Math.min.apply(null,px),xmax=Math.max.apply(null,px),ymin=Math.min.apply(null,py.concat(pred)),ymax=Math.max.apply(null,py.concat(pred));
    if(xmin===xmax){xmin-=1;xmax+=1;} if(ymin===ymax){ymin-=1;ymax+=1;}
    const xpad=(xmax-xmin)*0.14||1,ypad=(ymax-ymin)*0.18||1;
    xmin-=xpad;xmax+=xpad;ymin-=ypad;ymax+=ypad;
    const W=330,H=225,L=42,R=14,T=14,B=40;
    const sx=x=>L+(x-xmin)/(xmax-xmin)*(W-L-R);
    const sy=y=>H-B-(y-ymin)/(ymax-ymin)*(H-T-B);
    const x1=Math.min.apply(null,px),x2=Math.max.apply(null,px);
    const y1=verticalLine?Math.min.apply(null,py):pa+pb*x1;
    const y2=verticalLine?Math.max.apply(null,py):pa+pb*x2;
    const lineX1=verticalLine?sx(px[0]):sx(x1);
    const lineX2=verticalLine?sx(px[0]):sx(x2);
    const circles=px.map((x,i)=>`<circle cx="${sx(x).toFixed(2)}" cy="${sy(py[i]).toFixed(2)}" r="4.4" class="plot43-point"/>`).join("");
    const xAxisLabel=swap?(yLabel||"Y"):(xLabel||"X");
    const yAxisLabel=swap?(xLabel||"X"):(yLabel||"Y");
    return `<svg class="plot43-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="لوحة انتشار">
      <rect x="0" y="0" width="${W}" height="${H}" rx="14" class="plot43-bg"/>
      <line x1="${L}" y1="${H-B}" x2="${W-R}" y2="${H-B}" class="plot43-axis"/>
      <line x1="${L}" y1="${T}" x2="${L}" y2="${H-B}" class="plot43-axis"/>
      <line x1="${lineX1.toFixed(2)}" y1="${sy(y1).toFixed(2)}" x2="${lineX2.toFixed(2)}" y2="${sy(y2).toFixed(2)}" class="plot43-line"/>
      ${circles}
      <text x="${(L+W-R)/2}" y="${H-9}" class="plot43-label">${xAxisLabel}</text>
      <text x="14" y="${(T+H-B)/2}" transform="rotate(-90 14 ${(T+H-B)/2})" class="plot43-label">${yAxisLabel}</text>
    </svg>`;
  }
  function plotOptions43(xs,ys,a,b,xLabel,yLabel,r){
    const options=[
      {value:"الرسم المطابق للبيانات ومستقيم الانحدار",html:plotSvg43(xs,ys,a,b,xLabel,yLabel,"correct")},
      {value:"رسم بميل معاكس",html:plotSvg43(xs,ys,a,b,xLabel,yLabel,"reverse")},
      {value:"رسم بمقطع غير صحيح",html:plotSvg43(xs,ys,a,b,xLabel,yLabel,"zero")},
      {value:"رسم بعكس المحورين",html:plotSvg43(xs,ys,a,b,xLabel,yLabel,"swap")}
    ];
    shuffleInPlace(options,r);
    return options;
  }
  function partLabel43(text){ return String(text).replace(/<[^>]*>/g,""); }
  function mkBranch43(level,prompt,parts,answers,assistant,diagnosis){
    assistant=assistant||{}; diagnosis=diagnosis||{};
    (parts||[]).forEach(function(part){
      if(part.type==="num") part.type="number";
      const hints=diagnosis[part.key]||["راجع المطلوب وحدد القانون المناسب قبل إعادة المحاولة."];
      part.help=part.help||{};
      part.help.hint=Array.isArray(hints)?hints.slice():[hints];
      part.help.more=part.help.more||[];
      part.help.rule=part.help.rule||[];
      part.help.example=part.help.example||[];
      part.help.solution=part.help.solution||[];
    });
    return {
      level:level,
      prompt:prompt,
      parts:parts,
      answers:answers,
      assistant:assistant,
      diagnosis:diagnosis,
      solutionLines:(assistant.solution||[]).slice(),
      explain:(assistant.more||[]).slice(),
      formula:(assistant.rule||[]).slice()
    };
  }
  function genericRule43(){
    return [
      "\\(\\hat{Y}=a+bX\\)",
      "\\(b=r\\dfrac{S_y}{S_x}\\)",
      "\\(a=\\bar{y}-b\\bar{x}\\)",
      "\\(r^2\\times100\\%\\) تمثل نسبة التباين الكلي في \\(Y\\) التي يمكن تفسيرها بواسطة \\(X\\)."
    ];
  }

  const MCQ_POOL43=[
    {s:"يمثّل المعامل \\(b\\) في معادلة الانحدار:",options:["قيمة المتغير التابع عند \\(X=0\\)","متوسط قيم \\(Y\\)","معامل الارتباط","ميل خط الانحدار"],a:"ميل خط الانحدار",more:"ركّز على الحد المضروب في \\(X\\) في المعادلة \\(\\hat{Y}=a+bX\\).",rule:"المعامل \\(b\\) هو الميل، ويعبّر عن مقدار التغير المتوقع في \\(\\hat{Y}\\) عند زيادة \\(X\\) وحدة واحدة.",why:"لأن \\(b\\) هو معامل \\(X\\) ويحدد اتجاه المستقيم ومقدار تغيره."},
    {s:"يمثّل المعامل \\(a\\) في معادلة الانحدار:",options:["المقطع من المحور \\(Y\\)","الانحراف المعياري لـ \\(X\\)","معامل الارتباط","ميل خط الانحدار"],a:"المقطع من المحور \\(Y\\)",more:"تخيّل وضع \\(X=0\\) في المعادلة، ثم حدّد ما يتبقى من قيمة مقدرة.",rule:"المقطع \\(a\\) هو القيمة المقدرة لـ \\(Y\\) عندما \\(X=0\\)، ويحدد موضع قطع المستقيم للمحور \\(Y\\).",why:"عند التعويض بـ \\(X=0\\) تصبح \\(\\hat{Y}=a\\)."},
    {s:"يُفسّر ميل خط الانحدار على أنه:",options:["التغير النسبي في \\(Y\\)","متوسط الفروق بين القيم","مقدار التغير المتوقع في \\(Y\\) عند زيادة \\(X\\) وحدة واحدة","درجة قوة العلاقة فقط"],a:"مقدار التغير المتوقع في \\(Y\\) عند زيادة \\(X\\) وحدة واحدة",more:"فرّق بين مقدار التغير الذي يقيسه الميل وقوة العلاقة التي يقيسها معامل بيرسون.",rule:"الميل يحمل وحدات قياس ويصف التغير المتوقع في المتغير التابع لكل وحدة من المتغير المستقل.",why:"هذا هو التفسير المباشر لمعامل \\(X\\) في معادلة الانحدار."},
    {s:"إذا كان ميل خط الانحدار سالبًا، فإن العلاقة الخطية تكون:",options:["طردية","عكسية","ضعيفة بالضرورة","غير خطية"],a:"عكسية",more:"راقب اتجاه \\(\\hat{Y}\\) عندما تزداد \\(X\\) في معادلة ذات ميل سالب.",rule:"إذا \\(b<0\\) ينخفض التقدير لـ \\(Y\\) مع زيادة \\(X\\)، فتكون العلاقة الخطية عكسية.",why:"الإشارة السالبة تعني أن المستقيم يتناقص من اليسار إلى اليمين."},
    {s:"إذا كان معامل ارتباط بيرسون بين متغيرين يساوي صفرًا، فإن ميل خط الانحدار يكون:",options:["موجبًا","سالبًا","صفرًا","صغيرًا نسبيًا"],a:"صفرًا",more:"استخدم العلاقة المختصرة بين الميل ومعامل بيرسون والانحرافين المعياريين.",rule:"عندما يكون الانحرافان المعياريان موجبين، \\(b=r\\dfrac{S_y}{S_x}\\)، ولذلك إذا \\(r=0\\) فإن \\(b=0\\).",why:"ضرب الصفر في نسبة الانحرافين المعياريين يعطي ميلًا صفريًا."},
    {s:"تُحسب قيمة المقطع \\(a\\) عادةً باستخدام:",options:["المتوسطات الحسابية للمتغيرين","معامل الارتباط فقط","القيم المنعزلة","الانحرافات فقط"],a:"المتوسطات الحسابية للمتغيرين",more:"بعد حساب الميل، ابحث عن علاقة تربط المقطع بنقطة المتوسطين.",rule:"\\(a=\\bar{y}-b\\bar{x}\\).",why:"يمر مستقيم الانحدار بالنقطة \\((\\bar{x},\\bar{y})\\)، ومنها نحصل على المقطع."},
    {s:"تاريخيًا، يعود مصطلح «الانحدار» إلى أعمال:",options:["كارل بيرسون","فرانسيس غالتون","رونالد فيشر","أدولف كيتليه"],a:"فرانسيس غالتون",more:"ارتبط المصطلح تاريخيًا بملاحظة اقتراب صفات الأبناء من المتوسط.",rule:"نشأ تعبير «الانحدار نحو المتوسط» في أعمال فرانسيس غالتون.",why:"غالتون هو الذي استخدم الفكرة في دراسات الصفات الوراثية."},
    {s:"أي العبارات التالية صحيحة؟",options:["الانحدار لا يعتمد على البيانات","الانحدار لا يصلح لتقدير قيمة للمتغير التابع","الانحدار الخطي البسيط يقيس الارتباط فقط","الانحدار الخطي يحوّل العلاقة إلى نموذج"],a:"الانحدار الخطي يحوّل العلاقة إلى نموذج",more:"قارن بين وظيفة معامل الارتباط ووظيفة معادلة الانحدار.",rule:"معامل بيرسون يصف القوة والاتجاه، بينما الانحدار يبني نموذجًا خطيًا للتفسير والتقدير.",why:"الانحدار يعبّر عن العلاقة بمعادلة يمكن استخدامها لتقدير قيم المتغير التابع."},
    {s:"يكون التقدير باستخدام نموذج الانحدار الخطي البسيط أكثر موثوقية عندما:",options:["تكون العلاقة خطية قوية","تكون البيانات قليلة","تكون الوحدات مختلفة","يكون التشتت كبيرًا"],a:"تكون العلاقة خطية قوية",more:"فكّر في مدى اقتراب النقاط من الاتجاه الخطي العام.",rule:"كلما اقتربت النقاط من خط مستقيم وازدادت قوة العلاقة الخطية، كان التقدير أكثر موثوقية.",why:"العلاقة الخطية القوية تقلل تشتت النقاط حول مستقيم الانحدار."},
    {s:"يُستخدم الانحدار الخطي البسيط أساسًا من أجل:",options:["قياس تشتت البيانات","اختبار استقلال المتغيرات","وصف العلاقة الخطية وتقدير قيم أحد المتغيرين","مقارنة متوسطات عينتين"],a:"وصف العلاقة الخطية وتقدير قيم أحد المتغيرين",more:"ابحث عن الغرض الذي يجمع بين تمثيل العلاقة واستخدامها في إيجاد قيمة مقدرة.",rule:"الانحدار الخطي البسيط يمثل العلاقة بين متغيرين كميين بخط مستقيم ويستخدم لتقدير \\(Y\\) من \\(X\\).",why:"هذا هو الهدف الرئيس لنموذج \\(\\hat{Y}=a+bX\\)."}
  ];

  const TF_POOL43=[
    {s:"يستخدم خط الانحدار البسيط لتقدير قيم المتغير التابع اعتمادًا على قيم المتغير المستقل.",a:"صح",concept:"وظيفة المعادلة هي تقدير \\(Y\\) عند قيمة معلومة من \\(X\\)."},
    {s:"يمثل ميل خط الانحدار مقدار التغير المتوقع في \\(Y\\) عند تغير \\(X\\) وحدة واحدة.",a:"صح",concept:"الميل هو معدل التغير المتوقع في القيمة المقدرة للمتغير التابع."},
    {s:"خط الانحدار الخطي البسيط يمر بجميع نقاط لوحة الانتشار.",a:"خطأ",concept:"المستقيم يمثل الاتجاه المتوسط، ولا يلزم أن يمر بكل نقطة."},
    {s:"إشارة ميل خط الانحدار تتفق دائمًا مع إشارة معامل ارتباط بيرسون بين المتغيرين.",a:"صح",concept:"في الانحدار الخطي البسيط تكون \\(b=rS_y/S_x\\)، ونسبة الانحرافين موجبة."},
    {s:"يعتمد حساب ميل خط الانحدار على انحرافات قيم كل متغير عن متوسطه.",a:"صح",concept:"إحدى صيغ الميل تعتمد على مجموع حاصل ضرب الانحرافات ومجموع مربعات انحرافات \\(X\\)."},
    {s:"يمكن النظر إلى خط الانحدار الخطي البسيط على أنه أفضل تمثيل خطي لاتجاه النقاط في لوحة الانتشار.",a:"صح",concept:"الغرض منه تمثيل الاتجاه العام بأفضل خط مستقيم."},
    {s:"لا يتأثر ميل خط الانحدار بوحدات القياس المستخدمة للمتغيرين.",a:"خطأ",concept:"الميل يحمل وحدات قياس، ولذلك يتغير عند تغيير وحدات \\(X\\) أو \\(Y\\)."},
    {s:"إذا كان معامل ارتباط بيرسون يساوي صفرًا، فإن ميل خط الانحدار يكون صفرًا أيضًا.",a:"صح",concept:"عند توافر انحرافين معياريين موجبين، تؤدي \\(r=0\\) إلى \\(b=0\\)."},
    {s:"إذا ضُربت جميع قيم المتغير المستقل في ثابت موجب، فإن ميل خط الانحدار يتغير بينما تبقى إشارته كما هي.",a:"صح",concept:"تقسيم الميل على ثابت موجب يغير مقداره ولا يغير إشارته."},
    {s:"يُحسب مقطع خط الانحدار بسهولة باستخدام المتوسطات الحسابية للمتغيرين بعد إيجاد الميل.",a:"صح",concept:"العلاقة المستخدمة هي \\(a=\\bar{y}-b\\bar{x}\\)."}
  ];

  const FILL_POOL43=[
    {stem:"يُسمّى المتغير الذي يُستخدم لتقدير قيم متغير آخر في نموذج الانحدار الخطي ____، بينما يسمى المتغير الذي يتم تقدير قيمه ____.",options:["المتغير المستقل / المتغير التابع","المتغير التابع / المتغير المستقل","المتغير الوصفي / المتغير الاسمي","المتغير العشوائي / المتغير الثابت"],a:"المتغير المستقل / المتغير التابع",concept:"تبدأ المعادلة من قيمة معلومة لـ \\(X\\) لتقدير \\(Y\\)."},
    {stem:"إذا كانت العلاقة بين المتغيرين طردية قوية، فإن قيمة معامل الارتباط تكون ____ ويكون ميل خط الانحدار ____.",options:["سالبة / سالبًا","موجبة / موجبًا","صفرية / صفرًا","غير معرفة / سالبًا"],a:"موجبة / موجبًا",concept:"الطردية تعني الإشارة الموجبة لكل من \\(r\\) و\\(b\\)."},
    {stem:"إذا كان معامل ارتباط بيرسون بين متغيرين يساوي صفرًا، فإن ميل خط الانحدار يساوي ____.",options:["واحدًا","صفرًا","قيمة سالبة","قيمة موجبة صغيرة"],a:"صفرًا",concept:"استخدم \\(b=rS_y/S_x\\)."},
    {stem:"تمثل القيمة \\(\\hat{Y}\\) في نموذج الانحدار الخطي ____ للمتغير التابع عند قيمة معينة من المتغير المستقل.",options:["القيمة المقدرة","القيمة الحقيقية دائمًا","الانحراف المعياري","المتوسط الحسابي"],a:"القيمة المقدرة",concept:"الرمز ذو القبعة يميّز القيمة الناتجة من النموذج عن القيمة الفعلية."},
    {stem:"تعتمد إشارة ميل خط الانحدار على إشارة معامل ارتباط ____ بين المتغيرين.",options:["سبيرمان","بيرسون","التحديد","الالتواء"],a:"بيرسون",concept:"الدرس يبني الانحدار الخطي البسيط على الارتباط الخطي لبيرسون."},
    {stem:"يعتمد حساب ميل خط الانحدار في صيغته الكاملة على مجموع حاصل ضرب ____ المتغيرين عن متوسطيهما.",options:["انحرافات قيم","رتب","وحدات قياس","فروق المتوسطات"],a:"انحرافات قيم",concept:"البسط هو \\(\\sum(x_i-\\bar{x})(y_i-\\bar{y})\\)."},
    {stem:"يُستخدم الانحدار الخطي البسيط لوصف العلاقة بين متغيرين ____ من خلال تمثيل هذه العلاقة بـ ____.",options:["كميين / خط مستقيم","رتبيين / منحنى","اسميين / جدول تكراري","نوعيين / مخطط دائري"],a:"كميين / خط مستقيم",concept:"النموذج الخطي البسيط يتعامل مع متغيرين كميين ويعبّر عن الاتجاه العام بخط مستقيم."},
    {stem:"يتغير مقدار ميل خط الانحدار بتغير ____ القياس للمتغيرين، بينما لا تتغير ____ العلاقة الخطية بينهما.",options:["وحدات / قوة","قوة / وحدات","رتب / إشارة","متوسطات / وحدات"],a:"وحدات / قوة",concept:"الميل يحمل وحدات، أما قوة العلاقة فتقاس بمعامل بيرسون عديم الوحدة."},
    {stem:"يُحسب مقطع خط الانحدار \\(a\\) عادةً باستخدام ____ الحسابية للمتغيرين المستقل والتابع.",options:["الرتب","المتوسطات","الدرجات المعيارية","الانحرافات"],a:"المتوسطات",concept:"استخدم \\(a=\\bar{y}-b\\bar{x}\\)."},
    {stem:"يُحسب ميل خط الانحدار في إحدى صِيَغه المختصرة باستخدام العلاقة ____.",options:["\\(b=r\\dfrac{S_y}{S_x}\\)","\\(a=r\\dfrac{S_x}{S_y}\\)","\\(r^2=a+b\\)","\\(b=x+y\\)"],a:"\\(b=r\\dfrac{S_y}{S_x}\\)",concept:"في انحدار \\(Y\\) على \\(X\\)، يكون انحراف \\(Y\\) في البسط وانحراف \\(X\\) في المقام."}
  ];

  window.buildStat43Templates=function(){
    return [
      {
        id:"q1_regression_concepts",icon:"①",title:"اختبار ذاتي — مفاهيم الانحدار الخطي البسيط",
        gen:function(variant){
          const r=seededRand("q1_regression_concepts|"+variant),items=shuffleCopy43(MCQ_POOL43,r).slice(0,4);
          const parts=[],answers={},diagnosis={},more=[],rule=[],example=[],solution=[];
          items.forEach((it,i)=>{
            const key="mcq"+(i+1);
            parts.push({type:"mcq",key,label:(i+1)+") "+it.s,options:it.options}); answers[key]=it.a;
            diagnosis[key]=["حدّد المفهوم الذي يسأل عنه البند ثم قارنه بعناصر المعادلة \\(\\hat{Y}=a+bX\\).",it.more];
            more.push("<div class='assistant-subhead43'>البند "+(i+1)+"</div>",it.more);
            rule.push("<div class='assistant-subhead43'>قاعدة البند "+(i+1)+"</div>",it.rule);
            example.push("<div class='assistant-subhead43'>مثال مرتبط بالبند "+(i+1)+"</div>","إذا كانت المعادلة \\(\\hat{Y}=8+3X\\)، فحدّد وظيفة العنصر الذي يناقشه البند نفسه قبل مقارنة البدائل.");
            solution.push("<div class='assistant-subhead43'>البند "+(i+1)+"</div>","الإجابة الصحيحة: <b>"+it.a+"</b>.",it.why);
          });
          return {branches:[mkBranch43("متوسط","اختر الإجابة الصحيحة لكل بند من البنود الظاهرة:",parts,answers,{more,rule,example,solution},diagnosis)]};
        }
      },
      {
        id:"q2_regression_true_false",icon:"②",title:"تمارين 4.3 — صح أم خطأ",
        gen:function(variant){
          const r=seededRand("q2_regression_true_false|"+variant),items=shuffleCopy43(TF_POOL43,r).slice(0,5);
          const parts=[],answers={},diagnosis={},more=[],rule=[],example=[],solution=[];
          items.forEach((it,i)=>{
            const key="tf"+(i+1); parts.push({type:"mcq",key,label:(i+1)+") "+it.s,options:["صح","خطأ"]}); answers[key]=it.a;
            diagnosis[key]=["لا تعتمد على كلمة واحدة في العبارة؛ قارن العبارة كاملة بالتعريف أو القانون.",it.concept];
            more.push("<div class='assistant-subhead43'>العبارة "+(i+1)+"</div>",it.concept);
            rule.push("<div class='assistant-subhead43'>قاعدة العبارة "+(i+1)+"</div>",it.concept);
            example.push("<div class='assistant-subhead43'>مثال مشابه للعبارة "+(i+1)+"</div>","طبّق الفكرة نفسها على معادلة \\(\\hat{Y}=15-2X\\)، ثم حدّد الحكم قبل قراءة الحل.");
            solution.push("<div class='assistant-subhead43'>العبارة "+(i+1)+"</div>","الحكم الصحيح: <b>"+it.a+"</b>.",it.concept);
          });
          return {branches:[mkBranch43("متوسط","حدّد صحة كل عبارة:",parts,answers,{more,rule,example,solution},diagnosis)]};
        }
      },
      {
        id:"q3_regression_completion",icon:"③",title:"تمارين 4.3 — أكمل العبارات",
        gen:function(variant){
          const r=seededRand("q3_regression_completion|"+variant),items=shuffleCopy43(FILL_POOL43,r).slice(0,5);
          const parts=[],answers={},diagnosis={},more=[],rule=[],example=[],solution=[];
          items.forEach((it,i)=>{
            const key="fill"+(i+1); parts.push({type:"mcq",key,label:(i+1)+") "+it.stem,options:it.options}); answers[key]=it.a;
            diagnosis[key]=["اقرأ الجزأين المحيطين بالفراغ معًا حتى تحافظ على ترتيب المصطلحات.",it.concept];
            more.push("<div class='assistant-subhead43'>العبارة "+(i+1)+"</div>",it.concept);
            rule.push("<div class='assistant-subhead43'>قاعدة العبارة "+(i+1)+"</div>",it.concept);
            example.push("<div class='assistant-subhead43'>مثال مشابه للعبارة "+(i+1)+"</div>","كوّن عبارة جديدة مستخدمًا معادلة \\(\\hat{Y}=4+1.5X\\)، ثم حدّد المصطلح أو العلاقة المناسبة للفراغ.");
            solution.push("<div class='assistant-subhead43'>العبارة "+(i+1)+"</div>","الإكمال الصحيح: <b>"+it.a+"</b>.",it.concept);
          });
          return {branches:[mkBranch43("متوسط","اختر الإكمال المناسب لكل عبارة:",parts,answers,{more,rule,example,solution},diagnosis)]};
        }
      },
      {
        id:"q4_summary_statistics",icon:"④",title:"حساب الميل والمقطع ومعادلة الانحدار والتقدير",
        gen:function(variant){
          const r=seededRand("q4_summary_statistics|"+variant);
          const cases=[
            {x:"ساعات التدريب",y:"درجة الأداء",xbar:4,ybar:18,sx:2,sy:4,r:0.75,askX:6},
            {x:"عدد الغيابات",y:"درجة الاختبار",xbar:5,ybar:70,sx:2,sy:8,r:-0.5,askX:7},
            {x:"عدد التمارين المحلولة",y:"درجة المهارة",xbar:3,ybar:25,sx:1.5,sy:6,r:0.8,askX:5}
          ];
          const c=cases[randInt(r,0,cases.length-1)],b=c.r*c.sy/c.sx,a=c.ybar-b*c.xbar,yhat=a+b*c.askX,r2=c.r*c.r;
          const eqs=makeEqOptions43(a,b,r),interp="يمكن تفسير "+pct43(r2,1)+" من التباين الكلي في "+c.y+" بواسطة "+c.x+" وفق النموذج الخطي.";
          const table=lessonTable(["الإحصاء","القيمة"],[["\\(\\bar{x}\\)",fmt43(c.xbar)],["\\(\\bar{y}\\)",fmt43(c.ybar)],["\\(S_x\\)",fmt43(c.sx)],["\\(S_y\\)",fmt43(c.sy)],["\\(r\\)",fmt43(c.r)]],true);
          const parts=[
            {type:"num",key:"b",label:"احسب معامل الانحدار \\(b\\):",placeholder:"أدخل قيمة الميل"},
            {type:"num",key:"a",label:"احسب المقطع \\(a\\):",placeholder:"أدخل قيمة المقطع"},
            {type:"mcq",key:"eq",label:"اختر معادلة مستقيم انحدار \\(Y\\) على \\(X\\):",options:eqs.options},
            {type:"num",key:"yhat",label:"قدّر \\(\\hat{Y}\\) عندما \\(X="+fmt43(c.askX)+"\\):",placeholder:"أدخل القيمة المقدرة"},
            {type:"num",key:"r2",label:"احسب معامل التحديد \\(r^2\\):",placeholder:"أدخل قيمة معامل التحديد"},
            {type:"mcq",key:"interp",label:"اختر التفسير الصحيح لمعامل التحديد:",options:[interp,"تزداد "+c.y+" بنسبة "+pct43(r2,1)+" كلما زادت "+c.x+" وحدة واحدة.","تمثل "+pct43(r2,1)+" قيمة ميل خط الانحدار.","يمكن تفسير "+pct43(1-r2,1)+" من تباين "+c.x+" بواسطة "+c.y+"."]}
          ];
          const answers={b,a,eq:eqs.answer,yhat,r2,interp};
          const diagnosis={
            b:["استخدم \\(b=r\\dfrac{S_y}{S_x}\\)، وضع \\(S_y\\) في البسط و\\(S_x\\) في المقام.","لا تقرّب قبل إنهاء التعويض."],
            a:["استخدم \\(a=\\bar{y}-b\\bar{x}\\).","ابدأ بمتوسط المتغير التابع ثم اطرح حاصل ضرب الميل في متوسط المتغير المستقل."],
            eq:["ضع المقطع حدًا ثابتًا، والميل معاملًا لـ \\(X\\).","تحقق من إشارة الميل."],
            yhat:["عوّض قيمة \\(X\\) في المعادلة النهائية.","نفّذ الضرب قبل الجمع أو الطرح."],
            r2:["معامل التحديد هو مربع معامل بيرسون، وليس مربع الميل."],
            interp:["التفسير يتعلق بنسبة التباين الكلي في المتغير التابع التي يفسرها المتغير المستقل."]
          };
          const ex={xbar:6,ybar:30,sx:2,sy:5,r:0.8,askX:8}; ex.b=ex.r*ex.sy/ex.sx; ex.a=ex.ybar-ex.b*ex.xbar; ex.yhat=ex.a+ex.b*ex.askX;
          const assistant={
            more:["<div class='assistant-subhead43'>1. الميل</div>","عوّض القيم الظاهرة في \\(b="+fmt43(c.r)+"\\times\\dfrac{"+fmt43(c.sy)+"}{"+fmt43(c.sx)+"}\\) ثم احسب دون تبديل البسط والمقام.","<div class='assistant-subhead43'>2. المقطع</div>","بعد الحصول على الميل استخدم \\(a="+fmt43(c.ybar)+"-b("+fmt43(c.xbar)+")\\).","<div class='assistant-subhead43'>3. التقدير</div>","اكتب المعادلة ثم عوّض \\(X="+fmt43(c.askX)+"\\).","<div class='assistant-subhead43'>4. معامل التحديد</div>","ربّع \\(r="+fmt43(c.r)+"\\)، ثم حوّل الناتج إلى نسبة مئوية عند التفسير."],
            rule:genericRule43(),
            example:["<div class='assistant-subhead43'>مثال مشابه محلول</div>","إذا كان \\(\\bar{x}=6,\\bar{y}=30,S_x=2,S_y=5,r=0.8\\)، فإن \\(b=0.8\\times(5/2)=2\\)، ثم \\(a=30-2(6)=18\\)، فتكون \\(\\hat{Y}=18+2X\\)، وعند \\(X=8\\) تكون القيمة المقدرة \\(34\\)."],
            solution:["<div class='assistant-subhead43'>الحل الكامل</div>","\\(b="+fmt43(c.r)+"\\dfrac{"+fmt43(c.sy)+"}{"+fmt43(c.sx)+"}="+fmt43(b)+"\\)","\\(a="+fmt43(c.ybar)+"-("+fmt43(b)+")("+fmt43(c.xbar)+")="+fmt43(a)+"\\)","معادلة الانحدار: "+eqHtml43(a,b),"عند \\(X="+fmt43(c.askX)+"\\): \\(\\hat{Y}="+fmt43(yhat)+"\\).","\\(r^2=("+fmt43(c.r)+")^2="+fmt43(r2)+"\\)، أي "+pct43(r2,1)+".",interp]
          };
          return {branches:[mkBranch43("متقدم","يمثل \\(X\\) <b>"+c.x+"</b> ويمثل \\(Y\\) <b>"+c.y+"</b>. استخدم الإحصاءات الآتية لإكمال الفروع:"+table,parts,answers,assistant,diagnosis)]};
        }
      },
      {
        id:"q5_sums_formula",icon:"⑤",title:"معادلة مستقيم الانحدار باستخدام صيغة المجاميع",
        gen:function(variant){
          const r=seededRand("q5_sums_formula|"+variant);
          const cases=[
            {xs:[35,50,75,80,100,110],ys:[10,15,12,18,16,19],askX:90,x:"سرعة القراءة",y:"درجة الاستيعاب"},
            {xs:[1,2,3,4,5],ys:[3,5,4,8,10],askX:6,x:"ساعات التدريب",y:"درجة الأداء"},
            {xs:[2,4,6,8,10],ys:[20,18,15,13,9],askX:7,x:"عدد الغيابات",y:"درجة الاختبار"}
          ];
          const d=cases[randInt(r,0,cases.length-1)],c=calc43(d.xs,d.ys),eqs=makeEqOptions43(c.a,c.b,r),yhat=c.a+c.b*d.askX;
          const slopeText=(c.b>=0?"كل زيادة وحدة واحدة في "+d.x+" تقابل زيادة تقديرية في "+d.y+" بمقدار "+fmt43(Math.abs(c.b),3)+".":"كل زيادة وحدة واحدة في "+d.x+" تقابل انخفاضًا تقديريًا في "+d.y+" بمقدار "+fmt43(Math.abs(c.b),3)+".");
          const parts=[
            {type:"num",key:"xbar",label:"احسب \\(\\bar{x}\\):",placeholder:"أدخل متوسط X"},
            {type:"num",key:"ybar",label:"احسب \\(\\bar{y}\\):",placeholder:"أدخل متوسط Y"},
            {type:"num",key:"b",label:"احسب \\(b\\) باستخدام الصيغة [4-6]:",placeholder:"أدخل قيمة الميل"},
            {type:"num",key:"a",label:"احسب المقطع \\(a\\):",placeholder:"أدخل قيمة المقطع"},
            {type:"mcq",key:"eq",label:"اختر معادلة الانحدار:",options:eqs.options},
            {type:"num",key:"yhat",label:"قدّر \\(\\hat{Y}\\) عند \\(X="+fmt43(d.askX)+"\\):",placeholder:"أدخل القيمة المقدرة"},
            {type:"mcq",key:"slope",label:"اختر التفسير الصحيح للميل:",options:[slopeText,"كل زيادة وحدة واحدة في "+d.y+" تسبب تغير "+d.x+" بالمقدار نفسه.","المقطع هو الذي يحدد مقدار التغير لكل وحدة.","قيمة الميل تمثل قوة الارتباط فقط."]}
          ];
          const answers={xbar:c.xbar,ybar:c.ybar,b:c.b,a:c.a,eq:eqs.answer,yhat,slope:slopeText};
          const diagnosis={
            xbar:["اقسم \\(\\sum x_i\\) على \\(n\\)."],ybar:["اقسم \\(\\sum y_i\\) على \\(n\\)."],
            b:["قسّم حساب الصيغة [4-6] إلى بسط ومقام.","فرّق بين \\(\\sum x_i^2\\) و\\((\\sum x_i)^2\\)."],
            a:["استخدم \\(a=\\bar{y}-b\\bar{x}\\) بعد حساب الميل."],eq:["المقطع ثابت والميل معامل \\(X\\)."],
            yhat:["عوّض قيمة \\(X\\) المطلوبة في المعادلة النهائية."],slope:["فسّر الميل بوصفه تغيرًا في القيمة المقدرة لـ \\(Y\\) عند زيادة \\(X\\) وحدة واحدة."]
          };
          const ex=calc43([1,2,3,4,5],[8,7,5,4,1]);
          const assistant={
            more:["<div class='assistant-subhead43'>المجاميع المعطاة</div>",sumsTable43(c),"<div class='assistant-subhead43'>الميل</div>","عوّض في \\(b=\\dfrac{"+fmt43(c.n)+"("+fmt43(c.sumXY)+")-("+fmt43(c.sumX)+")("+fmt43(c.sumY)+")}{"+fmt43(c.n)+"("+fmt43(c.sumX2)+")-("+fmt43(c.sumX)+")^2}\\).","احسب البسط والمقام كلًا على حدة، ثم انتقل إلى المقطع والمعادلة."],
            rule:["\\(b=\\dfrac{n\\sum x_i y_i-(\\sum x_i)(\\sum y_i)}{n\\sum x_i^2-(\\sum x_i)^2}\\)","\\(\\bar{x}=\\dfrac{\\sum x_i}{n},\\quad \\bar{y}=\\dfrac{\\sum y_i}{n}\\)","\\(a=\\bar{y}-b\\bar{x}\\)","\\(\\hat{Y}=a+bX\\)"],
            example:["<div class='assistant-subhead43'>مثال مشابه محلول</div>",dataTable43([1,2,3,4,5],[8,7,5,4,1]),"تنتج الصيغة [4-6] \\(b=-1.7\\)، ثم \\(a=10.1\\)، فتكون \\(\\hat{Y}=10.1-1.7X\\)."],
            solution:["<div class='assistant-subhead43'>جدول المجاميع</div>",sumsTable43(c),"\\(\\bar{x}="+fmt43(c.xbar)+",\\quad \\bar{y}="+fmt43(c.ybar)+"\\)","\\(b=\\dfrac{"+fmt43(c.n*c.sumXY-c.sumX*c.sumY)+"}{"+fmt43(c.n*c.sumX2-c.sumX*c.sumX)+"}="+fmt43(c.b)+"\\)","\\(a="+fmt43(c.ybar)+"-("+fmt43(c.b)+")("+fmt43(c.xbar)+")="+fmt43(c.a)+"\\)","معادلة الانحدار: "+eqHtml43(c.a,c.b),"عند \\(X="+fmt43(d.askX)+"\\): \\(\\hat{Y}="+fmt43(yhat)+"\\).",slopeText]
          };
          return {branches:[mkBranch43("متقدم","لدراسة العلاقة بين <b>"+d.x+"</b> و<b>"+d.y+"</b> أعطيت المجاميع الآتية:"+sumsTable43(c),parts,answers,assistant,diagnosis)]};
        }
      },
      {
        id:"q6_ready_equation",icon:"⑥",title:"التقدير والتفسير من معادلة انحدار جاهزة",
        gen:function(variant){
          const r=seededRand("q6_ready_equation|"+variant);
          const cases=[
            {x:"ساعات التدريب",y:"درجة الأداء",a:12.5,b:1.8,askX:6,pointX:8},
            {x:"عدد الغيابات",y:"درجة الاختبار",a:85,b:-2.4,askX:10,pointX:5},
            {x:"عدد التمارين المحلولة",y:"درجة المهارة",a:48,b:3.25,askX:8,pointX:4}
          ];
          const c=cases[randInt(r,0,cases.length-1)],yhat=c.a+c.b*c.askX,onLine=r()>0.5,pointY=c.a+c.b*c.pointX+(onLine?0:(c.b>=0?2:-2));
          const slopeText=(c.b>=0?"كل زيادة وحدة واحدة في "+c.x+" تقابل زيادة تقديرية في "+c.y+" بمقدار "+fmt43(Math.abs(c.b))+".":"كل زيادة وحدة واحدة في "+c.x+" تقابل انخفاضًا تقديريًا في "+c.y+" بمقدار "+fmt43(Math.abs(c.b))+".");
          const direction=c.b>0?"طردية":"عكسية";
          const intercept="عندما تكون "+c.x+" مساوية للصفر، تكون القيمة المقدرة لـ "+c.y+" مساوية لـ "+fmt43(c.a)+"، إذا كان الصفر ذا معنى في السياق.";
          const pointAns=onLine?"نعم؛ لأن التعويض بإحداثي X يعطي إحداثي Y نفسه.":"لا؛ لأن التعويض بإحداثي X لا يعطي إحداثي Y المعطى.";
          const parts=[
            {type:"num",key:"yhat",label:"قدّر \\(\\hat{Y}\\) عند \\(X="+fmt43(c.askX)+"\\):",placeholder:"أدخل القيمة المقدرة"},
            {type:"mcq",key:"slope",label:"فسّر الميل في سياق المتغيرين:",options:[slopeText,"يمثل الميل قيمة "+c.y+" عندما "+c.x+" تساوي صفرًا.","يمثل الميل قوة العلاقة الخطية فقط.","كل زيادة في المتغير التابع تسبب تغير المتغير المستقل."]},
            {type:"mcq",key:"direction",label:"حدّد اتجاه العلاقة الخطية:",options:["طردية","عكسية","لا يوجد اتجاه","لا يمكن تحديده من المعادلة"]},
            {type:"mcq",key:"intercept",label:"اختر التفسير الأدق للمقطع:",options:[intercept,"يمثل المقطع مقدار تغير "+c.y+" لكل وحدة من "+c.x+".","يمثل المقطع معامل التحديد.","يمثل المقطع قوة العلاقة الخطية."]},
            {type:"mcq",key:"point",label:"هل تقع النقطة \\(("+fmt43(c.pointX)+","+fmt43(pointY)+")\\) على مستقيم الانحدار؟",options:["نعم؛ لأن التعويض بإحداثي X يعطي إحداثي Y نفسه.","لا؛ لأن التعويض بإحداثي X لا يعطي إحداثي Y المعطى."]}
          ];
          const answers={yhat,slope:slopeText,direction,intercept,point:pointAns};
          const diagnosis={
            yhat:["عوّض القيمة المطلوبة مكان \\(X\\) ونفّذ الضرب قبل الجمع."],slope:["اربط الميل بوحدة "+c.x+" وبالتغير في القيمة المقدرة لـ "+c.y+"."],
            direction:["إشارة الميل موجبة تعني طردية، والسالبة تعني عكسية."],intercept:["المقطع هو القيمة المقدرة عندما \\(X=0\\)، مع الانتباه إلى منطقية الصفر في السياق."],
            point:["عوّض إحداثي \\(X\\) في المعادلة وقارن الناتج بإحداثي \\(Y\\) المعطى."]
          };
          const assistant={
            more:["<div class='assistant-subhead43'>التقدير</div>","عوّض \\(X="+fmt43(c.askX)+"\\) في \\(\\hat{Y}="+fmt43(c.a)+(c.b>=0?"+":"")+fmt43(c.b)+"X\\).","<div class='assistant-subhead43'>قراءة المعاملات</div>","الإشارة تحدد اتجاه العلاقة، ومقدار الميل يصف التغير المتوقع لكل وحدة، والمقطع يصف التقدير عند \\(X=0\\).","<div class='assistant-subhead43'>فحص النقطة</div>","احسب \\(\\hat{Y}\\) عند \\(X="+fmt43(c.pointX)+"\\) ثم قارنه بالقيمة \\(Y="+fmt43(pointY)+"\\)."],
            rule:["\\(\\hat{Y}=a+bX\\)","إذا \\(b>0\\) فالعلاقة طردية، وإذا \\(b<0\\) فالعلاقة عكسية.","تقع النقطة \\((x_0,y_0)\\) على المستقيم إذا كان \\(y_0=a+bx_0\\)."],
            example:["<div class='assistant-subhead43'>مثال مشابه محلول</div>","في النموذج \\(\\hat{Y}=20-3X\\): عند \\(X=4\\) تكون \\(\\hat{Y}=8\\)، والميل يشير إلى انخفاض تقديري مقداره 3 وحدات في \\(Y\\) لكل زيادة وحدة واحدة في \\(X\\)، والنقطة \\((2,14)\\) تقع على المستقيم."],
            solution:["<div class='assistant-subhead43'>الحل الكامل</div>","\\(\\hat{Y}="+fmt43(c.a)+(c.b>=0?"+":"")+fmt43(c.b)+"("+fmt43(c.askX)+")="+fmt43(yhat)+"\\)",slopeText,"اتجاه العلاقة: <b>"+direction+"</b>.",intercept,"عند \\(X="+fmt43(c.pointX)+"\\) يعطي النموذج \\(\\hat{Y}="+fmt43(c.a+c.b*c.pointX)+"\\). لذلك: <b>"+pointAns+"</b>"]
          };
          return {branches:[mkBranch43("متقدم","نموذج الانحدار بين <b>"+c.x+"</b> و<b>"+c.y+"</b> هو: "+eqHtml43(c.a,c.b)+".",parts,answers,assistant,diagnosis)]};
        }
      },
      {
        id:"q7_constant_y",icon:"⑦",title:"حالة خاصة — ثبات قيم المتغير التابع Y",
        gen:function(variant){
          const r=seededRand("q7_constant_y|"+variant),pool=[1,2,3,4,5,6,7,8,9,10]; shuffleInPlace(pool,r);
          const xs=pool.slice(0,5),yConst=randInt(r,1,9),ys=Array(5).fill(yConst),c=calc43(xs,ys),plotOpts=plotOptions43(xs,ys,yConst,0,"X","Y",r);
          const eqAnswer="\\(\\hat{Y}="+fmt43(yConst)+"\\)";
          const parts=[
            {type:"num",key:"xbar",label:"احسب \\(\\bar{x}\\):",placeholder:"أدخل متوسط X"},
            {type:"num",key:"ybar",label:"احسب \\(\\bar{y}\\):",placeholder:"أدخل متوسط Y"},
            {type:"num",key:"sy",label:"احسب \\(S_y\\):",placeholder:"أدخل الانحراف المعياري لـ Y"},
            {type:"mcq",key:"rstatus",label:"حدّد حالة معامل ارتباط بيرسون \\(r\\):",options:["\\(r=0\\)","\\(r=1\\)","\\(r=-1\\)","\\(r\\) غير معرّف؛ لأن \\(S_y=0\\)"]},
            {type:"num",key:"b",label:"احسب الميل \\(b\\) باستخدام صيغة المجاميع أو الانحرافات:",placeholder:"أدخل قيمة الميل"},
            {type:"mcq",key:"shortFormula",label:"هل يمكن استخدام \\(b=r\\dfrac{S_y}{S_x}\\)؟",options:["نعم؛ وتعطي ميلًا صفريًا مباشرة.","لا؛ لأن معامل بيرسون غير معرّف.","لا؛ لأن عدد المشاهدات خمسة.","نعم؛ بشرط أن تكون قيم Y سالبة."]},
            {type:"num",key:"a",label:"احسب المقطع \\(a\\):",placeholder:"أدخل قيمة المقطع"},
            {type:"mcq",key:"eq",label:"اختر معادلة الانحدار:",options:[eqAnswer,"\\(\\hat{Y}=X+"+fmt43(yConst)+"\\)","\\(\\hat{Y}="+fmt43(yConst)+"X\\)","\\(\\hat{Y}=0\\)"]},
            {type:"mcq",key:"plot",label:"اختر لوحة الانتشار ومستقيم الانحدار الصحيحين:",options:plotOpts,htmlOptions:true,answerDisplay:"الرسم الأفقي الذي تمر عليه جميع النقاط"},
            {type:"mcq",key:"useful",label:"هل المعادلة مجدية في تفسير تغير Y؟",options:["نعم؛ لأنها تفسر تغيرًا واضحًا في Y.","لا؛ لأن Y ثابتة ولا يوجد تباين يفسره النموذج.","نعم؛ لأن المقطع موجب.","لا؛ لأن عدد قيم X قليل فقط."]}
          ];
          const answers={xbar:c.xbar,ybar:yConst,sy:0,rstatus:"\\(r\\) غير معرّف؛ لأن \\(S_y=0\\)",b:0,shortFormula:"لا؛ لأن معامل بيرسون غير معرّف.",a:yConst,eq:eqAnswer,plot:"الرسم المطابق للبيانات ومستقيم الانحدار",useful:"لا؛ لأن Y ثابتة ولا يوجد تباين يفسره النموذج."};
          const diagnosis={
            xbar:["اجمع قيم \\(X\\) الظاهرة ثم اقسم على خمس."],ybar:["جميع قيم \\(Y\\) متساوية، لذا متوسطها يساوي القيمة الثابتة نفسها."],sy:["احسب انحراف كل قيمة \\(Y\\) عن متوسطها؛ جميع الانحرافات تساوي صفرًا."],
            rstatus:["فرّق بين معامل ارتباط معرف وقيمته صفر، وبين معامل لا يمكن حسابه لأن أحد المتغيرين لا يتشتت."],b:["استخدم صيغة الانحرافات أو المجاميع؛ بسط الميل يساوي صفرًا ومقامه موجب لأن قيم X مختلفة."],
            shortFormula:["الصيغة المختصرة تتطلب قيمة معرفة لـ \\(r\\)."],a:["استخدم \\(a=\\bar{y}-b\\bar{x}\\) وانتبه إلى أن الميل صفر."],eq:["عندما يكون الميل صفرًا يصبح المستقيم أفقيًا عند قيمة المقطع."],
            plot:["راجع الإحداثي الرأسي لجميع النقاط؛ لم تتغير قيمة Y."],useful:["اسأل هل يوجد أصلًا تباين في المتغير التابع حتى يحاول النموذج تفسيره."]
          };
          const exXs=[2,4,6,8,10],exY=7;
          const assistant={
            more:["<div class='assistant-subhead43'>المتوسط والتشتت</div>","جميع قيم \\(Y\\) تساوي "+fmt43(yConst)+"، ولذلك كل انحراف \\(y_i-\\bar{y}\\) يساوي صفرًا.","<div class='assistant-subhead43'>حالة بيرسون</div>","في مقام صيغة بيرسون يظهر \\(\\sqrt{\\sum(x_i-\\bar{x})^2\\sum(y_i-\\bar{y})^2}\\)، والجزء الخاص بـ \\(Y\\) يساوي صفرًا.","<div class='assistant-subhead43'>الميل والمقطع</div>","استخدم صيغة الميل التي لا تعتمد على \\(r\\)، ثم استخدم \\(a=\\bar{y}-b\\bar{x}\\)."],
            rule:["إذا كانت جميع قيم \\(Y\\) ثابتة، فإن \\(S_y=0\\) ومعامل بيرسون غير معرّف.","\\(b=\\dfrac{\\sum(x_i-\\bar{x})(y_i-\\bar{y})}{\\sum(x_i-\\bar{x})^2}=0\\) ما دامت قيم \\(X\\) غير ثابتة.","\\(a=\\bar{y}\\) و\\(\\hat{Y}=\\bar{y}\\).","لا تستخدم \\(b=rS_y/S_x\\) عندما يكون \\(r\\) غير معرّف."],
            example:["<div class='assistant-subhead43'>مثال مشابه محلول</div>",dataTable43(exXs,Array(5).fill(exY)),"بما أن \\(S_y=0\\)، فإن \\(r\\) غير معرّف، لكن \\(b=0\\)، و\\(a=7\\)، ومعادلة الانحدار \\(\\hat{Y}=7\\)."],
            solution:["<div class='assistant-subhead43'>الحل الكامل</div>","\\(\\bar{x}="+fmt43(c.xbar)+",\\quad \\bar{y}="+fmt43(yConst)+"\\)","\\(S_y=0\\) لأن جميع الانحرافات عن المتوسط تساوي صفرًا.","معامل بيرسون غير معرّف لأن الصيغة تؤدي إلى \\(0/0\\).","\\(b=0\\) باستخدام صيغة الانحرافات أو المجاميع.","\\(a="+fmt43(yConst)+"-0("+fmt43(c.xbar)+")="+fmt43(yConst)+"\\)","معادلة الانحدار: \\(\\hat{Y}="+fmt43(yConst)+"\\).","تقع جميع النقاط على خط أفقي، والمعادلة غير مجدية في تفسير تغير Y لعدم وجود تباين فيها."]
          };
          return {branches:[mkBranch43("متقدم","يبين الجدول الآتي بيانات خمس مشاهدات:"+dataTable43(xs,ys),parts,answers,assistant,diagnosis)]};
        }
      },
      {
        id:"q8_raw_integrated",icon:"⑧",title:"تطبيق متكامل من البيانات الخام",
        gen:function(variant){
          const r=seededRand("q8_raw_integrated|"+variant);
          const cases=[
            {xs:[4,0,1,2,3],ys:[9,0,6,7,8],askX:2.5},
            {xs:[0,1,2,3,4],ys:[2,7,5,11,10],askX:2.5},
            {xs:[1,2,3,4,5],ys:[4,5,7,8,11],askX:3.5}
          ];
          const d=cases[randInt(r,0,cases.length-1)],c=calc43(d.xs,d.ys),rRounded=Number(fmt43(c.r,2)),r2Shown=Number(fmt43(rRounded*rRounded,3)),eqs=makeEqOptions43(c.a,c.b,r),plotOpts=plotOptions43(d.xs,d.ys,c.a,c.b,"X","Y",r),yhat=c.a+c.b*d.askX;
          const interp="يمكن تفسير نحو "+pct43(r2Shown,1)+" من التباين الكلي في Y بواسطة X وفق نموذج الانحدار الخطي.";
          const parts=[
            {type:"num",key:"xbar",label:"احسب \\(\\bar{x}\\):",placeholder:"أدخل متوسط X"},
            {type:"num",key:"ybar",label:"احسب \\(\\bar{y}\\):",placeholder:"أدخل متوسط Y"},
            {type:"num",key:"r",label:"احسب معامل ارتباط بيرسون \\(r\\) مقربًا إلى منزلتين:",placeholder:"أدخل قيمة r"},
            {type:"num",key:"b",label:"احسب الميل \\(b\\):",placeholder:"أدخل قيمة الميل"},
            {type:"num",key:"a",label:"احسب المقطع \\(a\\):",placeholder:"أدخل قيمة المقطع"},
            {type:"mcq",key:"eq",label:"اختر معادلة الانحدار:",options:eqs.options},
            {type:"mcq",key:"plot",label:"اختر لوحة الانتشار ومستقيم الانحدار الصحيحين:",options:plotOpts,htmlOptions:true,answerDisplay:"الرسم المطابق للبيانات ومستقيم الانحدار"},
            {type:"num",key:"yhat",label:"قدّر \\(\\hat{Y}\\) عند \\(X="+fmt43(d.askX)+"\\):",placeholder:"أدخل القيمة المقدرة"},
            {type:"num",key:"r2",label:"احسب \\(r^2\\) باستخدام قيمة r المقربة:",placeholder:"أدخل قيمة معامل التحديد",accept:[r2Shown,c.r2]},
            {type:"mcq",key:"interp",label:"اختر التفسير الصحيح:",options:[interp,"تزداد Y بنسبة "+pct43(r2Shown,1)+" عند كل زيادة وحدة في X.","يمثل "+pct43(r2Shown,1)+" قيمة الميل.","يمكن تفسير تباين X بواسطة Y فقط."]}
          ];
          const answers={xbar:c.xbar,ybar:c.ybar,r:rRounded,b:c.b,a:c.a,eq:eqs.answer,plot:"الرسم المطابق للبيانات ومستقيم الانحدار",yhat,r2:r2Shown,interp};
          const diagnosis={
            xbar:["اجمع قيم X كلها، بما فيها الصفر إن ظهر، ثم اقسم على عدد المشاهدات."],ybar:["اجمع قيم Y كلها ثم اقسم على عدد المشاهدات."],
            r:["أنشئ أعمدة الانحرافات، ثم احسب \\(\\sum dxdy\\)، \\(\\sum dx^2\\)، \\(\\sum dy^2\\).","لا تنس الجذر التربيعي في المقام."],
            b:["يمكن استخدام \\(b=\\dfrac{\\sum dxdy}{\\sum dx^2}\\) أو \\(b=rS_y/S_x\\)."],a:["استخدم \\(a=\\bar{y}-b\\bar{x}\\)."],eq:["ضع المقطع ثابتًا والميل معاملًا لـ X."],
            plot:["مثّل كل زوج مرتب كما هو، ثم تحقق من اتجاه الميل والمقطع."],yhat:["عوّض قيمة X في المعادلة النهائية."],r2:["اربع قيمة r المقربة التي أدخلتها، وليس الميل."],interp:["المطلوب نسبة التباين الكلي في Y التي يمكن تفسيرها بواسطة X."]
          };
          const ex=calc43([0,1,2,3,4],[2,7,5,11,10]);
          const assistant={
            more:["<div class='assistant-subhead43'>جدول الانحرافات</div>",deviationTable43(d.xs,d.ys,c),"استخدم المجاميع في الجدول لبناء معامل بيرسون والميل. بعد ذلك احسب المقطع والمعادلة، ثم عوّض قيمة X المطلوبة."],
            rule:["\\(r=\\dfrac{\\sum(x_i-\\bar{x})(y_i-\\bar{y})}{\\sqrt{\\sum(x_i-\\bar{x})^2\\sum(y_i-\\bar{y})^2}}\\)","\\(b=\\dfrac{\\sum(x_i-\\bar{x})(y_i-\\bar{y})}{\\sum(x_i-\\bar{x})^2}\\)","\\(a=\\bar{y}-b\\bar{x}\\)","\\(r^2\\times100\\%\\) نسبة التباين الكلي في Y التي يمكن تفسيرها بواسطة X."],
            example:["<div class='assistant-subhead43'>مثال مشابه محلول</div>",dataTable43([0,1,2,3,4],[2,7,5,11,10]),"لهذه البيانات \\(\\bar{x}=2,\\bar{y}=7,b=2,a=3\\)، فتكون \\(\\hat{Y}=3+2X\\)، وعند \\(X=2.5\\) تكون \\(\\hat{Y}=8\\)."],
            solution:["<div class='assistant-subhead43'>الجدول الحسابي الكامل</div>",deviationTable43(d.xs,d.ys,c),"\\(\\bar{x}="+fmt43(c.xbar)+",\\quad \\bar{y}="+fmt43(c.ybar)+"\\)","\\(r=\\dfrac{"+fmt43(c.sxy)+"}{\\sqrt{("+fmt43(c.sxx)+")("+fmt43(c.syy)+")}}\\approx"+fmt43(rRounded,2)+"\\)","\\(b="+fmt43(c.sxy)+"/"+fmt43(c.sxx)+"="+fmt43(c.b)+"\\)","\\(a="+fmt43(c.a)+"\\)","معادلة الانحدار: "+eqHtml43(c.a,c.b),"عند \\(X="+fmt43(d.askX)+"\\): \\(\\hat{Y}="+fmt43(yhat)+"\\).","\\(r^2\\approx"+fmt43(r2Shown,3)+"\\)، أي "+pct43(r2Shown,1)+".",interp]
          };
          return {branches:[mkBranch43("متقدم","لتكن لدينا مجموعتا البيانات الآتيتان:"+dataTable43(d.xs,d.ys),parts,answers,assistant,diagnosis)]};
        }
      },
      {
        id:"q9_two_slope_formulas",icon:"⑨",title:"حساب الميل بصيغتين وتمثيل مستقيم الانحدار",
        gen:function(variant){
          const r=seededRand("q9_two_slope_formulas|"+variant);
          const cases=[
            {xs:[4,1,5,2,3],ys:[1,-2,3,1,2],askX:1.5},
            {xs:[1,2,3,4,5],ys:[8,5,6,3,3],askX:3.5},
            {xs:[1,2,3,4,5],ys:[3,6,5,9,11],askX:4.5}
          ];
          const d=cases[randInt(r,0,cases.length-1)],c=calc43(d.xs,d.ys),eqs=makeEqOptions43(c.a,c.b,r),plotOpts=plotOptions43(d.xs,d.ys,c.a,c.b,"X","Y",r),yhat=c.a+c.b*d.askX,rRounded=Number(fmt43(c.r,2)),r2Shown=Number(fmt43(rRounded*rRounded,3)),interp="يمكن تفسير نحو "+pct43(r2Shown,1)+" من التباين الكلي في Y بواسطة X وفق النموذج الخطي.";
          const parts=[
            {type:"num",key:"b46",label:"احسب \\(b\\) باستخدام صيغة المجاميع [4-6]:",placeholder:"أدخل قيمة الميل"},
            {type:"num",key:"xbar",label:"احسب \\(\\bar{x}\\):",placeholder:"أدخل متوسط X"},
            {type:"num",key:"ybar",label:"احسب \\(\\bar{y}\\):",placeholder:"أدخل متوسط Y"},
            {type:"num",key:"b45",label:"احسب \\(b\\) باستخدام صيغة الانحرافات [4-5]:",placeholder:"أدخل قيمة الميل"},
            {type:"mcq",key:"compare",label:"قارن الناتجين:",options:["الصيغتان تعطيان القيمة نفسها للميل.","صيغة المجاميع تعطي دائمًا قيمة أكبر.","صيغة الانحرافات تعطي دائمًا قيمة سالبة.","لا يمكن مقارنة الصيغتين."]},
            {type:"num",key:"a",label:"احسب المقطع \\(a\\):",placeholder:"أدخل قيمة المقطع"},
            {type:"mcq",key:"eq",label:"اختر معادلة الانحدار:",options:eqs.options},
            {type:"mcq",key:"plot",label:"اختر لوحة الانتشار ومستقيم الانحدار الصحيحين:",options:plotOpts,htmlOptions:true,answerDisplay:"الرسم المطابق للبيانات ومستقيم الانحدار"},
            {type:"num",key:"yhat",label:"قدّر \\(\\hat{Y}\\) عند \\(X="+fmt43(d.askX)+"\\):",placeholder:"أدخل القيمة المقدرة"},
            {type:"num",key:"r",label:"احسب معامل بيرسون مقربًا إلى منزلتين:",placeholder:"أدخل قيمة r"},
            {type:"num",key:"r2",label:"احسب معامل التحديد باستخدام r المقربة:",placeholder:"أدخل قيمة r²",accept:[r2Shown,c.r2]},
            {type:"mcq",key:"interp",label:"اختر التفسير الصحيح لمعامل التحديد:",options:[interp,"يمثل معامل التحديد اتجاه العلاقة فقط.","تزداد Y بمقدار "+pct43(r2Shown,1)+" لكل وحدة في X.","يمكن تفسير تباين X بواسطة Y دون تحديد المتغير التابع."]}
          ];
          const answers={b46:c.b,xbar:c.xbar,ybar:c.ybar,b45:c.b,compare:"الصيغتان تعطيان القيمة نفسها للميل.",a:c.a,eq:eqs.answer,plot:"الرسم المطابق للبيانات ومستقيم الانحدار",yhat,r:rRounded,r2:r2Shown,interp};
          const diagnosis={
            b46:["احسب \\(\\sum xy\\) و\\(\\sum x^2\\)، ثم افصل بسط الصيغة [4-6] عن مقامها.","انتبه إلى الإشارات السالبة."],xbar:["اقسم مجموع X على n."],ybar:["أدخل القيم السالبة في مجموع Y بإشارتها."],
            b45:["أنشئ انحرافات القيم عن المتوسطين، ثم اقسم مجموع حاصل ضرب الانحرافات على مجموع مربعات انحرافات X."],compare:["الصيغتان متكافئتان رياضيًا؛ اختلاف النتيجة يدل على خطأ حسابي أو تقريب مبكر."],
            a:["استخدم \\(a=\\bar{y}-b\\bar{x}\\)."],eq:["راجع إشارة المقطع والميل."],plot:["تحقق من إحداثيات النقاط واتجاه الميل ومقطع المحور Y."],yhat:["عوّض قيمة X في المعادلة النهائية."],
            r:["استخدم البسط نفسه في صيغة بيرسون واقسم على جذر حاصل ضرب مجموعي المربعات."],r2:["اربع r المقربة، وليس الميل."],interp:["التفسير يتعلق بتباين Y المفسر بواسطة X."]
          };
          const exXs=[1,2,3,4,5],exYs=[8,5,6,3,3],ex=calc43(exXs,exYs);
          const assistant={
            more:["<div class='assistant-subhead43'>صيغة المجاميع</div>",productTable43(d.xs,d.ys,c),"<div class='assistant-subhead43'>صيغة الانحرافات</div>",deviationTable43(d.xs,d.ys,c),"احسب الميل من كل جدول بصورة مستقلة؛ يجب أن تتطابق النتيجتان ضمن التقريب."],
            rule:["\\(b=\\dfrac{n\\sum x_i y_i-(\\sum x_i)(\\sum y_i)}{n\\sum x_i^2-(\\sum x_i)^2}\\)","\\(b=\\dfrac{\\sum(x_i-\\bar{x})(y_i-\\bar{y})}{\\sum(x_i-\\bar{x})^2}\\)","الصيغتان متكافئتان رياضيًا.","\\(a=\\bar{y}-b\\bar{x}\\)","يمر مستقيم الانحدار بالنقطة \\((\\bar{x},\\bar{y})\\)."],
            example:["<div class='assistant-subhead43'>مثال مشابه محلول</div>",dataTable43(exXs,exYs),"تعطي الصيغتان \\(b=-1.2\\)، ثم \\(a=8.6\\)، فتكون \\(\\hat{Y}=8.6-1.2X\\)، وعند \\(X=3.5\\) تكون \\(\\hat{Y}=4.4\\)."],
            solution:["<div class='assistant-subhead43'>جدول المجاميع</div>",productTable43(d.xs,d.ys,c),"\\(b_{[4-6]}=\\dfrac{"+fmt43(c.n*c.sumXY-c.sumX*c.sumY)+"}{"+fmt43(c.n*c.sumX2-c.sumX*c.sumX)+"}="+fmt43(c.b)+"\\)","<div class='assistant-subhead43'>جدول الانحرافات</div>",deviationTable43(d.xs,d.ys,c),"\\(b_{[4-5]}="+fmt43(c.sxy)+"/"+fmt43(c.sxx)+"="+fmt43(c.b)+"\\)","الصيغتان تعطيان القيمة نفسها.","\\(a="+fmt43(c.a)+"\\)","معادلة الانحدار: "+eqHtml43(c.a,c.b),"عند \\(X="+fmt43(d.askX)+"\\): \\(\\hat{Y}="+fmt43(yhat)+"\\).","\\(r\\approx"+fmt43(rRounded,2)+",\\quad r^2\\approx"+fmt43(r2Shown,3)+"\\).",interp]
          };
          return {branches:[mkBranch43("متقدم","لتكن لدينا مجموعتا البيانات الآتيتان:"+dataTable43(d.xs,d.ys),parts,answers,assistant,diagnosis)]};
        }
      },
      {
        id:"q10_units_transform",icon:"⑩",title:"أثر تغيير وحدات القياس في معادلة الانحدار",
        gen:function(variant){
          const r=seededRand("q10_units_transform|"+variant);
          const cases=[
            {x:"عدد ساعات الدراسة الأسبوعية",y:"درجة الاختبار من 50",newX:"عدد دقائق الدراسة الأسبوعية",newY:"درجة الاختبار من 100",xs:"X",ys:"Y",mx:"M",my:"P",a:10,b:4,c:60,k:2,r:0.8,askX:5},
            {x:"المسافة المقطوعة بالكيلومترات",y:"الوقود المستهلك باللترات",newX:"المسافة بالأمتار",newY:"الوقود بالملليلترات",xs:"X",ys:"Y",mx:"M",my:"C",a:2,b:0.08,c:1000,k:1000,r:0.9,askX:50},
            {x:"عدد ساعات التدريب",y:"درجة المهارة من 20",newX:"عدد دقائق التدريب",newY:"درجة المهارة من 100",xs:"X",ys:"Y",mx:"N",my:"Q",a:4,b:2,c:60,k:5,r:0.7,askX:4}
          ];
          const c=cases[randInt(r,0,cases.length-1)],askM=c.c*c.askX,origY=c.a+c.b*c.askX;
          const aYM=c.a,bYM=c.b/c.c,aPX=c.k*c.a,bPX=c.k*c.b,aPM=c.k*c.a,bPM=c.k*c.b/c.c,pAt=c.k*origY,r2=c.r*c.r;
          const eqYM="\\(\\hat{"+c.ys+"}="+fmt43(aYM)+(bYM>=0?"+":"")+fmt43(bYM,6)+c.mx+"\\)";
          const eqPX="\\(\\hat{"+c.my+"}="+fmt43(aPX)+(bPX>=0?"+":"")+fmt43(bPX,6)+c.xs+"\\)";
          const eqPM="\\(\\hat{"+c.my+"}="+fmt43(aPM)+(bPM>=0?"+":"")+fmt43(bPM,6)+c.mx+"\\)";
          const slopeYM="كل زيادة وحدة واحدة في "+c.newX+" تقابل تغيرًا تقديريًا في "+c.y+" مقداره "+fmt43(bYM,6)+".";
          const conclusion="يتغير مقدار الميل عند تغيير وحدات القياس، بينما يبقى معامل بيرسون ومعامل التحديد دون تغيير عند التحويلات الموجبة.";
          const parts=[
            {type:"num",key:"orig",label:"قدّر \\(\\hat{"+c.ys+"}\\) عندما \\("+c.xs+"="+fmt43(c.askX)+"\\):",placeholder:"أدخل القيمة المقدرة"},
            {type:"mcq",key:"eqYM",label:"اختر معادلة انحدار \\( "+c.ys+" \\) على \\( "+c.mx+" \\):",options:[eqYM,"\\(\\hat{"+c.ys+"}="+fmt43(c.a)+"+"+fmt43(c.b*c.c,6)+c.mx+"\\)","\\(\\hat{"+c.ys+"}="+fmt43(c.a*c.c)+"+"+fmt43(c.b,6)+c.mx+"\\)","\\(\\hat{"+c.ys+"}="+fmt43(c.a)+"+"+fmt43(c.b,6)+c.mx+"\\)"]},
            {type:"num",key:"bYM",label:"أدخل الميل بعد تحويل المتغير المستقل:",placeholder:"أدخل الميل الجديد"},
            {type:"mcq",key:"slopeYM",label:"اختر تفسير الميل الجديد:",options:[slopeYM,"يمثل الميل الجديد قوة العلاقة الخطية.","تتغير "+c.newX+" بمقدار الميل لكل وحدة في "+c.y+".","الميل لا يتأثر بوحدات القياس."]},
            {type:"mcq",key:"eqPX",label:"اختر معادلة انحدار \\( "+c.my+" \\) على \\( "+c.xs+" \\):",options:[eqPX,"\\(\\hat{"+c.my+"}="+fmt43(c.a)+"+"+fmt43(bPX,6)+c.xs+"\\)","\\(\\hat{"+c.my+"}="+fmt43(aPX)+"+"+fmt43(c.b,6)+c.xs+"\\)","\\(\\hat{"+c.my+"}="+fmt43(c.a/c.k)+"+"+fmt43(c.b/c.k,6)+c.xs+"\\)"]},
            {type:"num",key:"bPX",label:"أدخل الميل بعد تحويل المتغير التابع:",placeholder:"أدخل الميل الجديد"},
            {type:"mcq",key:"eqPM",label:"اختر معادلة انحدار \\( "+c.my+" \\) على \\( "+c.mx+" \\):",options:[eqPM,"\\(\\hat{"+c.my+"}="+fmt43(aPM)+"+"+fmt43(c.k*c.b*c.c,6)+c.mx+"\\)","\\(\\hat{"+c.my+"}="+fmt43(c.a)+"+"+fmt43(bPM,6)+c.mx+"\\)","\\(\\hat{"+c.my+"}="+fmt43(aPM/c.c)+"+"+fmt43(c.b,6)+c.mx+"\\)"]},
            {type:"num",key:"pAt",label:"قدّر \\(\\hat{"+c.my+"}\\) عندما \\("+c.mx+"="+fmt43(askM)+"\\):",placeholder:"أدخل القيمة المقدرة"},
            {type:"num",key:"r",label:"أدخل معامل بيرسون بعد التحويل:",placeholder:"أدخل قيمة r"},
            {type:"num",key:"r2",label:"أدخل معامل التحديد بعد التحويل:",placeholder:"أدخل قيمة r²"},
            {type:"mcq",key:"conclusion",label:"اختر الاستنتاج الصحيح:",options:[conclusion,"يتغير الميل ومعامل بيرسون دائمًا عند تغيير الوحدات.","لا يتغير الميل أو معامل بيرسون عند تغيير الوحدات.","يصبح معامل بيرسون صفرًا بعد التحويل."]}
          ];
          const answers={orig:origY,eqYM,bYM,slopeYM,eqPX,bPX,eqPM,pAt,r:c.r,r2,conclusion};
          const diagnosis={
            orig:["عوّض القيمة الأصلية في المعادلة قبل إجراء أي تحويل."],eqYM:["إذا \\("+c.mx+"="+fmt43(c.c)+c.xs+"\\)، فعبّر عن \\( "+c.xs+" \\) بدلالة \\( "+c.mx+" \\) ثم عوّض."],
            bYM:["عند ضرب المتغير المستقل في ثابت موجب، يقسم الميل على هذا الثابت."],slopeYM:["اربط الميل الجديد بوحدة المتغير المستقل الجديدة ووحدة المتغير التابع الأصلية."],
            eqPX:["عند \\("+c.my+"="+fmt43(c.k)+c.ys+"\\)، اضرب المعادلة كاملة في "+fmt43(c.k)+"."],bPX:["عند ضرب المتغير التابع في ثابت موجب، يتضاعف الميل بالثابت نفسه."],
            eqPM:["اجمع التحويلين: اضرب معاملات Y في k واقسم الميل على c."],pAt:["استخدم المعادلة النهائية أو ارجع إلى الوحدة الأصلية؛ الطريقتان يجب أن تتفقا."],
            r:["التحويلات الموجبة لا تغير اتجاه العلاقة أو قوتها."],r2:["معامل التحديد هو مربع r، فإذا لم يتغير r فلن يتغير r²."],conclusion:["فرّق بين الميل الذي يحمل وحدات ومعامل بيرسون عديم الوحدة."]
          };
          const assistant={
            more:["<div class='assistant-subhead43'>تحويل المتغير المستقل</div>","بما أن \\("+c.mx+"="+fmt43(c.c)+c.xs+"\\)، فإن \\("+c.xs+"="+c.mx+"/"+fmt43(c.c)+"\\). عوّض هذا التعبير في المعادلة الأصلية.","<div class='assistant-subhead43'>تحويل المتغير التابع</div>","بما أن \\("+c.my+"="+fmt43(c.k)+c.ys+"\\)، اضرب طرف المعادلة كله في "+fmt43(c.k)+".","<div class='assistant-subhead43'>بيرسون والتحديد</div>","الضرب في ثوابت موجبة يغير تدريج المحاور فقط، لذلك تبقى قوة العلاقة الخطية واتجاهها كما هما."],
            rule:["إذا \\(M=cX\\)، فإن \\(\\hat{Y}=a+\\dfrac{b}{c}M\\).","إذا \\(P=kY\\)، فإن \\(\\hat{P}=ka+kbX\\).","إذا كان التحويلان معًا: \\(\\hat{P}=ka+\\dfrac{kb}{c}M\\).","عند ثوابت موجبة: \\(r_{new}=r\\) و\\(r_{new}^2=r^2\\)."],
            example:["<div class='assistant-subhead43'>مثال مشابه محلول</div>","إذا كانت \\(\\hat{Y}=2+0.08X\\)، و\\(M=1000X\\)، و\\(C=1000Y\\)، فإن \\(\\hat{C}=2000+0.08M\\). عند \\(M=50000\\) تكون \\(\\hat{C}=6000\\)، ولا يتغير r."],
            solution:["<div class='assistant-subhead43'>الحل الكامل</div>","المعادلة الأصلية: \\(\\hat{"+c.ys+"}="+fmt43(c.a)+(c.b>=0?"+":"")+fmt43(c.b)+c.xs+"\\).","عند \\("+c.xs+"="+fmt43(c.askX)+"\\): القيمة المقدرة \\(="+fmt43(origY)+"\\).","بعد تحويل المستقل: "+eqYM+"، والميل الجديد \\(="+fmt43(bYM,6)+"\\).",slopeYM,"بعد تحويل التابع: "+eqPX+"، والميل الجديد \\(="+fmt43(bPX,6)+"\\).","بعد التحويلين: "+eqPM+".","عند \\("+c.mx+"="+fmt43(askM)+"\\): \\(\\hat{"+c.my+"}="+fmt43(pAt)+"\\).","يبقى \\(r="+fmt43(c.r)+"\\)، و\\(r^2="+fmt43(r2)+"\\) أي "+pct43(r2,1)+".",conclusion]
          };
          return {branches:[mkBranch43("متقدم","كانت معادلة الانحدار بين <b>"+c.x+"</b> و<b>"+c.y+"</b>: \\(\\hat{"+c.ys+"}="+fmt43(c.a)+(c.b>=0?"+":"")+fmt43(c.b)+c.xs+"\\)، وكان \\(r="+fmt43(c.r)+"\\). عُرّف \\("+c.mx+"="+fmt43(c.c)+c.xs+"\\) ليمثل <b>"+c.newX+"</b>، و\\("+c.my+"="+fmt43(c.k)+c.ys+"\\) ليمثل <b>"+c.newY+"</b>.",parts,answers,assistant,diagnosis)]};
        }
      }
    ];
  };
})();
