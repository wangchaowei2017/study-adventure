// ============================================================
// 小勇士学科大冒险 - 分年级学科题库与动态出题引擎
// 重点深度适配：二年级上册（人教版），并覆盖一至六年级
// ============================================================

const GRADES = [
  { id: 'g1_1', label: '一年级上' },
  { id: 'g1_2', label: '一年级下' },
  { id: 'g2_1', label: '二年级上' }, // 默认选中
  { id: 'g2_2', label: '二年级下' },
  { id: 'g3_1', label: '三年级上' },
  { id: 'g3_2', label: '三年级下' },
  { id: 'g4',   label: '四年级' },
  { id: 'g56',  label: '五六年级' }
];

const SUBJECT_META = {
  chinese: { label: '📖 语文', color: '#dc2626', bg: '#fee2e2' },
  math:    { label: '🔢 数学', color: '#1d4ed8', bg: '#dbeafe' },
  english: { label: '🔤 英语', color: '#7e22ce', bg: '#f3e8ff' }
};

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 生成3个不重复的数值干扰项
function makeNumericOptions(ans, spread = 10, minVal = 0) {
  const set = new Set([ans]);
  const offsets = [-10, -9, -2, -1, 1, 2, 9, 10, -3, 3, -5, 5];
  let guard = 0;
  while (set.size < 4 && guard < 80) {
    guard++;
    let cand;
    if (guard < 25) {
      cand = ans + pick(offsets);
    } else {
      cand = ans + randInt(-spread, spread);
    }
    if (cand >= minVal && cand !== ans) {
      set.add(cand);
    }
  }
  while (set.size < 4) {
    set.add(ans + set.size + 1);
  }
  return shuffle(Array.from(set).map(String));
}

