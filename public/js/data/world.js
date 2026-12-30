// 哈利·波特综合百科全书 — 四大学院、组织、地理志、魔药典籍与神奇生物图鉴

export const HOUSES = [
  {
    id: 'gryffindor',
    name: '格兰芬多',
    enName: 'Gryffindor',
    founder: '戈德里克·格兰芬多',
    founderId: 'godric',
    colors: '绯红与金色',
    accent: '#8C1D18',
    secondaryAccent: '#C99A3B',
    animal: '狮子',
    element: '火',
    ghost: '差点没头的尼克（尼古拉斯·德·敏西-波平顿爵士）',
    headOfHouse: '米勒娃·麦格',
    commonRoom: '胖夫人画像背后的格兰芬多塔楼（需念出实时口令）',
    traits: ['勇气', '胆量', '骑士精神', '侠义之心'],
    motto: '你也许属于格兰芬多，那里有埋藏在心底的勇敢，他们的胆识、气魄和豪爽，使格兰芬多出类拔萃。',
    alumni: ['harry', 'hermione', 'ron', 'ginny', 'neville', 'fred', 'george', 'dumbledore', 'mcgonagall', 'hagrid', 'sirius', 'lupin', 'james', 'lily', 'arthur', 'molly', 'pettigrew']
  },
  {
    id: 'slytherin',
    name: '斯莱特林',
    enName: 'Slytherin',
    founder: '萨拉查·斯莱特林',
    founderId: 'salazar',
    colors: '翠绿与银色',
    accent: '#1E4D3B',
    secondaryAccent: '#A5B0AE',
    animal: '蛇',
    element: '水',
    ghost: '血人巴罗',
    headOfHouse: '西弗勒斯·斯内普 / 霍拉斯·斯拉格霍恩',
    commonRoom: '黑湖水底地窖石墙之后（以柔和绿光与水波映照）',
    traits: ['精明', '野心', '审时度势', '领导力与血统荣誉'],
    motto: '也许你会进斯莱特林，在这里交上真诚的朋友，但那些狡诈阴险之辈却会不惜一切手段达到目的。',
    alumni: ['voldemort', 'snape', 'slughorn', 'draco', 'lucius', 'narcissa', 'bellatrix', 'regulus', 'umbridge']
  },
  {
    id: 'ravenclaw',
    name: '拉文克劳',
    enName: 'Ravenclaw',
    founder: '罗伊纳·拉文克劳',
    founderId: 'rowena',
    colors: '蔚蓝与古铜',
    accent: '#1E4A7A',
    secondaryAccent: '#B57B42',
    animal: '鹰',
    element: '风',
    ghost: '灰女士（海伦娜·拉文克劳）',
    headOfHouse: '菲利乌斯·弗立维',
    commonRoom: '西侧高塔（无口令，须回答青铜鹰形门环提出的哲学谜语）',
    traits: ['智慧', '睿智', '博学', '独特创造力'],
    motto: '过人的智慧是人类最大的财富。（Wit beyond measure is man\'s greatest treasure.）',
    alumni: ['luna', 'cho', 'flitwick', 'trelawney', 'rowena']
  },
  {
    id: 'hufflepuff',
    name: '赫奇帕奇',
    enName: 'Hufflepuff',
    founder: '赫尔加·赫奇帕奇',
    founderId: 'helga',
    colors: '明黄与炭黑',
    accent: '#B5891E',
    secondaryAccent: '#2C2620',
    animal: '獾',
    element: '土',
    ghost: '胖修士',
    headOfHouse: '波莫娜·斯普劳特',
    commonRoom: '霍格沃茨厨房旁的橡木酒桶后（轻敲“赫尔加·赫奇帕奇”节奏开启）',
    traits: ['忠诚', '公正', '勤劳', '包容谦和'],
    motto: '你也许属于赫奇帕奇，那里的人正直忠诚，赫奇帕奇的学子坚忍诚实，不畏惧辛劳。',
    alumni: ['cedric', 'tonks', 'helga']
  }
];

