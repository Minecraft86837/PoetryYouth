/**
 * poems.js —— 诗词数据层
 * © 2026 Minecraft86837 · GPL-3.0 License
 *
 * 为什么是 .js 而不是 .json？
 * 因为本网站是纯静态站点，很多人会直接双击 HTML 用 file:// 协议打开。
 * 在 file:// 下，fetch("poems.json") 会被浏览器的同源策略拦截，
 * 数据拿不到，页面就是空白。改成 .js 用 <script src> 引入，
 * 浏览器会像加载普通脚本一样加载它，双击也能正常显示。
 *
 * 部署到服务器（或 GitHub Pages）之后，如果想换回 fetch + JSON，
 * 只需把本文件改成 poems.json，并把渲染逻辑换成 fetch 即可。
 *
 * 数据结构说明：
 *   id       唯一标识，用于点赞/收藏等本地存储的键名，必须是英文小写
 *   title    标题
 *   author   作者
 *   dynasty  朝代：唐 / 宋 / 元
 *   genre    体裁归属：tangshi / songci / yuanqu，用于按页面筛选
 *   stanzas  正文，二维数组：外层是"段"，内层是"句"
 *            古诗按四句一段，词曲按上下片分段
 *   note     一句话导读，展示在卡片和详情里
 */
window.POEMS = [
  /* ============ 唐诗 ============ */
  {
    id: "huanghelou",
    title: "黄鹤楼",
    author: "崔颢",
    dynasty: "唐",
    genre: "tangshi",
    stanzas: [
      [
        "昔人已乘黄鹤去，此地空余黄鹤楼。",
        "黄鹤一去不复返，白云千载空悠悠。",
        "晴川历历汉阳树，芳草萋萋鹦鹉洲。",
        "日暮乡关何处是？烟波江上使人愁。"
      ]
    ],
    note: "登楼远眺而起的乡愁，被誉为唐人七律第一。"
  },
  {
    id: "jingyesi",
    title: "静夜思",
    author: "李白",
    dynasty: "唐",
    genre: "tangshi",
    stanzas: [
      [
        "床前明月光，疑是地上霜。",
        "举头望明月，低头思故乡。"
      ]
    ],
    note: "二十字写尽客居他乡的思归之情。"
  },
  {
    id: "chunxiao",
    title: "春晓",
    author: "孟浩然",
    dynasty: "唐",
    genre: "tangshi",
    stanzas: [
      [
        "春眠不觉晓，处处闻啼鸟。",
        "夜来风雨声，花落知多少。"
      ]
    ],
    note: "由听觉写起，把春日的慵懒与惜花之心放在一起。"
  },
  {
    id: "dengguequelou",
    title: "登鹳雀楼",
    author: "王之涣",
    dynasty: "唐",
    genre: "tangshi",
    stanzas: [
      [
        "白日依山尽，黄河入海流。",
        "欲穷千里目，更上一层楼。"
      ]
    ],
    note: "前两句写景开阔，后两句由景入理，成为千古劝勉之语。"
  },
  {
    id: "chunwang",
    title: "春望",
    author: "杜甫",
    dynasty: "唐",
    genre: "tangshi",
    stanzas: [
      [
        "国破山河在，城春草木深。",
        "感时花溅泪，恨别鸟惊心。",
        "烽火连三月，家书抵万金。",
        "白头搔更短，浑欲不胜簪。"
      ]
    ],
    note: "安史之乱中困守长安所作，家国之痛与身世之感交织。"
  },
  {
    id: "shanjuqiuming",
    title: "山居秋暝",
    author: "王维",
    dynasty: "唐",
    genre: "tangshi",
    stanzas: [
      [
        "空山新雨后，天气晚来秋。",
        "明月松间照，清泉石上流。",
        "竹喧归浣女，莲动下渔舟。",
        "随意春芳歇，王孙自可留。"
      ]
    ],
    note: "诗中有画：雨后的空山、松间月色与浣女归舟。"
  },
  {
    id: "chusai",
    title: "出塞",
    author: "王昌龄",
    dynasty: "唐",
    genre: "tangshi",
    stanzas: [
      [
        "秦时明月汉时关，万里长征人未还。",
        "但使龙城飞将在，不教胡马度阴山。"
      ]
    ],
    note: "边塞诗的代表作，怀古与忧时并在一处。"
  },
  {
    id: "wanglushanpubu",
    title: "望庐山瀑布",
    author: "李白",
    dynasty: "唐",
    genre: "tangshi",
    stanzas: [
      [
        "日照香炉生紫烟，遥看瀑布挂前川。",
        "飞流直下三千尺，疑是银河落九天。"
      ]
    ],
    note: "以极度夸张的比喻写瀑布之势，是李白浪漫风格的典型。"
  },

  /* ============ 宋词 ============ */
  {
    id: "shuidiaogetou",
    title: "水调歌头·明月几时有",
    author: "苏轼",
    dynasty: "宋",
    genre: "songci",
    stanzas: [
      [
        "明月几时有？把酒问青天。",
        "不知天上宫阙，今夕是何年。",
        "我欲乘风归去，又恐琼楼玉宇，高处不胜寒。",
        "起舞弄清影，何似在人间。"
      ],
      [
        "转朱阁，低绮户，照无眠。",
        "不应有恨，何事长向别时圆？",
        "人有悲欢离合，月有阴晴圆缺，此事古难全。",
        "但愿人长久，千里共婵娟。"
      ]
    ],
    note: "中秋怀人之作，把个人的离合放进宇宙的圆缺里，因而旷达。"
  },
  {
    id: "niannujiao",
    title: "念奴娇·赤壁怀古",
    author: "苏轼",
    dynasty: "宋",
    genre: "songci",
    stanzas: [
      [
        "大江东去，浪淘尽，千古风流人物。",
        "故垒西边，人道是，三国周郎赤壁。",
        "乱石穿空，惊涛拍岸，卷起千堆雪。",
        "江山如画，一时多少豪杰。"
      ],
      [
        "遥想公瑾当年，小乔初嫁了，雄姿英发。",
        "羽扇纶巾，谈笑间，樯橹灰飞烟灭。",
        "故国神游，多情应笑我，早生华发。",
        "人生如梦，一尊还酹江月。"
      ]
    ],
    note: "豪放词的开山之作，怀古之中有自我的苍凉。"
  },
  {
    id: "pozhenzi",
    title: "破阵子·为陈同甫赋壮词以寄之",
    author: "辛弃疾",
    dynasty: "宋",
    genre: "songci",
    stanzas: [
      [
        "醉里挑灯看剑，梦回吹角连营。",
        "八百里分麾下炙，五十弦翻塞外声。",
        "沙场秋点兵。"
      ],
      [
        "马作的卢飞快，弓如霹雳弦惊。",
        "了却君王天下事，赢得生前身后名。",
        "可怜白发生！"
      ]
    ],
    note: "前九句极写壮阔，最后五字陡然跌落，是全词的力量所在。"
  },
  {
    id: "shengshengman",
    title: "声声慢·寻寻觅觅",
    author: "李清照",
    dynasty: "宋",
    genre: "songci",
    stanzas: [
      [
        "寻寻觅觅，冷冷清清，凄凄惨惨戚戚。",
        "乍暖还寒时候，最难将息。",
        "三杯两盏淡酒，怎敌他、晚来风急？",
        "雁过也，正伤心，却是旧时相识。"
      ],
      [
        "满地黄花堆积，憔悴损，如今有谁堪摘？",
        "守着窗儿，独自怎生得黑？",
        "梧桐更兼细雨，到黄昏、点点滴滴。",
        "这次第，怎一个愁字了得！"
      ]
    ],
    note: "开篇十四叠字为词史所罕见，南渡之后的孤苦尽在其中。"
  },
  {
    id: "yulinling",
    title: "雨霖铃·寒蝉凄切",
    author: "柳永",
    dynasty: "宋",
    genre: "songci",
    stanzas: [
      [
        "寒蝉凄切，对长亭晚，骤雨初歇。",
        "都门帐饮无绪，留恋处，兰舟催发。",
        "执手相看泪眼，竟无语凝噎。",
        "念去去，千里烟波，暮霭沉沉楚天阔。"
      ],
      [
        "多情自古伤离别，更那堪，冷落清秋节！",
        "今宵酒醒何处？杨柳岸，晓风残月。",
        "此去经年，应是良辰好景虚设。",
        "便纵有千种风情，更与何人说？"
      ]
    ],
    note: "慢词铺叙离别的典范，\"杨柳岸晓风残月\"是其中最著名的画面。"
  },
  {
    id: "rumengling",
    title: "如梦令·常记溪亭日暮",
    author: "李清照",
    dynasty: "宋",
    genre: "songci",
    stanzas: [
      [
        "常记溪亭日暮，沉醉不知归路。",
        "兴尽晚回舟，误入藕花深处。",
        "争渡，争渡，惊起一滩鸥鹭。"
      ]
    ],
    note: "早年之作，笔调轻快，与《声声慢》对照可见其前后变化。"
  },

  /* ============ 元曲 ============ */
  {
    id: "tianjingsha-qiusi",
    title: "天净沙·秋思",
    author: "马致远",
    dynasty: "元",
    genre: "yuanqu",
    stanzas: [
      [
        "枯藤老树昏鸦，",
        "小桥流水人家，",
        "古道西风瘦马。",
        "夕阳西下，",
        "断肠人在天涯。"
      ]
    ],
    note: "前三句纯用名词并置，不加一个动词，却成完整的画面。"
  },
  {
    id: "shanpoyang-tongguan",
    title: "山坡羊·潼关怀古",
    author: "张养浩",
    dynasty: "元",
    genre: "yuanqu",
    stanzas: [
      [
        "峰峦如聚，波涛如怒，山河表里潼关路。",
        "望西都，意踌躇。",
        "伤心秦汉经行处，宫阙万间都做了土。",
        "兴，百姓苦；亡，百姓苦。"
      ]
    ],
    note: "由潼关形胜写到王朝兴亡，最终落到百姓身上，立意极重。"
  },
  {
    id: "shanpoyang-lishan",
    title: "山坡羊·骊山怀古",
    author: "张养浩",
    dynasty: "元",
    genre: "yuanqu",
    stanzas: [
      [
        "骊山四顾，阿房一炬，当时奢侈今何处？",
        "只见草萧疏，水萦纡。",
        "至今遗恨迷烟树。",
        "列国周齐秦汉楚。",
        "赢，都变做了土；输，都变做了土。"
      ]
    ],
    note: "与《潼关怀古》同调，把兴亡的代价算到了同一个地方。"
  },
  {
    id: "tianjingsha-qiu",
    title: "天净沙·秋",
    author: "白朴",
    dynasty: "元",
    genre: "yuanqu",
    stanzas: [
      [
        "孤村落日残霞，",
        "轻烟老树寒鸦，",
        "一点飞鸿影下。",
        "青山绿水，",
        "白草红叶黄花。"
      ]
    ],
    note: "同样以名词铺排，色调却从萧瑟转到明丽，可见曲牌之下仍各有面目。"
  },
  {
    id: "sikuaiyu-xianshi",
    title: "四块玉·闲适",
    author: "关汉卿",
    dynasty: "元",
    genre: "yuanqu",
    stanzas: [
      [
        "南亩耕，东山卧，世态人情经历多。",
        "闲将往事思量过。",
        "贤的是他，愚的是我，争什么！"
      ]
    ],
    note: "看透世情之后的自我排遣，语气直白，是散曲特有的爽利。"
  },
  {
    id: "chenzuidongfeng-yufu",
    title: "沉醉东风·渔夫",
    author: "白朴",
    dynasty: "元",
    genre: "yuanqu",
    stanzas: [
      [
        "黄芦岸白蘋渡口，绿杨堤红蓼滩头。",
        "虽无刎颈交，却有忘机友。",
        "点秋江白鹭沙鸥。",
        "傲杀人间万户侯，不识字烟波钓叟。"
      ]
    ],
    note: "写渔父的自由，末句\"不识字\"三字最见锋芒。"
  }
];