// ============================================================
// 静态精选语文题库（按年级）
// ============================================================
const CHINESE_BANK = {
  g1_1: [
    { category: '反义词', q: '“大”的反义词是哪一个？', options: ['小', '多', '高', '长'], answer: '小', explain: '“大”和“小”是一对反义词。' },
    { category: '反义词', q: '“上”的反义词是哪一个？', options: ['下', '左', '前', '里'], answer: '下', explain: '“上”和“下”意思相反。' },
    { category: '量词搭配', q: '一（ ）小鸟在天上飞。', options: ['只', '头', '棵', '本'], answer: '只', explain: '小鸟一般用量词“只”。' },
    { category: '量词搭配', q: '一（ ）书放在桌子上。', options: ['本', '只', '条', '朵'], answer: '本', explain: '书本用量词“本”。' },
    { category: '古诗名句', q: '鹅，鹅，鹅，曲项向天（ ）。', options: ['歌', '飞', '笑', '唱'], answer: '歌', explain: '出自《咏鹅》：鹅，鹅，鹅，曲项向天歌。' },
    { category: '古诗名句', q: '远看山有色，近听（ ）无声。', options: ['水', '风', '鸟', '雨'], answer: '水', explain: '出自《画》：远看山有色，近听水无声。' },
    { category: '识字辨析', q: '“明”字是由“日”和（ ）组成的。', options: ['月', '木', '火', '口'], answer: '月', explain: '日+月=明，表示明亮。' },
    { category: '识字辨析', q: '下面哪一个是水果？', options: ['苹果', '萝卜', '白菜', '土豆'], answer: '苹果', explain: '苹果是水果，其他三个是蔬菜。' }
  ],
  g1_2: [
    { category: '古诗名句', q: '床前明月光，疑是地上（ ）。', options: ['霜', '雪', '水', '草'], answer: '霜', explain: '出自李白《静夜思》：床前明月光，疑是地上霜。' },
    { category: '古诗名句', q: '春眠不觉晓，处处闻啼（ ）。', options: ['鸟', '虫', '风', '雨'], answer: '鸟', explain: '出自孟浩然《春晓》：处处闻啼鸟。' },
    { category: '古诗名句', q: '小荷才露尖尖角，早有（ ）立上头。', options: ['蜻蜓', '蝴蝶', '蜜蜂', '青蛙'], answer: '蜻蜓', explain: '出自杨万里《小池》。' },
    { category: '形近字', q: '今天天气真（ ）朗！', options: ['晴', '清', '请', '情'], answer: '晴', explain: '天气晴朗和太阳有关，用日字旁的“晴”。' },
    { category: '形近字', q: '小河里的水真（ ）澈！', options: ['清', '晴', '请', '情'], answer: '清', explain: '河水清澈和水有关，用三点水的“清”。' },
    { category: '反义词', q: '“古”的反义词是（ ）。', options: ['今', '老', '旧', '早'], answer: '今', explain: '“古”对“今”，古今相对。' },
    { category: '量词搭配', q: '一（ ）彩虹挂在天空。', options: ['道', '只', '棵', '把'], answer: '道', explain: '彩虹通常说“一道彩虹”。' },
    { category: '词语积累', q: '形容春天的成语是（ ）。', options: ['春回大地', '冰天雪地', '秋高气爽', '烈日炎炎'], answer: '春回大地', explain: '“春回大地”形容春天到来、生机勃勃。' }
  ],
  // 重点：人教版二年级上册全覆盖！
  g2_1: [
    // 古诗名句（二上必背）
    { category: '二上古诗', q: '墙角数枝梅，凌寒独自（ ）。', options: ['开', '香', '来', '雪'], answer: '开', explain: '出自王安石《梅花》：墙角数枝梅，凌寒独自开。' },
    { category: '二上古诗', q: '遥知不是雪，为有（ ）来。', options: ['暗香', '清风', '寒梅', '花香'], answer: '暗香', explain: '出自王安石《梅花》：遥知不是雪，为有暗香来。' },
    { category: '二上古诗', q: '路人借问遥招手，怕得鱼惊不（ ）。', options: ['应人', '敢言', '回头', '出声'], answer: '应人', explain: '出自胡令能《小儿垂钓》：怕得鱼惊不应人。' },
    { category: '二上古诗', q: '白日依山尽，黄河入（ ）流。', options: ['海', '江', '天', '山'], answer: '海', explain: '出自王之涣《登鹳雀楼》：白日依山尽，黄河入海流。' },
    { category: '二上古诗', q: '欲穷千里目，更上一（ ）。', options: ['层楼', '座山', '重天', '台阶'], answer: '层楼', explain: '出自《登鹳雀楼》：欲穷千里目，更上一层楼。' },
    { category: '二上古诗', q: '飞流直下三千尺，疑是（ ）落九天。', options: ['银河', '白云', '天河', '星光'], answer: '银河', explain: '出自李白《望庐山瀑布》：疑是银河落九天。' },
    { category: '二上古诗', q: '千山鸟飞绝，万径人（ ）灭。', options: ['踪', '影', '声', '迹'], answer: '踪', explain: '出自柳宗元《江雪》：千山鸟飞绝，万径人踪灭。' },
    { category: '二上古诗', q: '孤舟蓑笠翁，独钓寒江（ ）。', options: ['雪', '水', '月', '风'], answer: '雪', explain: '出自《江雪》：独钓寒江雪。' },
    { category: '二上古诗', q: '天苍苍，野茫茫，风吹草低见（ ）。', options: ['牛羊', '牛马', '花香', '白云'], answer: '牛羊', explain: '出自北朝民歌《敕勒歌》：风吹草低见牛羊。' },
    { category: '二上古诗', q: '危楼高百尺，手可摘（ ）。', options: ['星辰', '明月', '白云', '太阳'], answer: '星辰', explain: '出自李白《夜宿山寺》：危楼高百尺，手可摘星辰。' },
    { category: '二上古诗', q: '不敢高声语，恐惊（ ）人。', options: ['天上', '山中', '林间', '楼下'], answer: '天上', explain: '出自《夜宿山寺》：不敢高声语，恐惊天上人。' },

    // 形近字与选字填空
    { category: '选字填空', q: '公（ ）里开满了五颜六色的花。', options: ['园', '圆', '元', '远'], answer: '园', explain: '“公园”表示游玩的地方，用“园”；“圆”表示形状。' },
    { category: '选字填空', q: '中秋节的月亮又大又（ ）。', options: ['圆', '园', '远', '院'], answer: '圆', explain: '形容月亮的形状用“圆”。' },
    { category: '选字填空', q: '我（ ）作业非常认真。', options: ['做', '作', '坐', '座'], answer: '做', explain: '“做作业”表示动作，用单人旁的“做”。' },
    { category: '选字填空', q: '放学回家，我要先完成家庭（ ）业。', options: ['作', '做', '坐', '座'], answer: '作', explain: '“作业”是固定词语，用“作”。' },
    { category: '选字填空', q: '请大家（ ）在自己的位置上。', options: ['坐', '座', '做', '作'], answer: '坐', explain: '“坐”表示坐下的动作，“座”表示座位。' },
    { category: '选字填空', q: '出门前，妈妈让我（ ）好红领巾。', options: ['戴', '带', '代', '待'], answer: '戴', explain: '穿戴在身上的物品（帽子、红领巾、眼镜）用“戴”。' },
    { category: '选字填空', q: '去郊游时，我（ ）了一瓶矿泉水。', options: ['带', '戴', '代', '待'], answer: '带', explain: '随身携带物品用“带”。' },
    { category: '选字填空', q: '请你（ ）说一遍，我刚才没听清。', options: ['再', '在', '正', '早'], answer: '再', explain: '表示又一次用“再”；表示地点或正在进行用“在”。' },
    { category: '选字填空', q: '小猫正（ ）阳光下睡午觉。', options: ['在', '再', '载', '早'], answer: '在', explain: '“正在”表示动作进行中，用“在”。' },
    { category: '选字填空', q: '我家离学校很（ ），走路只要五分钟。', options: ['近', '进', '尽', '静'], answer: '近', explain: '距离短用“近”；往里走用“进”。' },
    { category: '选字填空', q: '小朋友们排着队走（ ）了教室。', options: ['进', '近', '尽', '静'], answer: '进', explain: '“走进”表示向里面移动，用“进”。' },
    { category: '选字填空', q: '下课了，操场上真热（ ）啊！', options: ['闹', '市', '门', '心'], answer: '闹', explain: '“热闹”是二年级上册常见词语。' },

    // 量词与动词搭配（《场景歌》《拍手歌》等）
    { category: '二上量词', q: '一（ ）海鸥，一（ ）沙滩。', options: ['只 / 片', '条 / 块', '群 / 座', '只 / 棵'], answer: '只 / 片', explain: '出自《场景歌》：一只海鸥，一片沙滩。' },
    { category: '二上量词', q: '一（ ）军舰，一（ ）帆船。', options: ['艘 / 条', '只 / 辆', '架 / 艘', '列 / 条'], answer: '艘 / 条', explain: '出自《场景歌》：一艘军舰，一条帆船。' },
    { category: '二上量词', q: '一（ ）翠竹，一（ ）飞鸟。', options: ['丛 / 群', '棵 / 只', '片 / 条', '把 / 群'], answer: '丛 / 群', explain: '出自《场景歌》：一丛翠竹，一群飞鸟。' },
    { category: '二上量词', q: '一（ ）铜号，一（ ）“红领巾”。', options: ['把 / 队', '只 / 群', '支 / 个', '把 / 片'], answer: '把 / 队', explain: '出自《场景歌》：一把铜号，一队“红领巾”。' },
    { category: '动词搭配', q: '下面的搭配哪一个最准确？（ ）京戏', options: ['唱', '弹', '画', '捏'], answer: '唱', explain: '出自《语文园地》：唱京戏、弹钢琴、画图画、捏泥人。' },
    { category: '动词搭配', q: '下面的搭配哪一个最准确？（ ）围棋', options: ['下', '滑', '滚', '荡'], answer: '下', explain: '下围棋、滑滑梯、滚铁环、荡秋千。' },

    // 课文成语与寓言
    { category: '二上成语', q: '青蛙坐在井底看天，觉得天只有井口那么大，这个成语叫（ ）。', options: ['坐井观天', '狐假虎威', '井底之水', '刻舟求剑'], answer: '坐井观天', explain: '《坐井观天》比喻眼光狭小，看到的有限。' },
    { category: '二上成语', q: '狐狸借着老虎的威风把百兽吓跑了，这个成语叫（ ）。', options: ['狐假虎威', '虎头蛇尾', '画蛇添足', '守株待兔'], answer: '狐假虎威', explain: '《狐假虎威》比喻依仗别人的势力欺压人。' },
    { category: '二上成语', q: '成语填空：名（ ）古迹', options: ['胜', '盛', '生', '声'], answer: '胜', explain: '“名胜古迹”指风景优美和有古代遗迹的著名地方（《日月潭》）。' },
    { category: '二上成语', q: '成语填空：百花争（ ）', options: ['艳', '颜', '言', '燕'], answer: '艳', explain: '“百花争艳”形容各种花朵竞相开放、十分美丽。' },
    { category: '二上成语', q: '成语填空：风（ ）雨顺', options: ['调', '吹', '和', '平'], answer: '调', explain: '“风调雨顺”形容风雨适合农时，年景好。' },
    { category: '二上成语', q: '成语填空：四海为（ ）', options: ['家', '友', '邻', '乐'], answer: '家', explain: '出自《植物妈妈有办法》：孩子如果已经长大，就得告别妈妈，四海为家。' },
    { category: '二上成语', q: '成语填空：自（ ）自语', options: ['言', '说', '话', '念'], answer: '言', explain: '“自言自语”指自己对自己说话（《我要的是葫芦》）。' },

    // 多音字与拼音
    { category: '多音字', q: '“好客”中的“好”读音是（ ）。', options: ['hào', 'hǎo', 'hāo', 'háo'], answer: 'hào', explain: '表示喜爱、热情时读第四声 hào，如好客、爱好。' },
    { category: '多音字', q: '“水分”中的“分”读音是（ ）。', options: ['fèn', 'fēn', 'fěn', 'fén'], answer: 'fèn', explain: '“水分”表示成分，读第四声 fèn。' },
    { category: '多音字', q: '“重新”中的“重”读音是（ ）。', options: ['chóng', 'zhòng', 'zhōng', 'chōng'], answer: 'chóng', explain: '表示再一次时读 chóng，如重新、重复。' },
    { category: '多音字', q: '“纳闷”中的“闷”读音是（ ）。', options: ['mèn', 'mēn', 'mén', 'měn'], answer: 'mèn', explain: '“纳闷”表示疑惑不解，读第四声 mèn。' },
    { category: '多音字', q: '“一转眼”中的“转”读音是（ ）。', options: ['zhuǎn', 'zhuàn', 'zhuan', 'zhuān'], answer: 'zhuǎn', explain: '“一转眼”表示时间很短，读第三声 zhuǎn。' },

    // 课文常识、标点与2024新版统编版二年级上册同步重点
    { category: '课文知识', q: '蒲公英妈妈靠（ ）把种子传播到四面八方。', options: ['风', '太阳晒', '小动物皮毛', '流水'], answer: '风', explain: '《植物妈妈有办法》：蒲公英靠风，苍耳靠动物，豌豆靠太阳晒。' },
    { category: '课文知识', q: '《曹冲称象》中，曹冲用（ ）代替大象的重量来称。', options: ['石头', '沙子', '木头', '水桶'], answer: '石头', explain: '曹冲先看大象上船后水面画线，再装石头到画线处称石头重量。' },
    { category: '新版课文', q: '课文《彩虹》中的“我”想为家人做很多事，下面哪一项是课文中【没有】提到的？', options: ['画画让妹妹开心', '在彩虹桥上洒水为爸爸浇田', '拿镜子照着妈妈梳头', '荡秋千让哥哥高兴'], answer: '画画让妹妹开心', explain: '《彩虹》中“我”想帮爸爸浇田、照妈妈梳头、让哥哥看我荡秋千高兴，没有提到给妹妹画画。' },
    { category: '新版课文', q: '读了《数星星的孩子》，我们知道张衡长大后成了著名的（ ）。', options: ['天文学家', '画家', '诗人', '旅行家'], answer: '天文学家', explain: '张衡刻苦钻研天文，后来成了汉朝著名的天文学家。' },
    { category: '新版课文', q: '《去外婆家》一文中，下面哪一项【不是】外婆家吸引“我”的地方？', options: ['外婆家那里有一个大型游乐场', '外婆给我留山楂、柿子或毛栗子', '屋后的山上有小山雀', '屋后的山上有各种野花'], answer: '外婆家那里有一个大型游乐场', explain: '《去外婆家》写了外婆留的山楂柿子毛栗子，以及屋后山上的小山雀和野花，没有大型游乐场。' },
    { category: '古诗赏析', q: '古诗《小儿垂钓》的作者是（ ）代诗人（ ）。', options: ['唐 / 胡令能', '宋 / 王安石', '唐 / 李白', '唐 / 柳宗元'], answer: '唐 / 胡令能', explain: '《小儿垂钓》是唐代诗人胡令能的作品。' },
    { category: '古诗赏析', q: '《小儿垂钓》中，下列词语解释【错误】的一项是（ ）。', options: ['垂纶：挂着风筝', '借问：向人打听', '垂纶：钓鱼', '稚子：幼稚的孩子'], answer: '垂纶：挂着风筝', explain: '“垂纶”的意思是把钓鱼线垂到水里，也就是“钓鱼”。' },
    { category: '古诗赏析', q: '《小儿垂钓》中，小儿“不应人”（不回答路人）的原因是（ ）。', options: ['怕吓走了鱼儿', '没有礼貌', '草遮住了，看不见路人', '路人不讲礼貌'], answer: '怕吓走了鱼儿', explain: '“怕得鱼惊不应人”意思是害怕声音吓跑水里的鱼儿，才远远招手不作声。' },
    { category: '古诗赏析', q: '《小儿垂钓》中的“蓬头稚子”是一个（ ）的孩子。', options: ['专心垂钓、天真可爱', '没有礼貌', '贪玩粗心', '胆小怕生'], answer: '专心垂钓、天真可爱', explain: '小男孩虽然头发乱蓬蓬的，但钓鱼十分专心，天真又可爱。' },
    { category: '读书名言', q: '下面哪一句是高尔基关于读书的名言？', options: ['书籍是人类进步的阶梯。', '欲穷千里目，更上一层楼。', '树高百尺，叶落归根。', '有山皆图画，无水不文章。'], answer: '书籍是人类进步的阶梯。', explain: '高尔基名言：书籍是人类进步的阶梯。' },
    { category: '词语分类', q: '下面哪一个词语和其他四个【不是】同一类？白云、乌云、星星、朝霞、晚霞', options: ['星星', '乌云', '朝霞', '晚霞'], answer: '星星', explain: '白云、乌云、朝霞、晚霞都是云霞天象，只有“星星”是星体，不是同一类。' },
    { category: '词语分类', q: '下面哪一个词语和其他四个【不是】同一类？雨点、霜冻、雪花、云彩、冰雹', options: ['云彩', '霜冻', '雪花', '冰雹'], answer: '云彩', explain: '雨点、霜冻、雪花、冰雹都是落在地面上的降水或凝结现象，云彩飘在天上，不是同一类。' },
    { category: '词语分类', q: '下面哪一个词语和其他四个【不是】同一类？小溪、河流、湖泊、海洋、泉水', options: ['湖泊', '小溪', '河流', '泉水'], answer: '湖泊', explain: '小溪、河流、海洋、泉水多强调流动的水体，湖泊是相对静止的陆地水域（试卷易错点）。' },
    { category: '词语积累', q: '下面哪一组词语全部都是描写【春天】的？', options: ['春暖花开 / 春色满园', '冰天雪地 / 鹅毛大雪', '秋高气爽 / 金桂飘香', '烈日炎炎 / 骄阳似火'], answer: '春暖花开 / 春色满园', explain: '春暖花开、春色满园、百花争艳、花红柳绿都是描写春天的四字词语。' },
    { category: '动词搭配', q: '下面动词搭配全部正确的一组是（ ）。', options: ['练舞蹈 / 荡秋千 / 捏泥人', '唱舞蹈 / 弹秋千 / 画泥人', '捏舞蹈 / 唱秋千 / 练泥人', '打舞蹈 / 滚秋千 / 跳泥人'], answer: '练舞蹈 / 荡秋千 / 捏泥人', explain: '正确搭配：练舞蹈、唱京戏、荡秋千、捏泥人。' },
    { category: '标点符号', q: '“这棵树的叶子真奇怪（ ）是什么树呢（ ）”括号里依次应填（ ）。', options: ['， / ？', '。 / ！', '！ / 。', '？ / ，'], answer: '， / ？', explain: '前半句停顿用逗号“，”，后半句有疑问词“什么……呢”用问号“？”。' },
    { category: '标点符号', q: '“我拿着圆圆的月亮照着您梳头（ ）您高兴吗（ ）”括号里依次应填（ ）。', options: ['， / ？', '。 / 。', '？ / ！', '， / 。'], answer: '， / ？', explain: '“您高兴吗”是疑问句，末尾用问号“？”，中间停顿用逗号“，”。' },
    { category: '标点符号', q: '“他刻苦钻研天文（ ）后来成了著名的天文学家（ ）”括号里依次应填（ ）。', options: ['， / 。', '， / ？', '！ / 。', '。 / ？'], answer: '， / 。', explain: '这是一个陈述句，中间用逗号“，”，结尾用句号“。”。' },
    { category: '标点符号', q: '“这棵树真高啊（ ）”括号里应该填什么标点？', options: ['！', '？', '，', '、'], answer: '！', explain: '带有强烈赞叹语气的句子末尾用感叹号“！”。' },
    { category: '阅读理解', q: '短文《菜园里的朋友》：“金灿灿的花盘朝着太阳笑”，对这句话理解正确的是（ ）。', options: ['向日葵的花瓣金黄，朝着太阳生长', '向日葵会像人一样对着太阳哈哈大笑', '太阳把花盘照得发亮', '花盘长得像太阳一样圆'], answer: '向日葵的花瓣金黄，朝着太阳生长', explain: '这里用了拟人修辞，“朝着太阳笑”生动写出向日葵金黄的花盘迎着太阳生长的样子。' },
    { category: '阅读理解', q: '短文《菜园里的朋友》：菜粉蝶的翅膀像两片（ ），在黄瓜架间（ ）。', options: ['小扇子 / 穿来穿去', '小船儿 / 游来游去', '小白云 / 飘来飘去', '小树叶 / 跑来跑去'], answer: '小扇子 / 穿来穿去', explain: '原文：菜粉蝶的翅膀像两片小扇子，一开一合，在黄瓜架间穿来穿去。' },
    { category: '阅读理解', q: '短文《菜园里的朋友》：外婆把向日葵瓜子塞进“我”的口袋里，是为了什么？', options: ['让我带回家炒熟了当零食', '防止瓜子被小鸟吃掉', '让我种在自家院子里', '让我送给菜粉蝶吃'], answer: '让我带回家炒熟了当零食', explain: '原文外婆说：“带回家，炒熟了当零嘴儿！”零嘴儿就是零食。' },
    { category: '反义词', q: '“温和”的反义词是（ ）。', options: ['暴躁', '温暖', '开心', '安静'], answer: '暴躁', explain: '出自《我是什么》：有时候我很温和，有时候我却很暴躁。' },
    { category: '近义词', q: '“闻名中外”中“闻名”的近义词是（ ）。', options: ['著名', '听见', '安静', '奇妙'], answer: '著名', explain: '“闻名”就是“著名、有名”的意思（《黄山奇石》）。' },

    // ===== 拓展多样化题型（参考期末/单元卷形式，不拘泥于课本） =====
    // 1. 课外微阅读理解（短文精读）
    { category: '课外微阅读', q: '【微阅读】“秋风一吹，果园热闹极了！红彤彤的苹果像小灯笼挂满枝头，黄澄澄的梨子笑弯了腰。”句中把苹果比作了（ ）。', options: ['小灯笼', '小太阳', '小皮球', '小红花'], answer: '小灯笼', explain: '“红彤彤的苹果像小灯笼挂满枝头”是比喻句，把苹果比作小灯笼。' },
    { category: '课外微阅读', q: '【微阅读】“黄澄澄的梨子笑弯了腰。”这句话用了什么修辞？写出了什么？', options: ['拟人，写出梨子又大又多把枝条压弯了', '比喻，写出梨子长得像人的腰', '拟人，写出梨子真的会哈哈大笑', '夸张，写出梨子味道很酸'], answer: '拟人，写出梨子又大又多把枝条压弯了', explain: '把梨子当成人一样“笑弯了腰”，是拟人手法，生动写出丰收的景象。' },
    { category: '课外微阅读', q: '【微阅读】“雨停了，地上留下一面面亮晶晶的小水洼。一只小麻雀飞过来，对着水洼照了照，歪着脑袋整理羽毛。”小麻雀把小水洼当成了（ ）。', options: ['小镜子', '游泳池', '小饭碗', '游乐场'], answer: '小镜子', explain: '小麻雀对着亮晶晶的水洼“照了照”并整理羽毛，说明它把水洼当成了小镜子。' },
    { category: '课外微阅读', q: '【微阅读】“一只小蚂蚁发现了一块大面包屑，它试着搬了搬，纹丝不动。于是它赶紧跑回洞口，叫来十几只伙伴，大家喊着号子一起把面包屑抬回了家。”这个故事告诉我们（ ）。', options: ['团结合作力量大', '小蚂蚁力气很小', '面包屑太重了不能吃', '遇到困难应该马上放弃'], answer: '团结合作力量大', explain: '一只蚂蚁搬不动，大家一起合作就抬回了家，说明“人多力量大、团结合作”。' },
    { category: '课外微阅读', q: '【微阅读】“变色龙爬到绿树叶上，皮肤就变成翠绿色；爬到棕色树干上，又变成深棕色。这样，老鹰从天上飞过就很难发现它了。”变色龙变色主要是为了（ ）。', options: ['隐藏自己、保护安全', '参加森林舞会', '让自己变得更暖和', '吓跑其他小昆虫'], answer: '隐藏自己、保护安全', explain: '变色龙让身体颜色和环境融为一体，可以躲避老鹰等天敌的捕食。' },
    { category: '课外微阅读', q: '【微阅读】“星期天，乐乐来到图书馆。他轻轻拉开椅子，安安静静地看起绘本，看完后还把书放回了原来的书架上。”乐乐是一个（ ）的孩子。', options: ['讲文明、爱护图书', '胆小不敢说话', '粗心大意', '不爱看书'], answer: '讲文明、爱护图书', explain: '轻轻拉椅子、安静阅读、看完放回原处，都是讲文明、守规则、爱护图书的好习惯。' },

    // 2. 词语结构与仿写（ABB / AABB / ABAC / 四季词）
    { category: '词语结构', q: '下面哪一个词语的结构和“胖乎乎”【相同】？', options: ['绿油油', '高高兴兴', '穿来穿去', '又大又圆'], answer: '绿油油', explain: '“胖乎乎”和“绿油油”都是 ABB 式叠词（后两个字相同）。' },
    { category: '词语结构', q: '下面哪一个词语的结构和“穿来穿去”【相同】？', options: ['飞来飞去', '平平安安', '金灿灿', '雪白雪白'], answer: '飞来飞去', explain: '“穿来穿去”“飞来飞去”都是“×来×去”（ABAC式）结构。' },
    { category: '词语结构', q: '下面哪一个词语是描写【秋天】的？', options: ['金桂飘香', '春暖花开', '骄阳似火', '冰天雪地'], answer: '金桂飘香', explain: '桂花在秋天开放，“金桂飘香”“秋高气爽”都是描写秋天的词语。' },
    { category: '词语结构', q: '“（ ）的棉花糖，吃起来（ ）的。”括号里填哪一组最合适？', options: ['白花花 / 甜丝丝', '黑乎乎 / 辣乎乎', '绿油油 / 酸溜溜', '冷冰冰 / 咸津津'], answer: '白花花 / 甜丝丝', explain: '棉花糖颜色白、味道甜，用“白花花”“甜丝丝”最贴切。' },

    // 3. 顺序词、句式与标点专项（对应卷子写话与句子题）
    { category: '顺序表达', q: '介绍手工制作过程时，按先后顺序排列正确的一组词是（ ）。', options: ['先 → 再 → 然后 → 最后', '最后 → 先 → 再 → 然后', '然后 → 最后 → 先 → 再', '再 → 最后 → 先 → 然后'], answer: '先 → 再 → 然后 → 最后', explain: '写制作步骤或做事过程，按“先……再……然后……最后……”最有条理！' },
    { category: '句子修辞', q: '下面哪一句话是【比喻句】？', options: ['弯弯的月亮像一只金色的小船。', '他长得真像他的爸爸。', '天阴沉沉的，好像要下雨了。', '小鸟在树枝上快乐地唱歌。'], answer: '弯弯的月亮像一只金色的小船。', explain: '比喻句要有本体（月亮）和不同类的喻体（小船）；“像爸爸”“好像要下雨”都不是比喻句。' },
    { category: '标点符号', q: '“公园里的花真美呀（ ）你喜欢哪一朵呢（ ）”括号里依次应填（ ）。', options: ['！ / ？', '？ / ！', '， / 。', '。 / 。'], answer: '！ / ？', explain: '前半句“真美呀”是赞叹，用感叹号“！”；后半句“哪一朵呢”是提问，用问号“？”。' },
    { category: '标点符号', q: '“妈妈（ ）今天晚饭吃什么呀（ ）”括号里依次应填（ ）。', options: ['， / ？', '。 / ！', '？ / 。', '、 / ？'], answer: '， / ？', explain: '称呼语“妈妈”后面用逗号停顿，提问句末尾用问号“？”。' },
    { category: '连词成句', q: '把“①小鱼 ②在 ③清澈的 ④游来游去 ⑤小河里”连成通顺的句子，顺序是（ ）。', options: ['①②③⑤④', '③⑤①②④', '①③⑤②④', '②③⑤①④'], answer: '①②③⑤④', explain: '连成句子：小鱼在清澈的小河里游来游去。' },

    // 4. 易错拼音与形近字（结合生活高频错字）
    { category: '易错拼音', q: '“穿来穿去”中“穿”字的正确拼音是（ ）。', options: ['chuān', 'cuān', 'chān', 'chuāng'], answer: 'chuān', explain: '“穿”是翘舌音 ch，前鼻音 uān，读 chuān，不要漏写声母 h 或误读成平舌音。' },
    { category: '易错拼音', q: '下面加点字读音【完全正确】的一项是（ ）。', options: ['森林（sēn）', '影子（yǐn）', '早晨（chénɡ）', '树干（ɡān）'], answer: '森林（sēn）', explain: '“影”是后鼻音 yǐng，“晨”是前鼻音 chén，“树干”的干读第四声 gàn。' },
    { category: '形近字', q: '写完作业后，我自（ ）把书包整理得整整齐齐。', options: ['己', '已', '巳', '几'], answer: '己', explain: '“自己”的“己”口全开；“已经”的“已”半开口。' },
    { category: '形近字', q: '太阳（ ）经从东方升起来了。', options: ['已', '己', '以', '艺'], answer: '已', explain: '“已经”用半开口的“已”。' },
    { category: '形近字', q: '小白兔用力地把大萝卜从土里（ ）了出来。', options: ['拔', '拨', '泼', '坡'], answer: '拔', explain: '“拔萝卜”的“拔”右边是“犮”（一点）；“拨电话”的“拨”右边是“发”。' },
    { category: '形近字', q: '大（ ）的鼻子又长又灵活，好（ ）一根水管。', options: ['象 / 像', '像 / 象', '象 / 象', '像 / 像'], answer: '象 / 像', explain: '动物“大象”没有单人旁；表示“好像”的“像”有单人旁。' },

    // 5. 生活交际、写话与传统文化拓展
    { category: '口语交际', q: '上课忘带橡皮，想向同桌借用，怎么说最有礼貌？', options: ['“请问可以借你的橡皮用一下吗？谢谢你！”', '“快把橡皮给我！”', '“喂，橡皮拿来我用用。”', '不说话直接拿走同桌的橡皮'], answer: '“请问可以借你的橡皮用一下吗？谢谢你！”', explain: '向别人求助时用上礼貌用语“请问”“可以……吗”“谢谢”，既真诚又有礼貌。' },
    { category: '写话常识', q: '给妈妈写一张“留言条”，最后落款（右下角）应该先写什么，再写什么？', options: ['先写自己的名字，再写日期', '先写日期，再写妈妈的名字', '只写日期不写名字', '把名字写在最左上角'], answer: '先写自己的名字，再写日期', explain: '留言条格式：左上顶格称呼，正文空两格，右下角先写署名再写日期。' },
    { category: '传统文化', q: '农历八月十五赏明月、吃月饼，这是我国的（ ）。', options: ['中秋节', '端午节', '元宵节', '重阳节'], answer: '中秋节', explain: '农历八月十五是中秋节，象征团圆，习俗有赏月、吃月饼。' },
    { category: '传统文化', q: '猜灯谜、吃汤圆、赏花灯是我国哪个传统节日的习俗？', options: ['元宵节', '清明节', '端午节', '中秋节'], answer: '元宵节', explain: '农历正月十五元宵节有吃汤圆、赏花灯、猜灯谜的传统。' },
    { category: '传统文化', q: '我国十二生肖中，排在最前面的三个生肖依次是（ ）。', options: ['鼠、牛、虎', '龙、虎、马', '鼠、兔、龙', '牛、虎、兔'], answer: '鼠、牛、虎', explain: '十二生肖口诀：鼠、牛、虎、兔、龙、蛇、马、羊、猴、鸡、狗、猪。' },
    { category: '生活百科', q: '野外迷路时，可以通过观察大树年轮辨别方向：年轮较疏（宽）的一面通常朝向（ ）。', options: ['南方', '北方', '东方', '西方'], answer: '南方', explain: '北半球南面阳光更充足，树木南侧生长更快，所以年轮较疏（宽）。' }
  ],
  g2_2: [
    { category: '二下古诗', q: '草长莺飞二月天，拂堤杨柳醉（ ）。', options: ['春烟', '春风', '东风', '白云'], answer: '春烟', explain: '出自高鼎《村居》：拂堤杨柳醉春烟。' },
    { category: '二下古诗', q: '不知细叶谁裁出，二月春风似（ ）。', options: ['剪刀', '细丝', '画笔', '明镜'], answer: '剪刀', explain: '出自贺知章《咏柳》：二月春风似剪刀。' },
    { category: '二下古诗', q: '接天莲叶无穷碧，映日荷花（ ）。', options: ['别样红', '满池香', '格外红', '向阳开'], answer: '别样红', explain: '出自杨万里《晓出净慈寺送林子方》。' },
    { category: '二下成语', q: '成语填空：亡羊补（ ）', options: ['牢', '路', '网', '门'], answer: '牢', explain: '“亡羊补牢”指羊丢了再修补羊圈，比喻出了问题及时补救。' },
    { category: '二下成语', q: '成语填空：揠苗助（ ）', options: ['长', '高', '快', '大'], answer: '长', explain: '“揠苗助长”比喻违反规律急于求成，反而坏事。' },
    { category: '传统节日', q: '赛龙舟、吃粽子是我国哪个传统节日的习俗？', options: ['端午节', '中秋节', '春节', '重阳节'], answer: '端午节', explain: '农历五月初五端午节有吃粽子、赛龙舟的习俗。' },
    { category: '部首常识', q: '“贝”字旁的字（如财、赚、赔）大多与什么有关？', options: ['钱财', '大海', '贝壳食物', '树木'], answer: '钱财', explain: '古代用贝壳作货币，所以贝字旁多与钱财有关。' },
    { category: '反义词', q: '“炎热”的反义词是（ ）。', options: ['寒冷', '温暖', '凉爽', '干燥'], answer: '寒冷', explain: '“炎热”与“寒冷”意思相反。' }
  ],
  g3_1: [
    { category: '三上古诗', q: '停车坐爱枫林晚，霜叶红于（ ）。', options: ['二月花', '三月花', '春风暖', '晚霞红'], answer: '二月花', explain: '出自杜牧《山行》：霜叶红于二月花。' },
    { category: '三上古诗', q: '两岸青山相对出，孤帆一片（ ）。', options: ['日边来', '天际来', '江上来', '云边来'], answer: '日边来', explain: '出自李白《望天门山》。' },
    { category: '三上古诗', q: '欲把西湖比西子，淡妆浓抹（ ）。', options: ['总相宜', '最相宜', '皆相宜', '两相宜'], answer: '总相宜', explain: '出自苏轼《饮湖上初晴后雨》。' },
    { category: '成语积累', q: '形容秋天的成语是（ ）。', options: ['秋高气爽', '冰天雪地', '鸟语花香', '骄阳似火'], answer: '秋高气爽', explain: '“秋高气爽”形容秋天晴空万里、气候凉爽。' },
    { category: '修辞手法', q: '“湿润的东风走过荒野，在竹林中吹着口笛。”运用了什么修辞？', options: ['拟人', '比喻', '夸张', '反问'], answer: '拟人', explain: '把东风当成人一样“走过”“吹口笛”，是拟人手法。' },
    { category: '成语填空', q: '成语填空：提心吊（ ）', options: ['胆', '心', '肝', '魄'], answer: '胆', explain: '“提心吊胆”形容十分担心或害怕。' }
  ],
  g3_2: [
    { category: '三下古诗', q: '竹外桃花三两枝，春江水暖（ ）。', options: ['鸭先知', '鱼先知', '燕先知', '花先知'], answer: '鸭先知', explain: '出自苏轼《惠崇春江晚景》。' },
    { category: '三下古诗', q: '独在异乡为异客，每逢佳节（ ）。', options: ['倍思亲', '更思亲', '忆故人', '念家乡'], answer: '倍思亲', explain: '出自王维《九月九日忆山东兄弟》。' },
    { category: '寓言成语', q: '农夫捡到一只撞死在树桩上的兔子后天天守在那里，这叫（ ）。', options: ['守株待兔', '画蛇添足', '掩耳盗铃', '刻舟求剑'], answer: '守株待兔', explain: '比喻妄想不劳而获。' },
    { category: '四大发明', q: '东汉时期改进造纸术的是（ ）。', options: ['蔡伦', '毕昇', '张衡', '李冰'], answer: '蔡伦', explain: '蔡伦改进了造纸术，使纸张轻便又便宜。' },
    { category: '文房四宝', q: '“文房四宝”指的是（ ）。', options: ['笔墨纸砚', '琴棋书画', '梅兰竹菊', '望闻问切'], answer: '笔墨纸砚', explain: '笔、墨、纸、砚合称文房四宝。' }
  ],
  g4: [
    { category: '古诗赏析', q: '不识庐山真面目，只缘身在（ ）。', options: ['此山中', '白云中', '深山中', '云雾中'], answer: '此山中', explain: '出自苏轼《题西林壁》。' },
    { category: '古诗赏析', q: '但使龙城飞将在，不教胡马（ ）。', options: ['度阴山', '过天山', '入玉关', '下江南'], answer: '度阴山', explain: '出自王昌龄《出塞》。' },
    { category: '古诗赏析', q: '莫愁前路无知己，天下谁人（ ）。', options: ['不识君', '不知君', '不念君', '不敬君'], answer: '不识君', explain: '出自高适《别董大》。' },
    { category: '成语辨析', q: '形容人声音非常响亮、几乎震耳欲聋的成语是（ ）。', options: ['震耳欲聋', '窃窃私语', '鸦雀无声', '悄无声息'], answer: '震耳欲聋', explain: '“震耳欲聋”形容声音很大，耳朵都快震聋了。' },
    { category: '修辞手法', q: '“教室里静得连一根针掉在地上都听得见。”用了什么修辞？', options: ['夸张', '比喻', '拟人', '排比'], answer: '夸张', explain: '用极端说法突出“静”，属于夸张。' }
  ],
  g56: [
    { category: '古诗名句', q: '王师北定中原日，家祭无忘（ ）。', options: ['告乃翁', '寄家书', '报君恩', '慰先人'], answer: '告乃翁', explain: '出自陆游《示儿》。' },
    { category: '古诗名句', q: '粉骨碎身浑不怕，要留清白（ ）。', options: ['在人间', '满乾坤', '照丹心', '留青史'], answer: '在人间', explain: '出自于谦《石灰吟》。' },
    { category: '四大名著', q: '《草船借箭》的故事出自我国哪一部古典名著？', options: ['《三国演义》', '《水浒传》', '《西游记》', '《红楼梦》'], answer: '《三国演义》', explain: '诸葛亮草船借箭出自罗贯中《三国演义》。' },
    { category: '文言词汇', q: '“伯牙鼓琴”中“鼓”的意思是（ ）。', options: ['弹奏', '敲打', '鼓励', '鼓掌'], answer: '弹奏', explain: '古文中“鼓琴”指弹琴。' },
    { category: '修辞手法', q: '“难道这不是一个伟大的奇迹吗？”这是什么句式？', options: ['反问句', '设问句', '祈使句', '感叹句'], answer: '反问句', explain: '无疑而问，用反问加强肯定语气。' }
  ]
};