export const ORGANIZATIONS = [
  {
    id: 'org_order',
    name: '凤凰社',
    enName: 'Order of the Phoenix',
    founder: '阿不思·邓布利多',
    hq: '伦敦格里莫广场12号（布莱克祖宅）',
    accent: '#1E4A7A',
    goal: '在第一、第二次巫师战争中秘密抗衡伏地魔及其食死徒，保护无辜者与关键情报。',
    keyMembers: ['dumbledore', 'mcgonagall', 'sirius', 'lupin', 'tonks', 'moody', 'kingsley', 'arthur', 'molly', 'hagrid', 'snape', 'james', 'lily']
  },
  {
    id: 'org_da',
    name: '邓布利多军（D.A.）',
    enName: "Dumbledore's Army",
    founder: '哈利·波特、赫敏·格兰杰、罗恩·韦斯莱',
    hq: '霍格沃茨八楼有求必应屋',
    accent: '#8C1D18',
    goal: '在乌姆里奇禁止实战黑魔法防御术时期秘密演练自卫魔咒，后来更成长为战时抵抗核心。',
    keyMembers: ['harry', 'hermione', 'ron', 'ginny', 'neville', 'luna', 'fred', 'george', 'cho']
  },
  {
    id: 'org_de',
    name: '食死徒',
    enName: 'Death Eaters',
    founder: '伏地魔（汤姆·里德尔）',
    hq: '马尔福庄园（后期） / 小汉格顿里德尔府',
    accent: '#1E4D3B',
    goal: '奉行纯血统霸权，以恐惧与黑魔法奴役麻瓜世界并拥立黑魔王永恒统治；左前臂烙有黑魔标记。',
    keyMembers: ['voldemort', 'bellatrix', 'lucius', 'draco', 'pettigrew', 'barty_crouch_jr', 'regulus']
  },
  {
    id: 'org_ministry',
    name: '英国魔法部',
    enName: 'British Ministry of Magic',
    hq: '伦敦白厅地下（游客须经破旧红色电话亭拨62442进入）',
    founder: '乌利克·甘普（首任部长，1707年）',
    accent: '#9A7024',
    goal: '维护《国际保密法》、执法审判、管理魔法生物与交通；曾于1997—1998年间遭食死徒篡夺控制。',
    keyMembers: ['fudge', 'umbridge', 'arthur', 'kingsley', 'moody', 'tonks']
  }
];