/**
 * 诗人数据：用于诗人名鉴页。
 * 与 poems 通过作者姓名关联，页面会统计每位诗人收录了几首。
 */
window.POETS = [
  {
    name: "李白",
    dynasty: "唐",
    title: "诗仙",
    genre: "tangshi",
    bio: "字太白，号青莲居士。诗风豪放飘逸，想象奇崛，长于乐府与绝句，是盛唐气象最鲜明的代表。"
  },
  {
    name: "杜甫",
    dynasty: "唐",
    title: "诗圣",
    genre: "tangshi",
    bio: "字子美，自号少陵野老。诗作沉郁顿挫，以安史之乱前后的社会现实为底色，被称为\"诗史\"。"
  },
  {
    name: "王维",
    dynasty: "唐",
    title: "诗佛",
    genre: "tangshi",
    bio: "字摩诘。精通书画音律，山水田园诗清空淡远，苏轼评其\"诗中有画，画中有诗\"。"
  },
  {
    name: "崔颢",
    dynasty: "唐",
    title: "",
    genre: "tangshi",
    bio: "盛唐诗人，存诗不多，《黄鹤楼》一首足以名家，相传李白登楼见之而搁笔。"
  },
  {
    name: "孟浩然",
    dynasty: "唐",
    title: "",
    genre: "tangshi",
    bio: "襄阳人，一生大部分时间隐居鹿门山。山水田园诗自然冲淡，与王维并称\"王孟\"。"
  },
  {
    name: "王之涣",
    dynasty: "唐",
    title: "",
    genre: "tangshi",
    bio: "盛唐边塞诗人，存诗仅六首，而《登鹳雀楼》《凉州词》皆为传诵之作。"
  },
  {
    name: "王昌龄",
    dynasty: "唐",
    title: "七绝圣手",
    genre: "tangshi",
    bio: "擅长七言绝句，边塞、闺怨、送别诸体皆工，当时即有\"诗家夫子王江宁\"之称。"
  },
  {
    name: "苏轼",
    dynasty: "宋",
    title: "东坡居士",
    genre: "songci",
    bio: "字子瞻。诗、词、文、书、画皆为大家，以诗为词，开创豪放一派，同时也不乏婉约深致的作品。"
  },
  {
    name: "辛弃疾",
    dynasty: "宋",
    title: "词中之龙",
    genre: "songci",
    bio: "字幼安，号稼轩。一生力主抗金，词作雄浑悲壮，把家国之恨与个人抱负熔为一体。"
  },
  {
    name: "李清照",
    dynasty: "宋",
    title: "易安居士",
    genre: "songci",
    bio: "宋代最杰出的女词人。南渡前后词风迥异，前期清丽明快，后期沉郁凄婉。"
  },
  {
    name: "柳永",
    dynasty: "宋",
    title: "",
    genre: "songci",
    bio: "字耆卿。大量创作慢词，长于铺叙，把市井生活与羁旅行役写入词中，\"凡有井水处，皆能歌柳词\"。"
  },
  {
    name: "马致远",
    dynasty: "元",
    title: "曲状元",
    genre: "yuanqu",
    bio: "元曲四大家之一。作品意境高远，《天净沙·秋思》被誉为\"秋思之祖\"。"
  },
  {
    name: "张养浩",
    dynasty: "元",
    title: "",
    genre: "yuanqu",
    bio: "字希孟，号云庄。晚年赴关中赈灾，亲见民生疾苦，所作怀古散曲沉郁深刻。"
  },
  {
    name: "白朴",
    dynasty: "元",
    title: "",
    genre: "yuanqu",
    bio: "元曲四大家之一。杂剧《梧桐雨》《墙头马上》知名，散曲清丽自然。"
  },
  {
    name: "关汉卿",
    dynasty: "元",
    title: "",
    genre: "yuanqu",
    bio: "元杂剧的奠基人，《窦娥冤》为其代表作。散曲本色直率，不假雕饰。"
  }
];

/**
 * 首页轮播的四张主题幻灯。
 * 不使用图片文件，背景由 CSS 渐变生成，所以体积为零、加载即显示。
 * accent 会在渲染时写成内联 CSS 变量，控制每张幻灯的主色。
 */
window.SLIDES = [
  {
    kicker: "卷一 · 唐",
    title: "诗风浩荡",
    subtitle: "山河万象，气象万千",
    accent: "#a8442a",
    image: "images/hero-tang.jpg",
    href: "tangshi.html"
  },
  {
    kicker: "卷二 · 宋",
    title: "词韵婉转",
    subtitle: "一阕清歌，半窗疏雨",
    accent: "#3f5f6b",
    image: "images/hero-song.jpg",
    href: "songci.html"
  },
  {
    kicker: "卷三 · 元",
    title: "曲调天然",
    subtitle: "本色当行，直抒胸臆",
    accent: "#6b5a3e",
    image: "images/hero-yuan.jpg",
    href: "yuanqu.html"
  },
  {
    kicker: "卷四 · 人",
    title: "诗家群像",
    subtitle: "读其诗，亦当知其人",
    accent: "#5a4a6b",
    image: "images/hero-poets.jpg",
    href: "shiren.html"
  }
];