// ============================================================
// 静态概念数学题（补充动态口算题，贴合二年级上册课本单元）
// ============================================================
const MATH_CONCEPT_BANK = {
  g1_1: [
    { category: '数的组成', q: '1个十和5个一合起来是（ ）。', options: ['15', '51', '6', '10'], answer: '15', explain: '1个十是10，加上5个一就是15。' },
    { category: '认识图形', q: '足球的形状是（ ）。', options: ['球体', '正方体', '长方体', '圆柱'], answer: '球体', explain: '足球圆圆的，可以任意滚动，是球体。' },
    { category: '比大小', q: '下面哪个数最大？', options: ['19', '16', '9', '12'], answer: '19', explain: '19 > 16 > 12 > 9。' }
  ],
  g1_2: [
    { category: '认识人民币', q: '1元等于（ ）角。', options: ['10', '100', '5', '2'], answer: '10', explain: '人民币换算：1元 = 10角，1角 = 10分。' },
    { category: '认识人民币', q: '买一支铅笔花5角，付了1元，应找回（ ）。', options: ['5角', '4角', '6角', '5分'], answer: '5角', explain: '1元 = 10角，10角 - 5角 = 5角。' },
    { category: '数的组成', q: '68里面有（ ）个十和8个一。', options: ['6', '8', '60', '7'], answer: '6', explain: '十位上是6，表示6个十。' }
  ],
  // 二年级上册核心单元：长度单位、角的认识、认识时间、观察物体、应用题
  g2_1: [
    { category: '长度单位', q: '1米等于（ ）厘米。', options: ['100', '10', '50', '1000'], answer: '100', explain: '长度单位换算：1米 = 100厘米。' },
    { category: '长度单位', q: '教室的门大约高 2（ ）。', options: ['米', '厘米', '毫米', '千米'], answer: '米', explain: '门比较高，大约是2米（200厘米）。' },
    { category: '长度单位', q: '一支新铅笔大约长 18（ ）。', options: ['厘米', '米', '分', '小时'], answer: '厘米', explain: '铅笔较短，用“厘米”作单位，约18厘米。' },
    { category: '长度单位', q: '1米 - 30厘米 = （ ）厘米。', options: ['70', '80', '60', '30'], answer: '70', explain: '1米 = 100厘米，100 - 30 = 70厘米。' },
    { category: '长度单位', q: '一根绳子长 1米，剪去 45厘米，还剩（ ）厘米。', options: ['55', '65', '45', '50'], answer: '55', explain: '100厘米 - 45厘米 = 55厘米。' },
    { category: '角的认识', q: '一个角有（ ）个顶点和（ ）条边。', options: ['1个顶点，2条边', '2个顶点，1条边', '2个顶点，2条边', '1个顶点，1条边'], answer: '1个顶点，2条边', explain: '角由1个顶点和从顶点引出的2条直直的边组成。' },
    { category: '角的认识', q: '三角尺上最大的那个角是（ ）。', options: ['直角', '锐角', '钝角', '平角'], answer: '直角', explain: '一副三角尺每块都有1个直角和2个锐角，直角最大。' },
    { category: '角的认识', q: '比直角小的角叫做（ ）。', options: ['锐角', '钝角', '直角', '大角'], answer: '锐角', explain: '比直角小的是锐角，比直角大的是钝角。' },
    { category: '角的认识', q: '比直角大的角叫做（ ）。', options: ['钝角', '锐角', '直角', '小角'], answer: '钝角', explain: '钝角张口比直角更大。' },
    { category: '角的认识', q: '长方形的四个角都是（ ）。', options: ['直角', '锐角', '钝角', '不一样大'], answer: '直角', explain: '长方形和正方形的4个角全都是直角。' },
    { category: '认识时间', q: '1小时等于（ ）分。', options: ['60', '100', '30', '12'], answer: '60', explain: '分针走一圈是60分，正好是1小时。' },
    { category: '认识时间', q: '钟面上，分针走1大格经过了（ ）分钟。', options: ['5', '1', '10', '15'], answer: '5', explain: '钟面有12大格，每大格有5小格，分针走1大格是5分钟。' },
    { category: '认识时间', q: '“一刻钟”指的是（ ）分钟。', options: ['15', '30', '20', '10'], answer: '15', explain: '一小时60分，四分之一小时即15分钟叫做一刻。' },
    { category: '认识时间', q: '半小时等于（ ）分钟。', options: ['30', '15', '50', '60'], answer: '30', explain: '60分钟的一半是30分钟。' },
    { category: '认识时间', q: '现在是 8:20，再过 30 分钟是（ ）。', options: ['8:50', '8:40', '9:00', '8:30'], answer: '8:50', explain: '20分 + 30分 = 50分，所以是8:50。' },
    { category: '认识时间', q: '时针指向3和4之间，分针指向6，现在是（ ）。', options: ['3:30', '4:30', '3:06', '6:15'], answer: '3:30', explain: '时针刚过3就是3时多，分针指6表示30分，即3:30。' },
    { category: '乘法意义', q: '4个6相加，写成乘法算式是（ ）。', options: ['4 × 6', '4 + 6', '6 - 4', '4 × 4'], answer: '4 × 6', explain: '求几个相同加数的和，用乘法最简便：4×6或6×4。' },
    { category: '搭配问题', q: '用数字 1、2、3 组成两位数（十位和个位不重复），能组成（ ）个。', options: ['6', '3', '4', '9'], answer: '6', explain: '分别是12, 13, 21, 23, 31, 32，一共6个！' },
    { category: '生活应用', q: '每张桌子坐 6 个小朋友，7 张桌子一共可以坐（ ）人。', options: ['42', '36', '48', '13'], answer: '42', explain: '6 × 7 = 42（人），口诀：六七四十二。' },
    { category: '生活应用', q: '小明有 8 盒彩笔，每盒 9 支，一共有（ ）支彩笔。', options: ['72', '64', '81', '17'], answer: '72', explain: '8 × 9 = 72（支），口诀：八九七十二。' },
    // 周末一练同款重点：连除应用、错中求解、两步解决问题、天平等量代换
    { category: '连除应用', q: '4箱饼干共重 24 千克，每箱有 6 包。每箱饼干重（ ）千克。', options: ['6', '7', '4', '8'], answer: '6', explain: '总重 24 千克平均分成 4 箱：24 ÷ 4 = 6（千克）。' },
    { category: '连除应用', q: '4箱饼干共重 24 千克，每箱有 6 包。每包饼干重（ ）千克。', options: ['1', '6', '4', '2'], answer: '1', explain: '先算每箱重 24 ÷ 4 = 6（千克），再除以 6 包：6 ÷ 6 = 1（千克）。' },
    { category: '错中求解', q: '两个数相乘，把第一个乘数看成 6，积是 30；把第二个乘数看成 8，积是 72。这两个乘数正确的积是（ ）。', options: ['45', '48', '40', '54'], answer: '45', explain: '由 6×□=30 得第二个乘数是 5；由 □×8=72 得第一个乘数是 9；正确积是 9×5 = 45！' },
    { category: '两步应用', q: '广播操比赛，男生排成 8 行，每行 8 人，女生比男生多 28 人。女生有（ ）人。', options: ['92', '64', '82', '90'], answer: '92', explain: '先算男生：8 × 8 = 64（人），再算女生：64 + 28 = 92（人）。' },
    { category: '等量代换', q: '天平称重：1个苹果 = 2个橘子，1个菠萝 = 6个橘子。9个苹果的重量等于（ ）个橘子。', options: ['18', '12', '16', '20'], answer: '18', explain: '1个苹果等于 2个橘子，所以 9个苹果等于 9 × 2 = 18（个）橘子。' },
    { category: '等量代换', q: '天平称重：1个苹果 = 2个橘子，1个菠萝 = 6个橘子。9个苹果的重量等于（ ）个菠萝。', options: ['3', '6', '2', '4'], answer: '3', explain: '9个苹果 = 18个橘子；1个菠萝 = 6个橘子；18 ÷ 6 = 3（个）菠萝！' }
  ],
  g2_2: [
    { category: '质量单位', q: '1千克等于（ ）克。', options: ['1000', '100', '10', '500'], answer: '1000', explain: '1千克(kg) = 1000克(g)。' },
    { category: '有余数除法', q: '在有余数的除法中，余数一定要比除数（ ）。', options: ['小', '大', '相等', '无关'], answer: '小', explain: '余数必须小于除数。' },
    { category: '万以内数', q: '10个一百是（ ）。', options: ['1000', '100', '10000', '500'], answer: '1000', explain: '十个一百是一千（1000）。' }
  ],
  g3_1: [
    { category: '周长计算', q: '一个正方形边长是 6 厘米，它的周长是（ ）厘米。', options: ['24', '12', '36', '18'], answer: '24', explain: '正方形周长 = 边长 × 4 = 6 × 4 = 24厘米。' },
    { category: '质量单位', q: '1吨等于（ ）千克。', options: ['1000', '100', '500', '10000'], answer: '1000', explain: '1吨 = 1000千克。' },
    { category: '分数初步', q: '把一个蛋糕平均分成 4 份，每份是这个蛋糕的（ ）。', options: ['1/4', '1/2', '4/1', '1/3'], answer: '1/4', explain: '平均分成4份，其中1份就是四分之一（1/4）。' }
  ],
  g3_2: [
    { category: '面积计算', q: '长方形长 8 米，宽 5 米，面积是（ ）平方米。', options: ['40', '26', '13', '35'], answer: '40', explain: '长方形面积 = 长 × 宽 = 8 × 5 = 40平方米。' },
    { category: '年月日', q: '平年全年有（ ）天。', options: ['365', '366', '360', '364'], answer: '365', explain: '平年2月28天，全年365天；闰年366天。' }
  ],
  g4: [
    { category: '三角形', q: '任何三角形的内角和都是（ ）度。', options: ['180', '360', '90', '270'], answer: '180', explain: '三角形三个内角加起来永远等于180°。' },
    { category: '运算律', q: '25 × 4 × 7 = 100 × 7 运用了（ ）。', options: ['乘法结合律', '乘法分配律', '加法交换律', '减法性质'], answer: '乘法结合律', explain: '先把25和4结合相乘得100，计算更简便。' }
  ],
  g56: [
    { category: '圆的知识', q: '圆的半径是 5 厘米，它的直径是（ ）厘米。', options: ['10', '25', '2.5', '15'], answer: '10', explain: '同圆中直径 = 2 × 半径 = 10厘米。' },
    { category: '质数合数', q: '最小的质数是（ ）。', options: ['2', '1', '3', '0'], answer: '2', explain: '2是最小的质数，也是唯一的偶质数。' }
  ]
};