export const LOCATIONS = [
  {
    id: 'loc_hogwarts',
    name: '霍格沃茨魔法学校',
    enName: 'Hogwarts School of Witchcraft and Wizardry',
    region: '苏格兰高地',
    type: '学府与要塞',
    description: '依黑湖与禁林而建的千年古堡，共有142道会移动的楼梯、施以麻瓜驱逐与反幻影移形结界；在麻瓜眼中只是一片标着“危险勿入”的废墟。',
    keyEvents: ['ev-founders', 'ev-sorting', 'ev-philosopher-stone', 'ev-battle-cup-diadem', 'ev-final-duel'],
    relatedCharacters: ['dumbledore', 'mcgonagall', 'harry', 'hermione', 'ron', 'snape']
  },
  {
    id: 'loc_diagon',
    name: '对角巷与翻倒巷',
    enName: 'Diagon Alley & Knockturn Alley',
    region: '伦敦市中心',
    type: '魔法商业街',
    description: '隐匿于破釜酒吧后院鹅卵石巷道内，汇聚古灵阁、奥利凡德魔杖店、丽痕书店与韦斯莱魔法把戏坊；邻近阴暗的翻倒巷则聚集博金-博克店等黑魔法黑市。',
    keyEvents: ['ev-ollivander', 'ev-eleventh-birthday', 'ev-cup-locket', 'ev-gringotts-break'],
    relatedCharacters: ['harry', 'hagrid', 'fred', 'george', 'voldemort']
  },
  {
    id: 'loc_gringotts',
    name: '古灵阁巫师银行',
    enName: 'Gringotts Wizarding Bank',
    region: '伦敦对角巷',
    type: '金融要塞',
    description: '由精明严肃的妖精掌管，白色大理石门楣镌刻防盗警示。地下数百英里隧道错综复杂，深层高安保金库由巨龙与防贼瀑布把守。',
    keyEvents: ['ev-eleventh-birthday', 'ev-gringotts-break'],
    relatedCharacters: ['harry', 'hermione', 'ron', 'bellatrix']
  },
  {
    id: 'loc_hogsmeade',
    name: '霍格莫德村',
    enName: 'Hogsmeade Village',
    region: '苏格兰高地（邻近霍格沃茨）',
    type: '纯巫师村落',
    description: '全英国唯一没有麻瓜居住的村镇，坐落着三把扫帚酒吧、蜂蜜公爵糖果店、佐科笑话店、猪头酒吧以及闹鬼传闻盛行的尖叫棚屋。',
    keyEvents: ['ev-prophecy', 'ev-shrieking-shack', 'ev-marauders-map'],
    relatedCharacters: ['sirius', 'lupin', 'trelawney', 'harry']
  },
  {
    id: 'loc_godric_hollow',
    name: '戈德里克山谷',
    enName: "Godric's Hollow",
    region: '英格兰西南部',
    type: '历史村镇',
    description: '魔法与麻瓜混居的古老村庄，得名于格兰芬多创始人；也是佩弗利尔三兄弟、邓布利多一家及波特夫妇故居所在，广场矗立三人纪念雕像。',
    keyEvents: ['ev-hallows-origin', 'ev-ariana-duel', 'ev-harry-birth', 'ev-godric-hollow'],
    relatedCharacters: ['harry', 'james', 'lily', 'dumbledore', 'grindelwald', 'godric']
  },
  {
    id: 'loc_ministry',
    name: '英国魔法部总部',
    enName: 'Ministry of Magic',
    region: '伦敦白厅地底',
    type: '中枢机构',
    description: '拥有镀金华丽中庭与魔法兄弟喷泉，地下九层直达最神秘的神秘事务司（时间厅、预言厅、帷幕死亡厅）以及威森加摩第十审判室。',
    keyEvents: ['ev-ministry', 'ev-dementor-hearing', 'ev-dept-mysteries', 'ev-ministry-fall', 'ev-ministry-locket'],
    relatedCharacters: ['fudge', 'umbridge', 'arthur', 'kingsley', 'harry', 'sirius']
  },
  {
    id: 'loc_grimmauld',
    name: '格里莫广场12号',
    enName: '12 Grimmauld Place',
    region: '伦敦麻瓜街区',
    type: '秘密总部',
    description: '受赤胆忠心咒隐蔽的布莱克家族祖宅，夹在第11号与13号之间。墙上挂满厌恶麻瓜的布莱克夫人画像与焦黑家谱挂毯，一度作为凤凰社核心据点。',
    keyEvents: ['ev-order-hq', 'ev-ministry-fall'],
    relatedCharacters: ['sirius', 'kreacher', 'dumbledore', 'lupin', 'regulus']
  },
  {
    id: 'loc_burrow',
    name: '陋居',
    enName: 'The Burrow',
    region: '德文郡奥特里-圣卡奇波尔村',
    type: '家族居所',
    description: '韦斯莱一家温馨又歪斜的五层奇宅，似纯靠魔法支撑才稳立不倒；壁炉旁那口指针指示每个人“安危”与“身在何处”的魔法钟最具标志性。',
    keyEvents: ['ev-seven-potters', 'ev-ministry-fall'],
    relatedCharacters: ['arthur', 'molly', 'ron', 'ginny', 'fred', 'george', 'harry']
  },
  {
    id: 'loc_platform',
    name: '九又四分之三站台',
    enName: 'Platform Nine and Three-Quarters',
    region: '伦敦国王十字车站',
    type: '交通枢纽',
    description: '位于第九与第十站台隔墙之后，每年9月1日上午十一点，深红色霍格沃茨特快蒸汽列车由此鸣笛启程驶向北国。',
    keyEvents: ['ev-sorting', 'ev-epilogue-2017'],
    relatedCharacters: ['harry', 'ron', 'hermione', 'ginny', 'draco']
  },
  {
    id: 'loc_forbidden_forest',
    name: '禁林',
    enName: 'The Forbidden Forest',
    region: '霍格沃茨场地西侧',
    type: '神秘林域',
    description: '古树遮天、学生严禁涉足的幽深森林，栖息着独角兽、马人部落、八眼巨蛛、夜骐与海格的巨人兄弟格洛普。',
    keyEvents: ['ev-forbidden-forest'],
    relatedCharacters: ['hagrid', 'harry', 'voldemort', 'narcissa', 'dumbledore']
  },
  {
    id: 'loc_chamber',
    name: '斯莱特林的密室',
    enName: 'Chamber of Secrets',
    region: '霍格沃茨黑湖正下方',
    type: '隐秘遗迹',
    description: '入口藏于二楼女生盥洗室刻有小蛇的铜水龙头之后，仅能由蛇佬腔开启。大厅尽头矗立萨拉查·斯莱特林巨石雕像，口中蛰伏千年蛇怪。',
    keyEvents: ['ev-chamber-1943', 'ev-chamber-reopen', 'ev-basilisk-diary', 'ev-battle-cup-diadem'],
    relatedCharacters: ['salazar', 'voldemort', 'harry', 'ginny', 'ron', 'hermione']
  },
  {
    id: 'loc_azkaban',
    name: '阿兹卡班监狱',
    enName: 'Azkaban Fortress',
    region: '北海孤岛',
    type: '巫师重狱',
    description: '由摄魂怪把守的阴森海上堡垒，能吸干囚犯一切快乐与希望直至神智崩溃；直到小天狼星创下独自越狱先例。',
    keyEvents: ['ev-sirius-azkaban', 'ev-sirius-escape'],
    relatedCharacters: ['sirius', 'bellatrix', 'barty_crouch_jr', 'lucius']
  },
  {
    id: 'loc_malfoy_manor',
    name: '马尔福庄园',
    enName: 'Malfoy Manor',
    region: '英格兰威尔特郡',
    type: '反派大本营',
    description: '铁艺大门与白孔雀庭院围绕的冷峻贵族豪宅，第二次巫师战争后期被伏地魔强行征用作食死徒总部，见证了多比最后的壮烈营救。',
    keyEvents: ['ev-malfoy-manor'],
    relatedCharacters: ['lucius', 'narcissa', 'draco', 'bellatrix', 'voldemort', 'dobby', 'harry']
  },
  {
    id: 'loc_shell_cottage',
    name: '贝壳小屋',
    enName: 'Shell Cottage',
    region: '康沃尔郡海边沙丘',
    type: '战时避风港',
    description: '比尔与芙蓉的洁白贝壳小屋，受赤胆忠心咒守护。海风轻抚的沙丘上长眠着自由的家养小精灵多比。',
    keyEvents: ['ev-malfoy-manor', 'ev-gringotts-break'],
    relatedCharacters: ['dobby', 'harry', 'hermione', 'ron', 'luna']
  }
];

export const POTIONS = [
  {
    id: 'pot_felix',
    name: '福灵剂（液体运气）',
    enName: 'Felix Felicis',
    difficulty: '极高（耗时六个月）',
    appearance: '如熔化黄金般晶莹闪烁，轻轻翻涌着不会溅出的液滴。',
    ingredients: '草蛉虫、蜗牛壳、百里香及极精密火候控制。',
    effect: '在药效持续期间令饮用者万事顺遂、直觉无比精准（过量服用会导致眩晕与盲目自信，严禁用于考试与体育竞赛）。',
    famousUse: '六年级哈利在魔药课凭混血王子笔记夺奖，后借它巧妙打动斯拉格霍恩交出魂器真实记忆。',
    relatedCharacters: ['harry', 'slughorn', 'snape']
  },
  {
    id: 'pot_polyjuice',
    name: '复方汤剂',
    enName: 'Polyjuice Potion',
    difficulty: '极高（需熬煮一个月）',
    appearance: '浓稠如泥浆，加入目标毛发后颜色与气味随其本性而变（如变成哈利时呈亮金色）。',
    ingredients: '草蛉虫（熬21天）、蚂蟥、流液草（满月采摘）、两耳草、非洲树蛇皮粉、双角兽角粉及目标身上的一部分。',
    effect: '令饮用者在一小时内完全化作他人容貌、声线与体型（不可用于变为动物）。',
    famousUse: '二年级调查马尔福、小巴蒂整年冒充穆迪、“七个波特”高空转移以及潜入魔法部和古灵阁。',
    relatedCharacters: ['hermione', 'barty_crouch_jr', 'harry', 'ron', 'moody']
  },
  {
    id: 'pot_veritaserum',
    name: '吐真剂',
    enName: 'Veritaserum',
    difficulty: '极高（需一个满月周期）',
    appearance: '无色无味，清澈如清水，极难察觉。',
    ingredients: '严格受魔法部管制的绝密配方。',
    effect: '堪称世间最强的真话药水，只需三滴即可迫使饮用者和盘托出心底最隐秘的真相。',
    famousUse: '1995年邓布利多以此撬开小巴蒂·克劳奇的阴谋；乌姆里奇亦曾企图向哈利茶中投药。',
    relatedCharacters: ['dumbledore', 'snape', 'barty_crouch_jr', 'umbridge']
  },
  {
    id: 'pot_amortentia',
    name: '迷情剂',
    enName: 'Amortentia',
    difficulty: '高阶',
    appearance: '散发珍珠母般温润光泽，上升着标志性的螺旋状白色蒸汽。',
    ingredients: '保密高阶爱情魔药。',
    effect: '虽不能制造真正的爱，却能激起极其强烈的迷恋与执念；对每个闻到者而言都会飘散其内心最喜爱的事物香气（哈利闻到糖浆馅饼、飞天扫帚木香与金妮的淡淡花香）。',
    famousUse: '梅洛普·冈特曾用它迷住麻瓜老里德尔生下伏地魔，这也是伏地魔一生无法理解爱的象征根源。',
    relatedCharacters: ['slughorn', 'hermione', 'harry', 'voldemort']
  },
  {
    id: 'pot_wolfsbane',
    name: '狼毒药剂',
    enName: 'Wolfsbane Potion',
    difficulty: '极高（需提前整整一周每日服用）',
    appearance: '冒着轻柔淡蓝色烟雾，味道极度苦涩难咽。',
    ingredients: '主要含附子（乌头草）及珍稀草药，发明者为达摩克利斯。',
    effect: '无法根治狼人症，但能让狼人在满月变身时保持清醒理智，化作一只温顺卷缩的普通巨狼而不会伤害人类。',
    famousUse: '第三学年斯内普每月忍住嫌恶，坚持为莱姆斯·卢平精准熬制此药。',
    relatedCharacters: ['lupin', 'snape']
  },
  {
    id: 'pot_living_death',
    name: '活地狱汤剂',
    enName: 'Draught of Living Death',
    difficulty: '高阶（N.E.W.T.级）',
    appearance: '色泽如纯水般澄澈透明（正确步骤需用银匕首挤压瞌睡豆而非切碎）。',
    ingredients: '水仙根粉、艾草浸液、缬草根与瞌睡豆汁。',
    effect: '令饮用者陷入犹如死亡般沉重深邃的长眠。',
    famousUse: '六年级魔药首课，哈利依照混血王子手写批注大获全胜并捧走福灵剂。',
    relatedCharacters: ['harry', 'slughorn', 'snape']
  },
  {
    id: 'pot_skelegro',
    name: '生骨灵',
    enName: 'Skele-Gro',
    difficulty: '中阶',
    appearance: '倒入杯中嘶嘶冒烟，口感宛如烧红的液态铁水。',
    ingredients: '药房秘方。',
    effect: '能在痛苦漫长的一夜之间令完全消失或缺失的骨骼重新生长齐整。',
    famousUse: '二年级魁地奇赛后洛哈特误令哈利整条右臂骨头消失，多亏庞弗雷夫人给他灌下生骨灵。',
    relatedCharacters: ['harry']
  },
  {
    id: 'pot_peace',
    name: '缓和剂',
    enName: 'Draught of Peace',
    difficulty: '中阶（O.W.L.必考）',
    appearance: '浓厚清亮的银白色蒸汽缭绕。',
    ingredients: '月亮石粉末、菟丝子糖浆与豪猪刺等。',
    effect: '平复极端焦虑、激动与恐慌情绪，用量过多会令人长睡不醒。',
    famousUse: '五年级备战O.W.L.考试高压时期，斯内普布置的经典考题魔药。',
    relatedCharacters: ['snape', 'harry', 'hermione']
  },
  {
    id: 'pot_pepperup',
    name: '提神剂',
    enName: 'Pepperup Potion',
    difficulty: '基础',
    appearance: '红色温热液体，饮后双耳会在数小时内持续喷出滚烫白烟。',
    ingredients: '二角兽角与曼德拉草等。',
    effect: '瞬间治愈感冒与风寒，迅速驱散全身寒气。',
    famousUse: '雨季以及金妮与哈利淋雨感冒后庞弗雷夫人最拿手的校医院常备药。',
    relatedCharacters: ['ginny', 'harry']
  },
  {
    id: 'pot_mandrake',
    name: '曼德拉草复活药剂',
    enName: 'Mandrake Restorative Draught',
    difficulty: '高阶',
    appearance: '青翠草本浓汤。',
    ingredients: '成熟曼德拉草根茎熬煮提炼。',
    effect: '唯一能解除蛇怪间接凝视所致石化的珍贵解药。',
    famousUse: '1993年5月斯普劳特教授终于培育成熟后，成功救醒赫敏、科林、洛丽丝夫人等所有石化受害者。',
    relatedCharacters: ['hermione', 'dumbledore']
  },
  {
    id: 'pot_elixir_life',
    name: '长生不老药',
    enName: 'Elixir of Life',
    difficulty: '传说级炼金药剂',
    appearance: '如宝石般清亮的琥珀金红琼浆。',
    ingredients: '必须借助唯一魔法石提炼。',
    effect: '令饮用者跨越生老病死延续寿命（须持续饮用，断药即会正常衰老逝去）。',
    famousUse: '尼可·勒梅夫妇存活超过六百五十岁，伏地魔第一学年梦寐以求的复活捷径。',
    relatedCharacters: ['dumbledore', 'voldemort']
  },
  {
    id: 'pot_emerald',
    name: '岩洞绝望毒药（祖母绿药水）',
    enName: 'Drink of Despair',
    difficulty: '极高（伏地魔自创黑魔法）',
    appearance: '幽暗如祖母绿般微微荧光闪烁，普通咒语无法舀取消除。',
    ingredients: '未知黑魔法剧毒材料。',
    effect: '令饮用者陷入最可怕往昔噩梦与撕心裂肺的灼渴痛苦，使体能瞬间崩溃却不立即致死。',
    famousUse: '雷古勒斯（1979）与邓布利多（1997）先后以惊人意志力喝干整盆毒药触及斯莱特林挂坠盒。',
    relatedCharacters: ['dumbledore', 'regulus', 'voldemort', 'harry']
  }
];