// ============================================================
// 动态数学出题器（无限不重复！）
// ============================================================
function generateMathQuestion(gradeId) {
  // 35% 概率抽取该年级概念题（如果有）
  const concepts = MATH_CONCEPT_BANK[gradeId];
  if (concepts && concepts.length > 0 && Math.random() < 0.35) {
    const item = pick(concepts);
    return {
      subject: 'math',
      category: item.category,
      q: item.q,
      options: shuffle(item.options),
      answer: item.answer,
      explain: item.explain
    };
  }

  // 根据年级生成动态算术题
  if (gradeId === 'g1_1') {
    const isAdd = Math.random() < 0.6;
    if (isAdd) {
      const a = randInt(2, 12), b = randInt(1, 20 - a);
      const ans = a + b;
      return {
        subject: 'math', category: '20以内加法',
        q: `${a} + ${b} = （ ）`,
        options: makeNumericOptions(ans, 6, 0),
        answer: String(ans),
        explain: `${a} 加上 ${b} 等于 ${ans}。`
      };
    } else {
      const a = randInt(6, 20), b = randInt(1, a);
      const ans = a - b;
      return {
        subject: 'math', category: '20以内减法',
        q: `${a} - ${b} = （ ）`,
        options: makeNumericOptions(ans, 6, 0),
        answer: String(ans),
        explain: `${a} 减去 ${b} 等于 ${ans}。`
      };
    }
  }

  if (gradeId === 'g1_2') {
    const isAdd = Math.random() < 0.55;
    if (isAdd) {
      const a = randInt(15, 65), b = randInt(5, 30);
      const ans = a + b;
      return {
        subject: 'math', category: '100以内加法',
        q: `${a} + ${b} = （ ）`,
        options: makeNumericOptions(ans, 12, 0),
        answer: String(ans),
        explain: `${a} + ${b} = ${ans}。`
      };
    } else {
      const a = randInt(30, 95), b = randInt(5, a - 5);
      const ans = a - b;
      return {
        subject: 'math', category: '100以内减法',
        q: `${a} - ${b} = （ ）`,
        options: makeNumericOptions(ans, 12, 0),
        answer: String(ans),
        explain: `${a} - ${b} = ${ans}。`
      };
    }
  }

  // 重点：二年级上册数学动态出题（贴合周末一练与2025新版二上进度）
  if (gradeId === 'g2_1') {
    const mode = randInt(1, 9);
    if (mode <= 2) {
      // 表内乘法 (2~9)
      const a = randInt(2, 9), b = randInt(2, 9);
      const ans = a * b;
      return {
        subject: 'math', category: '表内乘法',
        q: `${a} × ${b} = （ ）`,
        options: makeNumericOptions(ans, 12, 2),
        answer: String(ans),
        explain: `乘法口诀：${Math.min(a, b)} × ${Math.max(a, b)} = ${ans}。`
      };
    } else if (mode === 3 || mode === 4) {
      // 表内除法（求商 / 求除数 / 求被除数，完全对应周末一练表格题！）
      const divisor = randInt(2, 9);
      const quotient = randInt(2, 9);
      const dividend = divisor * quotient;
      const subMode = randInt(1, 3);
      if (subMode === 1) {
        return {
          subject: 'math', category: '表内除法',
          q: `${dividend} ÷ ${divisor} = （ ）`,
          options: makeNumericOptions(quotient, 5, 1),
          answer: String(quotient),
          explain: `想乘法口诀：${divisor} × ${quotient} = ${dividend}，所以商是 ${quotient}。`
        };
      } else if (subMode === 2) {
        return {
          subject: 'math', category: '除法填空',
          q: `被除数是 ${dividend}，商是 ${quotient}，除数是（ ）。`,
          options: makeNumericOptions(divisor, 5, 1),
          answer: String(divisor),
          explain: `除数 = 被除数 ÷ 商 = ${dividend} ÷ ${quotient} = ${divisor}。`
        };
      } else {
        return {
          subject: 'math', category: '除法填空',
          q: `除数是 ${divisor}，商是 ${quotient}，被除数是（ ）。`,
          options: makeNumericOptions(dividend, 12, 4),
          answer: String(dividend),
          explain: `被除数 = 除数 × 商 = ${divisor} × ${quotient} = ${dividend}。`
        };
      }
    } else if (mode === 5) {
      // 乘加/乘减改写乘法（同款 8×8+8 = 8×9，7×6-7 = 7×5）
      const a = randInt(3, 9), b = randInt(3, 8);
      const isPlus = Math.random() < 0.5;
      const ans = isPlus ? b + 1 : b - 1;
      const op = isPlus ? '+' : '-';
      return {
        subject: 'math', category: '乘法改写',
        q: `${a} × ${b} ${op} ${a} = ${a} × （ ）`,
        options: makeNumericOptions(ans, 4, 1),
        answer: String(ans),
        explain: `${b}个${a}${isPlus ? '加上' : '减去'}1个${a}，等于 ${ans}个${a}，即 ${a} × ${ans}。`
      };
    } else if (mode === 6) {
      // 错中求解（动态变式）
      const m1 = randInt(3, 9), m2 = randInt(3, 9);
      let fake1 = randInt(2, 9);
      while (fake1 === m1) fake1 = randInt(2, 9);
      let fake2 = randInt(2, 9);
      while (fake2 === m2) fake2 = randInt(2, 9);
      const ans = m1 * m2;
      return {
        subject: 'math', category: '错中求解',
        q: `两数相乘，把第一个数看成 ${fake1} 积是 ${fake1 * m2}；把第二个数看成 ${fake2} 积是 ${m1 * fake2}。正确的积是（ ）。`,
        options: makeNumericOptions(ans, 14, 6),
        answer: String(ans),
        explain: `第二个数 = ${fake1 * m2}÷${fake1} = ${m2}，第一个数 = ${m1 * fake2}÷${fake2} = ${m1}，正确积 = ${m1}×${m2} = ${ans}。`
      };
    } else if (mode === 7) {
      // 等量代换（水果称重动态变式）
      const appleToOrange = pick([2, 3]);
      const pineRatio = pick([2, 3]);
      const pineToOrange = appleToOrange * pineRatio;
      const pineCount = randInt(2, 4);
      const appleCount = pineCount * pineRatio;
      return {
        subject: 'math', category: '等量代换',
        q: `1个苹果 = ${appleToOrange}个橘子，1个菠萝 = ${pineToOrange}个橘子。${appleCount}个苹果等于（ ）个菠萝。`,
        options: makeNumericOptions(pineCount, 4, 1),
        answer: String(pineCount),
        explain: `${appleCount}个苹果 = ${appleCount * appleToOrange}个橘子，${appleCount * appleToOrange} ÷ ${pineToOrange} = ${pineCount}（个）菠萝。`
      };
    } else if (mode === 8) {
      // 乘加 / 乘减两步计算
      const a = randInt(2, 9), b = randInt(2, 9), c = randInt(1, 25);
      const isPlus = Math.random() < 0.6 || a * b <= c;
      const ans = isPlus ? a * b + c : a * b - c;
      const op = isPlus ? '+' : '-';
      return {
        subject: 'math', category: '乘加乘减',
        q: `${a} × ${b} ${op} ${c} = （ ）`,
        options: makeNumericOptions(ans, 12, 0),
        answer: String(ans),
        explain: `先算乘法 ${a}×${b}=${a * b}，再${isPlus ? '加' : '减'} ${c} 得 ${ans}。`
      };
    } else {
      // 100以内进位加 / 退位减
      const isAdd = Math.random() < 0.5;
      if (isAdd) {
        const a = randInt(18, 69), b = randInt(12, 99 - a);
        const ans = a + b;
        return {
          subject: 'math', category: '100以内加法',
          q: `${a} + ${b} = （ ）`,
          options: makeNumericOptions(ans, 12, 10),
          answer: String(ans),
          explain: `个位相加满十进一，${a} + ${b} = ${ans}。`
        };
      } else {
        const a = randInt(41, 98), b = randInt(13, a - 11);
        const ans = a - b;
        return {
          subject: 'math', category: '100以内减法',
          q: `${a} - ${b} = （ ）`,
          options: makeNumericOptions(ans, 12, 1),
          answer: String(ans),
          explain: `个位不够减向十位借1当10，${a} - ${b} = ${ans}。`
        };
      }
    }
  }

  if (gradeId === 'g2_2') {
    const mode = randInt(1, 3);
    if (mode === 1) {
      // 表内除法
      const b = randInt(2, 9), ans = randInt(2, 9);
      const a = b * ans;
      return {
        subject: 'math', category: '表内除法',
        q: `${a} ÷ ${b} = （ ）`,
        options: makeNumericOptions(ans, 6, 1),
        answer: String(ans),
        explain: `想乘法口诀：${b} × ${ans} = ${a}，所以商是 ${ans}。`
      };
    } else if (mode === 2) {
      // 混合运算（带括号）
      const a = randInt(2, 8), b = randInt(2, 6), c = randInt(2, 6);
      const ans = a * (b + c);
      return {
        subject: 'math', category: '混合运算',
        q: `${a} × (${b} + ${c}) = （ ）`,
        options: makeNumericOptions(ans, 15, 2),
        answer: String(ans),
        explain: `先算括号里 ${b}+${c}=${b + c}，再乘 ${a} 得 ${ans}。`
      };
    } else {
      // 整百整千加减
      const a = randInt(2, 8) * 100, b = randInt(1, 7) * 100;
      const ans = a + b;
      return {
        subject: 'math', category: '整百数加法',
        q: `${a} + ${b} = （ ）`,
        options: makeNumericOptions(ans, 300, 100),
        answer: String(ans),
        explain: `${a / 100}个百加${b / 100}个百等于${ans / 100}个百，即 ${ans}。`
      };
    }
  }

  if (gradeId === 'g3_1' || gradeId === 'g3_2') {
    const mode = randInt(1, 3);
    if (mode === 1) {
      const a = randInt(12, 48), b = randInt(3, 9);
      const ans = a * b;
      return {
        subject: 'math', category: '多位数乘一位数',
        q: `${a} × ${b} = （ ）`,
        options: makeNumericOptions(ans, 20, 10),
        answer: String(ans),
        explain: `${a} × ${b} = ${ans}。`
      };
    } else if (mode === 2) {
      const b = randInt(3, 9), ans = randInt(11, 35);
      const a = b * ans;
      return {
        subject: 'math', category: '多位数除法',
        q: `${a} ÷ ${b} = （ ）`,
        options: makeNumericOptions(ans, 12, 2),
        answer: String(ans),
        explain: `${a} ÷ ${b} = ${ans}。`
      };
    } else {
      const a = randInt(150, 580), b = randInt(120, 390);
      const ans = a + b;
      return {
        subject: 'math', category: '三位数加法',
        q: `${a} + ${b} = （ ）`,
        options: makeNumericOptions(ans, 30, 100),
        answer: String(ans),
        explain: `${a} + ${b} = ${ans}。`
      };
    }
  }

  // 四年级及五六年级
  const a = randInt(12, 35), b = randInt(11, 25);
  const ans = a * b;
  return {
    subject: 'math', category: '两位数乘法',
    q: `${a} × ${b} = （ ）`,
    options: makeNumericOptions(ans, 40, 50),
    answer: String(ans),
    explain: `${a} × ${b} = ${ans}。`
  };
}