export const CREATURES = [
  {
    id: 'cr_basilisk',
    name: '蛇怪（蛇中之王）',
    enName: 'Basilisk',
    rating: 'XXXXX',
    ratingLabel: '已知杀手 / 无法驯服',
    habitat: '斯莱特林密室及地下暗管',
    traits: '由公鸡蛋在癞蛤蟆身下孵化，身长逾五十英尺，寿命长达千年。直视其黄色巨眼者瞬间毙命，间接映照（如镜面、水面、相机镜头）则化作石化。',
    weaknesses: '极其畏惧蜘蛛与公鸡啼鸣（闻声即死）；尖牙蕴含极烈剧毒，是销毁魂器的稀世兵器。',
    notableIndividuals: '萨拉查·斯莱特林封印于密室的千年蛇怪（1993年被哈利斩杀）。',
    relatedCharacters: ['salazar', 'voldemort', 'harry', 'hermione', 'ron']
  },
  {
    id: 'cr_dementor',
    name: '摄魂怪',
    enName: 'Dementor',
    rating: 'XXXXX',
    ratingLabel: '非存在类黑暗生物',
    habitat: '阿兹卡班孤岛（战争期肆虐全英）',
    traits: '披破烂黑斗篷的无面滑行幽影，所过之处阳光黯淡、寒冰凝结，能吸食人类一切快乐记忆；“摄魂怪之吻”可彻底抽干灵魂留下一具空壳。',
    weaknesses: '唯有强大纯洁的“呼神护卫”守护神咒方能击退，巧克力可缓解事后寒战。',
    notableIndividuals: '曾任阿兹卡班看守，后集体倒戈效忠伏地魔。',
    relatedCharacters: ['harry', 'lupin', 'sirius', 'barty_crouch_jr', 'umbridge']
  },
  {
    id: 'cr_dragon',
    name: '火龙（匈牙利树蜂 / 乌克兰铁肚皮等）',
    enName: 'Dragon',
    rating: 'XXXXX',
    ratingLabel: '极度危险 / 难以驾驭',
    habitat: '全球秘密火龙保护区与古灵阁地底',
    traits: '最负盛名也最难藏匿的巨兽，鳞片坚硬抵御绝大多数单人魔咒，口喷灼热龙焰。其中匈牙利树蜂最具攻击性，乌克兰铁肚皮则是体型最庞大的龙种。',
    weaknesses: '双目相对脆弱；需多名精英巫师齐发“昏昏倒地”方能压制。',
    notableIndividuals: '诺伯（海格偷孵的挪威脊背龙）、三强争霸赛匈牙利树蜂、古灵阁盲眼守库铁肚皮。',
    relatedCharacters: ['hagrid', 'harry', 'hermione', 'ron']
  },
  {
    id: 'cr_acromantula',
    name: '八眼巨蛛',
    enName: 'Acromantula',
    rating: 'XXXXX',
    ratingLabel: '已知食人巨兽',
    habitat: '婆罗洲丛林及霍格沃茨禁林深处',
    traits: '身形如小象般庞大、生有八只黑眼与剧毒螯牙，能吐出人类语言且极具智慧。',
    weaknesses: '本能地极度恐惧其天敌——蛇怪。',
    notableIndividuals: '海格亲手抚养的阿拉戈克（死后被斯拉格霍恩采集价值连城的毒液）。',
    relatedCharacters: ['hagrid', 'harry', 'ron', 'slughorn']
  },
  {
    id: 'cr_werewolf',
    name: '狼人',
    enName: 'Werewolf',
    rating: 'XXXXX',
    ratingLabel: '满月期间极度危险',
    habitat: '人类社会边缘',
    traits: '平日与常人无异，仅在满月之夜丧失人类理智转化为狰狞食人魔狼；被咬伤者将终身染毒并深受巫师界歧视排挤。',
    weaknesses: '狼毒药剂可保持其变身期理智；月光散去即恢复人身。',
    notableIndividuals: '莱姆斯·卢平、凶残恶名昭彰的芬里尔·格雷伯克。',
    relatedCharacters: ['lupin', 'tonks', 'dumbledore']
  },
  {
    id: 'cr_phoenix',
    name: '凤凰',
    enName: 'Phoenix',
    rating: 'XXXX',
    ratingLabel: '危险难驯 / 极其忠贞',
    habitat: '埃及、印度与中国高峰（稀有伴侣）',
    traits: '羽色绯红缀金，衰老时自燃化灰并从灰烬中涅槃重生；尾羽是最稀罕的魔杖杖芯材料，泪水可瞬间治愈蛇怪剧毒等致命伤痛，更能背负远超自身的重量翱翔天际。',
    weaknesses: '几乎不死，仅随宿主终老而远走。',
    notableIndividuals: '邓布利多的传奇伴侣福克斯（1997年哀歌送别校长后展翅远逝）。',
    relatedCharacters: ['dumbledore', 'harry', 'voldemort']
  },
  {
    id: 'cr_thestral',
    name: '夜骐',
    enName: 'Thestral',
    rating: 'XXXX',
    ratingLabel: '被误解的温顺异兽',
    habitat: '霍格沃茨禁林马群',
    traits: '身形骨瘦如柴、通体漆黑并展有巨大蝙蝠肉翼的飞马；唯有亲眼目睹并直面理解“死亡”的巫师方能看见它们的真身，方向感绝佳。',
    weaknesses: '虽被世人误作不祥，实则极度温驯聪慧并忠于骑手。',
    notableIndividuals: '载着哈利与五名DA成员飞往伦敦魔法部的禁林夜骐群。',
    relatedCharacters: ['harry', 'luna', 'hagrid']
  },
  {
    id: 'cr_centaur',
    name: '马人',
    enName: 'Centaur',
    rating: 'XXXX',
    ratingLabel: '高智慧部族（自请归入野兽）',
    habitat: '霍格沃茨禁林等隐秘森林',
    traits: '上身为人、下身为马，精擅弓箭、治愈术与观星占卜，极度自尊且轻视人类短浅的狭隘。',
    weaknesses: '极度反感人类轻蔑指使或践踏其领地。',
    notableIndividuals: '两度救援并担任占卜课教授的费伦泽、部落领袖玛格瑞与贝恩。',
    relatedCharacters: ['dumbledore', 'hagrid', 'umbridge', 'harry']
  },
  {
    id: 'cr_hippogriff',
    name: '鹰头马身有翼兽',
    enName: 'Hippogriff',
    rating: 'XXX',
    ratingLabel: '有能力巫师可应对',
    habitat: '全球山地与霍格沃茨草场',
    traits: '前身为雄鹰羽翼与利爪、后身为骏马躯体的高傲飞行兽。接近前必须凝视双眸并深深鞠躬，待它回礼方能触碰骑乘。',
    weaknesses: '绝不容许任何轻慢与侮辱性言语。',
    notableIndividuals: '巴克比克（后改名“枯萎翼”，获哈利与赫敏救下并成为小天狼星逃亡坐骑）。',
    relatedCharacters: ['hagrid', 'harry', 'hermione', 'sirius', 'draco']
  },
  {
    id: 'cr_boggart',
    name: '博格特',
    enName: 'Boggart',
    rating: 'XXX',
    ratingLabel: '形态变换幽灵体',
    habitat: '阴暗密闭的衣柜、抽屉与地窖',
    traits: '无人知晓它独处时的本来面目，一旦有人靠近便立刻幻化成观察者心底最深切恐惧的形象。',
    weaknesses: '极其畏惧笑声与“滑稽滑稽（Riddikulus）”魔咒。',
    notableIndividuals: '哈利眼中化作摄魂怪，卢平眼中化作满月，莫丽眼中化作家人尸首。',
    relatedCharacters: ['lupin', 'harry', 'neville', 'molly', 'hermione']
  },
  {
    id: 'cr_house_elf',
    name: '家养小精灵',
    enName: 'House-Elf',
    rating: 'XXX',
    ratingLabel: '智慧族群 / 强悍古魔力',
    habitat: '古老纯血豪门与霍格沃茨大厨房',
    traits: '蝙蝠大耳、圆瞪巨眼、身着枕套破布，能施展无视霍格沃茨反移形结界的高阶无杖精灵魔法。祖传契约规定唯有收到主人赐予的衣物方可解除奴役。',
    weaknesses: '世代被灌输绝对服从观念，违命须疯狂自罚。',
    notableIndividuals: '渴望自由的多比、忠念雷古勒斯的克利切、可怜忠诚的闪闪。',
    relatedCharacters: ['dobby', 'kreacher', 'hermione', 'harry', 'regulus', 'helga']
  },
  {
    id: 'cr_goblin',
    name: '妖精',
    enName: 'Goblin',
    rating: 'XXXX',
    ratingLabel: '独立聪慧族群',
    habitat: '古灵阁及妖精秘冶工坊',
    traits: '矮小瘦长、黑眸精光闪烁，独占魔法界银币制造、金库运维与顶级武器锻造技艺；坚信物品真正归属权永远属于“制造者”而非购买者。',
    weaknesses: '与巫师积怨千年，常因魔杖使用禁令与文物归属产生激烈冲突。',
    notableIndividuals: '拉环（协助又反水铁三角的古灵阁妖精）、传奇铁匠拉格努克一世。',
    relatedCharacters: ['godric', 'harry', 'hermione', 'ron', 'flitwick']
  },
  {
    id: 'cr_fluffy',
    name: '三头犬（路威）',
    enName: 'Three-Headed Dog (Fluffy)',
    rating: 'XXXX',
    ratingLabel: '极度凶猛的看门巨犬',
    habitat: '1991—1992学年守卫魔法石活板门',
    traits: '源自希腊神犬血统，拥有三颗巨大咆哮的头颅，任何妄图闯入活板门者瞬间沦为口粮。',
    weaknesses: '只要轻奏一曲悠扬音乐，三颗头颅就会齐齐垂落进入鼾声如雷的甜美沉睡。',
    notableIndividuals: '海格在猪头酒吧从希腊人手里买下的爱犬“路威”。',
    relatedCharacters: ['hagrid', 'harry', 'ron', 'hermione']
  },
  {
    id: 'cr_niffler',
    name: '嗅嗅',
    enName: 'Niffler',
    rating: 'XXX',
    ratingLabel: '温驯却极易拆家',
    habitat: '不列颠地下深穴',
    traits: '漆黑绒毛、鸭嘴扁吻，对一切闪闪发光的金币与珠宝有着狂热执念，腹部暗藏容量惊人的无痕伸展储物袋。',
    weaknesses: '极易为了追逐闪光饰品掀翻整座屋子，不宜养在家中。',
    notableIndividuals: '四年级海格神奇动物保护课的寻宝比赛明星，以及双胞胎投进乌姆里奇办公室捣乱的嗅嗅。',
    relatedCharacters: ['hagrid', 'fred', 'george', 'umbridge']
  }
];