// ============================================================
// 英语词汇库 & 句型库（支持自动生成中译英/英译中 + 语音朗读）
// ============================================================
const ENGLISH_VOCAB = {
  low: [ // 一二年级核心词汇
    { en: 'apple', zh: '苹果', cat: '水果' },
    { en: 'banana', zh: '香蕉', cat: '水果' },
    { en: 'orange', zh: '橙子', cat: '水果' },
    { en: 'pear', zh: '梨', cat: '水果' },
    { en: 'cat', zh: '小猫', cat: '动物' },
    { en: 'dog', zh: '小狗', cat: '动物' },
    { en: 'bird', zh: '小鸟', cat: '动物' },
    { en: 'fish', zh: '小鱼', cat: '动物' },
    { en: 'duck', zh: '鸭子', cat: '动物' },
    { en: 'panda', zh: '熊猫', cat: '动物' },
    { en: 'tiger', zh: '老虎', cat: '动物' },
    { en: 'monkey', zh: '猴子', cat: '动物' },
    { en: 'rabbit', zh: '兔子', cat: '动物' },
    { en: 'red', zh: '红色', cat: '颜色' },
    { en: 'blue', zh: '蓝色', cat: '颜色' },
    { en: 'green', zh: '绿色', cat: '颜色' },
    { en: 'yellow', zh: '黄色', cat: '颜色' },
    { en: 'white', zh: '白色', cat: '颜色' },
    { en: 'black', zh: '黑色', cat: '颜色' },
    { en: 'book', zh: '书本', cat: '学习用品' },
    { en: 'pen', zh: '钢笔', cat: '学习用品' },
    { en: 'pencil', zh: '铅笔', cat: '学习用品' },
    { en: 'ruler', zh: '尺子', cat: '学习用品' },
    { en: 'bag', zh: '书包', cat: '学习用品' },
    { en: 'eye', zh: '眼睛', cat: '身体部位' },
    { en: 'ear', zh: '耳朵', cat: '身体部位' },
    { en: 'nose', zh: '鼻子', cat: '身体部位' },
    { en: 'mouth', zh: '嘴巴', cat: '身体部位' },
    { en: 'hand', zh: '手', cat: '身体部位' },
    { en: 'mother', zh: '妈妈', cat: '家庭成员' },
    { en: 'father', zh: '爸爸', cat: '家庭成员' },
    { en: 'sister', zh: '姐妹', cat: '家庭成员' },
    { en: 'brother', zh: '兄弟', cat: '家庭成员' },
    { en: 'sun', zh: '太阳', cat: '自然' },
    { en: 'moon', zh: '月亮', cat: '自然' },
    { en: 'star', zh: '星星', cat: '自然' },
    { en: 'water', zh: '水', cat: '饮食' },
    { en: 'milk', zh: '牛奶', cat: '饮食' },
    { en: 'cake', zh: '蛋糕', cat: '饮食' },
    { en: 'bread', zh: '面包', cat: '饮食' },
    { en: 'one', zh: '数字 1', cat: '数字' },
    { en: 'three', zh: '数字 3', cat: '数字' },
    { en: 'five', zh: '数字 5', cat: '数字' },
    { en: 'seven', zh: '数字 7', cat: '数字' },
    { en: 'eight', zh: '数字 8', cat: '数字' },
    { en: 'ten', zh: '数字 10', cat: '数字' },
    { en: 'school', zh: '学校', cat: '地点' },
    { en: 'teacher', zh: '老师', cat: '职业' },
    { en: 'friend', zh: '朋友', cat: '人物' },
    // 2025新版人教版 PEP 英语二年级上册重点主题词（玩具、情绪、居家、家人朋友、数字）
    { en: 'happy', zh: '开心的', cat: '情绪' },
    { en: 'sad', zh: '难过的', cat: '情绪' },
    { en: 'tired', zh: '累的', cat: '情绪' },
    { en: 'hungry', zh: '饿的', cat: '情绪' },
    { en: 'thirsty', zh: '口渴的', cat: '情绪' },
    { en: 'angry', zh: '生气的', cat: '情绪' },
    { en: 'doll', zh: '洋娃娃', cat: '玩具' },
    { en: 'toy car', zh: '玩具小汽车', cat: '玩具' },
    { en: 'teddy bear', zh: '泰迪熊', cat: '玩具' },
    { en: 'ball', zh: '球', cat: '玩具' },
    { en: 'boat', zh: '小船', cat: '玩具' },
    { en: 'kite', zh: '风筝', cat: '玩具' },
    { en: 'robot', zh: '机器人', cat: '玩具' },
    { en: 'room', zh: '房间', cat: '居家' },
    { en: 'bed', zh: '床', cat: '居家' },
    { en: 'table', zh: '桌子', cat: '居家' },
    { en: 'chair', zh: '椅子', cat: '居家' },
    { en: 'box', zh: '盒子', cat: '居家' },
    { en: 'tea', zh: '茶', cat: '饮食' },
    { en: 'cup', zh: '杯子', cat: '居家' },
    { en: 'tall', zh: '高的', cat: '外貌' },
    { en: 'short', zh: '矮的/短的', cat: '外貌' },
    { en: 'cute', zh: '可爱的', cat: '外貌' },
    { en: 'grandpa', zh: '爷爷/外公', cat: '家庭成员' },
    { en: 'grandma', zh: '奶奶/外婆', cat: '家庭成员' },
    { en: 'four', zh: '数字 4', cat: '数字' },
    { en: 'nine', zh: '数字 9', cat: '数字' },
    { en: 'eleven', zh: '数字 11', cat: '数字' },
    { en: 'twelve', zh: '数字 12', cat: '数字' }
  ],
  mid: [ // 三四年级词汇
    { en: 'library', zh: '图书馆', cat: '校园' },
    { en: 'playground', zh: '操场', cat: '校园' },
    { en: 'breakfast', zh: '早餐', cat: '日常' },
    { en: 'weather', zh: '天气', cat: '自然' },
    { en: 'sunny', zh: '晴朗的', cat: '天气' },
    { en: 'rainy', zh: '下雨的', cat: '天气' },
    { en: 'elephant', zh: '大象', cat: '动物' },
    { en: 'giraffe', zh: '长颈鹿', cat: '动物' },
    { en: 'strawberry', zh: '草莓', cat: '水果' },
    { en: 'watermelon', zh: '西瓜', cat: '水果' },
    { en: 'twelve', zh: '十二', cat: '数字' },
    { en: 'fifteen', zh: '十五', cat: '数字' },
    { en: 'twenty', zh: '二十', cat: '数字' },
    { en: 'Monday', zh: '星期一', cat: '星期' },
    { en: 'Sunday', zh: '星期日', cat: '星期' },
    { en: 'spring', zh: '春天', cat: '季节' },
    { en: 'summer', zh: '夏天', cat: '季节' },
    { en: 'autumn', zh: '秋天', cat: '季节' },
    { en: 'winter', zh: '冬天', cat: '季节' },
    { en: 'computer', zh: '电脑', cat: '物品' }
  ],
  high: [ // 五六年级词汇
    { en: 'science', zh: '科学', cat: '学科' },
    { en: 'museum', zh: '博物馆', cat: '地点' },
    { en: 'hospital', zh: '医院', cat: '地点' },
    { en: 'delicious', zh: '美味的', cat: '形容词' },
    { en: 'important', zh: '重要的', cat: '形容词' },
    { en: 'exercise', zh: '锻炼', cat: '动作' },
    { en: 'vacation', zh: '假期', cat: '生活' },
    { en: 'dictionary', zh: '字典', cat: '学习' },
    { en: 'astronaut', zh: '宇航员', cat: '职业' },
    { en: 'environment', zh: '环境', cat: '自然' }
  ]
};

const ENGLISH_DIALOG_BANK = {
  low: [
    { category: '日常对话', q: '早上见到老师，应该用英语说（ ）。', options: ['Good morning!', 'Good night!', 'Goodbye!', 'Thank you!'], answer: 'Good morning!', explain: 'Good morning! 意思是“早上好！”。', speak: 'Good morning!' },
    { category: '日常对话', q: '别人帮你捡起铅笔，你应该说（ ）。', options: ['Thank you!', 'Sorry!', 'Hello!', 'See you!'], answer: 'Thank you!', explain: '表示感谢用 Thank you!（谢谢你！）。', speak: 'Thank you!' },
    { category: '日常对话', q: '“How are you?” 的常用回答是（ ）。', options: ['I am fine, thank you.', 'I am eight.', 'My name is Tom.', 'It is a cat.'], answer: 'I am fine, thank you.', explain: 'How are you? 问“你好吗？”，回答“我很好，谢谢”。', speak: 'How are you?' },
    { category: '日常对话', q: '“What is your name?” 是在问什么？', options: ['你叫什么名字？', '你几岁了？', '你喜欢什么颜色？', '这是什么？'], answer: '你叫什么名字？', explain: 'name 是“名字”的意思。', speak: 'What is your name?' },
    { category: '日常对话', q: '想说“我喜欢苹果”，英语是（ ）。', options: ['I like apples.', 'I have a dog.', 'This is red.', 'Look at me.'], answer: 'I like apples.', explain: 'I like ... 表示“我喜欢……”。', speak: 'I like apples.' },
    { category: '日常对话', q: '“How many birds?” 是在问（ ）。', options: ['有多少只小鸟？', '小鸟是什么颜色？', '小鸟在哪里？', '这是小鸟吗？'], answer: '有多少只小鸟？', explain: 'How many 用来询问数量“有多少”。', speak: 'How many birds?' },
    { category: '自然拼读', q: '单词 "cat"（小猫）的首字母是（ ）。', options: ['c', 'k', 'b', 'd'], answer: 'c', explain: 'cat 以字母 c 开头，发 /k/ 音。', speak: 'cat' },
    { category: '自然拼读', q: '字母 "B" 的小写形式是（ ）。', options: ['b', 'd', 'p', 'q'], answer: 'b', explain: '大写 B 对应小写 b（肚子朝右）。', speak: 'B' },
    { category: '日常对话', q: '放学和同学说“再见”，用英语说是（ ）。', options: ['Goodbye!', 'Good morning!', 'Nice to meet you!', 'Welcome!'], answer: 'Goodbye!', explain: 'Goodbye! 或 Bye-bye! 表示“再见！”。', speak: 'Goodbye!' },
    { category: '日常对话', q: '“This is my friend.” 的意思是（ ）。', options: ['这是我的朋友。', '那是我的书包。', '我有一只猫。', '他很高兴。'], answer: '这是我的朋友。', explain: 'This is = 这是，my friend = 我的朋友。', speak: 'This is my friend.' },
    // 2025新版 PEP 二年级上册核心句型与情绪/玩具/居家对话
    { category: 'PEP二上句型', q: '别人问 “How do you feel?”（你感觉怎么样？），开心时可以回答（ ）。', options: ["I'm happy!", "I'm a dog.", 'It is a boat.', 'Good night!'], answer: "I'm happy!", explain: 'How do you feel? 用来询问感受，回答用 I am happy / tired / hungry 等。', speak: "How do you feel? I'm happy!" },
    { category: 'PEP二上句型', q: '想说“我累了”，用英语怎么说？', options: ["I'm tired.", "I'm nine.", "I'm tall.", 'I have a doll.'], answer: "I'm tired.", explain: 'tired 表示“累的、疲倦的”。', speak: "I'm tired." },
    { category: 'PEP二上句型', q: '指着照片问“他是谁？”，用英语说是（ ）。', options: ['Who is he?', 'What is this?', 'Where is the cat?', 'How old are you?'], answer: 'Who is he?', explain: 'Who 问“谁”，he 指男性“他”。', speak: 'Who is he?' },
    { category: 'PEP二上句型', q: '“Where is my toy car?” 是在问（ ）。', options: ['我的玩具小汽车在哪里？', '这是我的玩具小汽车吗？', '你有几辆玩具小汽车？', '玩具小汽车是什么颜色？'], answer: '我的玩具小汽车在哪里？', explain: 'Where 用来询问地点“在哪里”。', speak: 'Where is my toy car?' },
    { category: 'PEP二上句型', q: '玩具球在盒子【里面】，应该用哪个介词？It is ______ the box.', options: ['in', 'on', 'under', 'at'], answer: 'in', explain: 'in 表示“在……里面”，on 表示“在……上面”，under 表示“在……下面”。', speak: 'It is in the box.' },
    { category: 'PEP二上句型', q: '朋友过生日时，你应该对他说（ ）。', options: ['Happy birthday!', 'Good morning!', 'I am tired.', 'See you!'], answer: 'Happy birthday!', explain: 'Happy birthday! 意思是“生日快乐！”。', speak: 'Happy birthday!' },
    { category: 'PEP二上句型', q: '“I have a cute dog.” 的意思是（ ）。', options: ['我有一只可爱的小狗。', '我喜欢小猫。', '这是一只大熊。', '小狗在桌子上。'], answer: '我有一只可爱的小狗。', explain: 'have = 有，cute = 可爱的，dog = 小狗。', speak: 'I have a cute dog.' },
    { category: '自然拼读', q: '下面哪个单词是以字母 “m” 开头的？', options: ['milk', 'sun', 'boat', 'kite'], answer: 'milk', explain: 'milk（牛奶）以字母 m 开头，发 /m/ 音。', speak: 'milk' },
    { category: '自然拼读', q: '下面哪个单词是以字母 “s” 开头的？', options: ['sad', 'doll', 'room', 'cup'], answer: 'sad', explain: 'sad（难过的）以字母 s 开头，发 /s/ 音。', speak: 'sad' }
  ],
  mid: [
    { category: '英语语法', q: 'I ______ a student.', options: ['am', 'is', 'are', 'be'], answer: 'am', explain: '第一人称 I 后面搭配 be 动词 am。', speak: 'I am a student.' },
    { category: '英语语法', q: 'She ______ two big eyes.', options: ['has', 'have', 'is', 'are'], answer: 'has', explain: '第三人称单数 She 后面用 has 表示“拥有”。', speak: 'She has two big eyes.' },
    { category: '日常对话', q: '“What time is it?” 的意思是（ ）。', options: ['现在几点了？', '今天星期几？', '天气怎么样？', '这个多少钱？'], answer: '现在几点了？', explain: 'What time is it? 用来询问时间。', speak: 'What time is it?' },
    { category: '英语语法', q: 'There are three ______ on the desk.', options: ['books', 'book', 'a book', 'booking'], answer: 'books', explain: '数量大于1（three），可数名词 book 要加 s 变复数。', speak: 'There are three books on the desk.' }
  ],
  high: [
    { category: '英语语法', q: 'Yesterday I ______ to the park with my parents.', options: ['went', 'go', 'goes', 'going'], answer: 'went', explain: 'Yesterday 表示过去，go 的过去式是 went。', speak: 'Yesterday I went to the park with my parents.' },
    { category: '英语语法', q: 'Tom is ______ than Mike.', options: ['taller', 'tall', 'tallest', 'more tall'], answer: 'taller', explain: '句中有 than，形容词 tall 用比较级 taller。', speak: 'Tom is taller than Mike.' },
    { category: '英语语法', q: 'Look! The boys ______ football on the playground.', options: ['are playing', 'play', 'played', 'plays'], answer: 'are playing', explain: 'Look! 提示动作正在进行，用现在进行时 are playing。', speak: 'Look! The boys are playing football on the playground.' }
  ]
};

function getEnglishTier(gradeId) {
  if (gradeId === 'g1_1' || gradeId === 'g1_2' || gradeId === 'g2_1' || gradeId === 'g2_2') return 'low';
  if (gradeId === 'g3_1' || gradeId === 'g3_2' || gradeId === 'g4') return 'mid';
  return 'high';
}

function generateEnglishQuestion(gradeId) {
  const tier = getEnglishTier(gradeId);
  const dialogs = ENGLISH_DIALOG_BANK[tier];
  if (Math.random() < 0.35 && dialogs.length > 0) {
    const d = pick(dialogs);
    return {
      subject: 'english',
      category: d.category,
      q: d.q,
      options: shuffle(d.options),
      answer: d.answer,
      explain: d.explain,
      speak: d.speak || ''
    };
  }

  const pool = tier === 'low'
    ? ENGLISH_VOCAB.low
    : tier === 'mid'
      ? ENGLISH_VOCAB.mid.concat(ENGLISH_VOCAB.low.slice(0, 15))
      : ENGLISH_VOCAB.high.concat(ENGLISH_VOCAB.mid);

  const target = pick(pool);
  const distractors = [];
  const used = new Set([target.en]);
  let guard = 0;
  while (distractors.length < 3 && guard < 100) {
    guard++;
    const cand = pick(pool);
    if (!used.has(cand.en)) {
      used.add(cand.en);
      distractors.push(cand);
    }
  }

  const enToZh = Math.random() < 0.55;
  if (enToZh) {
    return {
      subject: 'english',
      category: `词汇·${target.cat}`,
      q: `英语单词 “${target.en}” 的中文意思是（ ）。`,
      options: shuffle([target.zh, ...distractors.map(x => x.zh)]),
      answer: target.zh,
      explain: `${target.en} = ${target.zh}（${target.cat}）。`,
      speak: target.en
    };
  } else {
    return {
      subject: 'english',
      category: `词汇·${target.cat}`,
      q: `“${target.zh}” 用英语怎么说？`,
      options: shuffle([target.en, ...distractors.map(x => x.en)]),
      answer: target.en,
      explain: `“${target.zh}”的英语是 ${target.en}。`,
      speak: target.en
    };
  }
}

// ============================================================
// 动态语文出题器（词语找不同类 / 生活动词搭配 / 反义词对对碰）
// ============================================================
const CHINESE_CATEGORY_GROUPS = [
  { name: '水果', words: ['苹果', '香蕉', '西瓜', '草莓', '葡萄', '橘子', '菠萝'] },
  { name: '蔬菜', words: ['白菜', '萝卜', '黄瓜', '番茄', '土豆', '茄子', '菠菜'] },
  { name: '交通工具', words: ['火车', '飞机', '轮船', '公交车', '自行车', '地铁'] },
  { name: '学习用品', words: ['铅笔', '橡皮', '尺子', '书包', '作业本', '文具盒'] },
  { name: '天气现象', words: ['雨点', '雪花', '冰雹', '霜冻', '雷电', '大雾'] },
  { name: '天空星体', words: ['太阳', '月亮', '星星', '北斗星', '流星'] },
  { name: '水体地貌', words: ['小溪', '河流', '海洋', '泉水', '瀑布'] },
  { name: '昆虫动物', words: ['蝴蝶', '蜜蜂', '蜻蜓', '蚂蚁', '瓢虫', '螳螂'] },
  { name: '乐器', words: ['钢琴', '二胡', '古筝', '小提琴', '笛子', '铜号'] }
];

const CHINESE_VERB_PAIRS = [
  { verb: '放', obj: '风筝', distractors: ['踢', '折', '拍'] },
  { verb: '搭', obj: '积木', distractors: ['唱', '骑', '喝'] },
  { verb: '折', obj: '纸船', distractors: ['踢', '吹', '拉'] },
  { verb: '踢', obj: '足球', distractors: ['打', '折', '弹'] },
  { verb: '打', obj: '篮球', distractors: ['踢', '吹', '捏'] },
  { verb: '采', obj: '蘑菇', distractors: ['踢', '弹', '骑'] },
  { verb: '浇', obj: '花朵', distractors: ['折', '吹', '拍'] },
  { verb: '扫', obj: '落叶', distractors: ['唱', '弹', '捏'] },
  { verb: '读', obj: '绘本', distractors: ['踢', '折', '打'] },
  { verb: '骑', obj: '单车', distractors: ['弹', '折', '捏'] },
  { verb: '吹', obj: '泡泡', distractors: ['踢', '搭', '下'] },
  { verb: '贴', obj: '春联', distractors: ['踢', '唱', '骑'] }
];

const CHINESE_ANTONYM_PAIRS = [
  ['温暖', '寒冷'], ['安静', '热闹'], ['仔细', '粗心'], ['谦虚', '骄傲'],
  ['困难', '容易'], ['笔直', '弯曲'], ['明亮', '黑暗'], ['迅速', '缓慢'],
  ['安全', '危险'], ['喜欢', '讨厌'], ['清晰', '模糊'], ['干燥', '潮湿']
];

function generateDynamicChineseQuestion() {
  const mode = randInt(1, 3);
  if (mode === 1) {
    // 动态“找不同类词语”
    const mainGroup = pick(CHINESE_CATEGORY_GROUPS);
    let oddGroup = pick(CHINESE_CATEGORY_GROUPS);
    while (oddGroup.name === mainGroup.name) {
      oddGroup = pick(CHINESE_CATEGORY_GROUPS);
    }
    const sameThree = shuffle(mainGroup.words).slice(0, 3);
    const oddWord = pick(oddGroup.words);
    const opts = shuffle([...sameThree, oddWord]);
    return {
      subject: 'chinese',
      category: '词语分类',
      q: `下面哪一个词语和其他三个【不是】同一类？`,
      options: opts,
      answer: oddWord,
      explain: `“${sameThree.join('、')}”都属于【${mainGroup.name}】，而“${oddWord}”属于【${oddGroup.name}】。`
    };
  }
  if (mode === 2) {
    // 动态生活动词搭配
    const pair = pick(CHINESE_VERB_PAIRS);
    return {
      subject: 'chinese',
      category: '词语搭配',
      q: `下面的动词搭配哪一个最合适？（ ）${pair.obj}`,
      options: shuffle([pair.verb, ...pair.distractors]),
      answer: pair.verb,
      explain: `生活中最恰当的搭配是“${pair.verb}${pair.obj}”。`
    };
  }
  // 动态反义词
  const pair = pick(CHINESE_ANTONYM_PAIRS);
  const reverse = Math.random() < 0.5;
  const askWord = reverse ? pair[1] : pair[0];
  const ansWord = reverse ? pair[0] : pair[1];
  const otherWords = CHINESE_ANTONYM_PAIRS
    .filter(p => p[0] !== pair[0])
    .map(p => pick(p));
  const distractors = shuffle(otherWords).slice(0, 3);
  return {
    subject: 'chinese',
    category: '反义词拓展',
    q: `词语 “${askWord}” 的反义词是哪一个？`,
    options: shuffle([ansWord, ...distractors]),
    answer: ansWord,
    explain: `“${askWord}”和“${ansWord}”意思相反，是一对反义词。`
  };
}

function generateChineseQuestion(gradeId) {
  // 二年级语文 32% 概率触发动态多元题（词语分类/动词搭配/拓展反义词），68% 抽取精选综合题库
  if ((gradeId === 'g2_1' || gradeId === 'g2_2') && Math.random() < 0.32) {
    return generateDynamicChineseQuestion();
  }
  const bank = CHINESE_BANK[gradeId] || CHINESE_BANK.g2_1;
  const item = pick(bank);
  return {
    subject: 'chinese',
    category: item.category,
    q: item.q,
    options: shuffle(item.options),
    answer: item.answer,
    explain: item.explain
  };
}

// ============================================================
// 对外主接口：按年级与科目生成题目（避免连续重复）
// ============================================================
let lastQuestionText = '';

function getNextQuestion(gradeId, selectedSubject) {
  const subject = selectedSubject === 'all'
    ? pick(['chinese', 'math', 'english'])
    : selectedSubject;

  let qObj = null;
  for (let i = 0; i < 6; i++) {
    if (subject === 'math') qObj = generateMathQuestion(gradeId);
    else if (subject === 'english') qObj = generateEnglishQuestion(gradeId);
    else qObj = generateChineseQuestion(gradeId);

    if (qObj.q !== lastQuestionText) break;
  }
  lastQuestionText = qObj.q;
  return qObj;
}
