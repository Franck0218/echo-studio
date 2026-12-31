/* =====================================================================
 * Echo Studio 回声练习室 · 内容数据 v2（由"内容/产品组"维护）
 * 44 个英语国际音标（英音体系，兼容美音）+ 最小对立组 + 句子跟读库
 * words 中每一对 [wordA, wordB]：wordA 含音标 a，wordB 含音标 b
 * sp 为该音标的常见拼写规律（音标→认词的桥梁，衔接自然拼读）
 * ===================================================================== */

const PHONEMES = [
  /* ---------- 元音 · 单元音 ---------- */
  { s:'iː', t:'v', sp:['ee','ea','e(开音节)','ie','ey'], tip:'长元音。嘴角向两侧拉伸像微笑，舌尖抵下齿，音要拖长、肌肉紧张。', words:['see','tea','eat','she','key','green'] },
  { s:'ɪ',  t:'v', sp:['i(闭音节)','y','u'], tip:'短元音。嘴半开、肌肉放松，比 /iː/ 更短促、更靠中央。别拉长！', words:['sit','big','fish','this','city','with'] },
  { s:'e',  t:'v', sp:['e','ea'], tip:'短元音。嘴半开，舌尖抵下齿，像中文“诶”但口型更扁更短。', words:['bed','pen','ten','egg','red','best'] },
  { s:'æ',  t:'v', sp:['a(闭音节)'], tip:'短元音。嘴张大、下巴明显下压，像被惊到时“啊——”的前半段。', words:['cat','map','bad','hand','apple','back'] },
  { s:'ɑː', t:'v', sp:['ar','a(f/Th后)','al'], tip:'长元音。嘴张到最大，舌身后缩压低，像医生看喉咙时的“啊”。', words:['car','star','father','arm','heart','far'] },
  { s:'ɒ',  t:'v', sp:['o(闭音节·英音)'], tip:'短元音（英音）。嘴张圆但立刻收短；美音常读成 /ɑː/。', words:['dog','hot','box','stop','clock','shop'] },
  { s:'ɔː', t:'v', sp:['or','aw','al','au','oor'], tip:'长元音。双唇收圆并用力前突，像吹蜡烛的口型，音拖长。', words:['door','four','ball','short','walk','horse'] },
  { s:'ʊ',  t:'v', sp:['oo','u','ou'], tip:'短元音。双唇微微收圆但不突出，短促放松，别读成 /uː/。', words:['book','put','good','look','foot','would'] },
  { s:'uː', t:'v', sp:['oo','u(开音节)','ew','ue'], tip:'长元音。双唇收圆并明显前突，像撅嘴吹口哨，音拖长。', words:['blue','food','moon','school','two','shoe'] },
  { s:'ʌ',  t:'v', sp:['u','o','ou'], tip:'短元音。嘴自然半开，舌位居中，短促干脆，像轻快的“啊”。', words:['cup','sun','bus','love','mother','up'] },
  { s:'ɜː', t:'v', sp:['ir','er','ur','ear','w+or'], tip:'长元音。双唇自然放松，美音需卷舌（bird）。持续、含糊而长。', words:['bird','girl','work','nurse','her','early'] },
  { s:'ə',  t:'v', sp:['a','e','i','o','u(弱读音节)'], tip:'中央弱读元音（Schwa）。英语中最常见的音：轻、短、含糊，出现在非重读音节。', words:['about','banana','sofa','teacher','water','again'] },
  { s:'eɪ', t:'v', sp:['a(开音节)','ai','ay','ey','ei'], tip:'从 /e/ 滑向 /ɪ/，前重后轻。注意结尾不要读成中文“衣”。', words:['day','make','rain','play','eight','name'] },
  { s:'aɪ', t:'v', sp:['i(开音节)','y','igh','ie'], tip:'从 /a/ 滑向 /ɪ/，口型从大变小。字母 i 的常见读音。', words:['time','like','my','five','night','right'] },
  { s:'ɔɪ', t:'v', sp:['oi','oy'], tip:'从 /ɔ/ 滑向 /ɪ/，先圆唇后展唇。中文没有这个音。', words:['boy','toy','noise','coin','enjoy','oil'] },
  { s:'əʊ', t:'v', sp:['o(开音节)','oa','ow','oe'], tip:'从 /ə/ 滑向 /ʊ/（英音）；美音更像 /oʊ/。别读成中文“欧”一滑到底。', words:['go','home','no','boat','know','phone'] },
  { s:'aʊ', t:'v', sp:['ou','ow'], tip:'从 /a/ 滑向 /ʊ/，口型从大开到收圆。', words:['now','house','out','down','cow','how'] },
  { s:'ɪə', t:'v', sp:['ear','eer','ere'], tip:'从 /ɪ/ 滑向 /ə/，前短后轻。常见于 -ere / -ear 组合。', words:['ear','here','beer','near','year','idea'] },
  { s:'eə', t:'v', sp:['air','are','ear','ere'], tip:'从 /e/ 滑向 /ə/，近似“哎儿”。常见于 -air / -are 组合。', words:['air','hair','there','care','where','pear'] },
  { s:'ʊə', t:'v', sp:['ure','our','oor'], tip:'从 /ʊ/ 滑向 /ə/。较少见；美音常合并为 /ʊr/。', words:['tour','sure','poor','cure','Europe','jewel'] },

  /* ---------- 辅音 · 爆破音 ---------- */
  { s:'p', t:'c', sp:['p','pp'], tip:'双唇先紧闭憋气，再突然弹开送气（清音，声带不振动）。词首送气要强。', words:['pen','pig','map','stop','apple','happy'] },
  { s:'b', t:'c', sp:['b','bb'], tip:'口型同 /p/，但声带振动（浊音），送气弱。', words:['big','bed','job','book','table','club'] },
  { s:'t', t:'c', sp:['t','tt'], tip:'舌尖抵上齿龈后弹开送气（清音）。', words:['ten','cat','sit','water','time','top'] },
  { s:'d', t:'c', sp:['d','dd'], tip:'口型同 /t/，但声带振动（浊音）。', words:['dog','day','bad','read','hand','word'] },
  { s:'k', t:'c', sp:['k','c','ck','ch','q(u)'], tip:'舌后部抵软腭后弹开送气（清音）。', words:['cat','key','book','back','school','work'] },
  { s:'g', t:'c', sp:['g','gg','gu'], tip:'口型同 /k/，但声带振动（浊音）。', words:['go','big','egg','good','girl','bag'] },

  /* ---------- 辅音 · 摩擦音 ---------- */
  { s:'f', t:'c', sp:['f','ff','ph','gh'], tip:'上齿轻咬下唇，气流从缝隙挤出（清音）。', words:['fish','four','life','off','coffee','face'] },
  { s:'v', t:'c', sp:['v','ve'], tip:'口型同 /f/，但声带振动（浊音）。中文没有此音，别读成 /w/。', words:['very','five','love','voice','video','give'] },
  { s:'θ', t:'c', sp:['th'], tip:'舌尖轻放在上下齿之间，气流挤出（清音）。中文没有此音，别读成 /s/。', words:['think','three','mouth','path','thank','month'] },
  { s:'ð', t:'c', sp:['th'], tip:'口型同 /θ/，但声带振动（浊音），常见于功能词。', words:['this','that','mother','they','with','breathe'] },
  { s:'s', t:'c', sp:['s','ss','c(e/i)','sc'], tip:'舌尖靠近上齿龈但不接触，气流摩擦而出（清音）。', words:['sun','see','bus','class','six','house'] },
  { s:'z', t:'c', sp:['z','zz','s(复数/es)','x'], tip:'口型同 /s/，但声带振动（浊音）。', words:['zoo','zero','nose','eyes','music','please'] },
  { s:'ʃ', t:'c', sp:['sh','ch(法语源)','ti','ci'], tip:'双唇略前突，舌身抬向硬腭前部，像安静时“嘘——”（清音）。', words:['she','shop','fish','sure','wash','English'] },
  { s:'ʒ', t:'c', sp:['s(ure)','si(on)','ge(法语源)'], tip:'口型同 /ʃ/，但声带振动（浊音）。只出现在少数词中。', words:['usually','measure','television','pleasure','decision','vision'] },
  { s:'h', t:'c', sp:['h','wh'], tip:'气流从喉咙自由呼出，像呵气取暖，唇舌不阻碍（清音）。', words:['he','hat','home','behind','hand','who'] },

  /* ---------- 辅音 · 破擦音 ---------- */
  { s:'tʃ', t:'c', sp:['ch','tch','t(ure)'], tip:'先堵住气流再突然放开并摩擦，像“吃”的声母但更靠前、更轻（清音）。', words:['chair','check','lunch','teach','watch','China'] },
  { s:'dʒ', t:'c', sp:['j','g(e/i/y)','dge'], tip:'口型同 /tʃ/，但声带振动（浊音），像“举”的声母。', words:['job','just','orange','jump','page','bridge'] },

  /* ---------- 辅音 · 鼻音 / 其他 ---------- */
  { s:'m', t:'c', sp:['m','mm'], tip:'双唇紧闭，气流全部从鼻腔通过（浊音）。', words:['man','moon','home','some','come','time'] },
  { s:'n', t:'c', sp:['n','nn','kn(k不发音)'], tip:'舌尖抵上齿龈，气流从鼻腔通过（浊音）。', words:['no','nine','sun','pen','night','hand'] },
  { s:'ŋ', t:'c', sp:['ng','nk'], tip:'舌后部抵软腭，气流从鼻腔通过（浊音）。中文没有此音，注意别读成 /n/。', words:['sing','long','thing','ring','bank','thanks'] },
  { s:'l', t:'c', sp:['l','ll'], tip:'舌尖抵上齿龈，气流从舌两侧通过。词首清晰，词尾发“暗 L”（舌后部抬高）。', words:['like','left','ball','feel','help','blue'] },
  { s:'r', t:'c', sp:['r','rr','wr(w不发音)'], tip:'舌尖卷起但不碰任何部位，双唇略收圆。中文没有此音，别读成“日”。', words:['red','right','run','three','tree','brown'] },
  { s:'w', t:'c', sp:['w','wh','u'], tip:'双唇收圆后迅速滑向下一个音，像鸟叫“呜”的起始。', words:['we','want','water','window','one','away'] },
  { s:'j', t:'c', sp:['y','i(元音前)'], tip:'舌面抬向硬腭，气流轻微摩擦滑出，像“耶”的起始（写作 y）。', words:['yes','you','year','music','yellow','use'] },
];

/* ---------- 最小对立组（听辨训练的核心素材） ----------
 * 每组：a/b 为一对易混音标，words 为 [含a的词, 含b的词] 对
 * tip 中文说明混淆点
 */
const CONTRASTS = [
  /* 元音 */
  { id:'iː-ɪ', a:'iː', b:'ɪ', tip:'长紧微笑音 vs 短松音：ship(船) ≠ sheep(羊)', words:[['ship','sheep'],['sit','seat'],['hit','heat'],['fill','feel'],['live','leave'],['bit','beat'],['chip','cheap'],['it','eat'],['still','steal'],['grin','green']] },
  { id:'e-æ',  a:'e',  b:'æ', tip:'口型半开 vs 大张：bed(床) ≠ bad(坏)', words:[['bed','bad'],['pen','pan'],['said','sad'],['men','man'],['send','sand'],['bet','bat'],['met','mat'],['dead','dad'],['lend','land'],['gem','jam']] },
  { id:'æ-ʌ',  a:'æ',  b:'ʌ', tip:'大开口 vs 半开口：cat(猫) ≠ cut(切)', words:[['cat','cut'],['hat','hut'],['bag','bug'],['sat','shut'],['map','cup'],['ran','run']] },
  { id:'ɒ-ɔː', a:'ɒ',  b:'ɔː', tip:'短圆唇 vs 长圆唇：pot(锅) ≠ port(港口)', words:[['cot','caught'],['shot','short'],['pot','port'],['not','nought'],['spot','sport'],['cock','cork'],['cod','cord'],['stock','stork']] },
  { id:'ʊ-uː', a:'ʊ',  b:'uː', tip:'短松圆唇 vs 长紧圆唇：full(满) ≠ fool(傻瓜)', words:[['full','fool'],['pull','pool'],['book','boot'],['look','Luke'],['wood','wooed'],['put','boot']] },
  { id:'ʌ-ɑː', a:'ʌ',  b:'ɑː', tip:'短中央音 vs 长后缩音：cut(切) ≠ cart(马车)', words:[['cut','cart'],['hut','heart'],['lark','luck'],['part','putt'],['barn','bun'],['heart','hut']] },
  { id:'eɪ-e', a:'eɪ', b:'e',  tip:'双元音 vs 短元音：late(迟) ≠ let(让)', words:[['late','let'],['pain','pen'],['taste','test'],['wait','wet'],['main','men'],['safe','self'],['shape','step']] },
  { id:'aɪ-e', a:'aɪ', b:'e',  tip:'大开口双元音 vs 短元音：night(夜) ≠ net(网)', words:[['night','net'],['light','let'],['bite','bet'],['side','said'],['ride','red'],['pride','press']] },
  { id:'əʊ-ɔː',a:'əʊ', b:'ɔː', tip:'滑动圆唇 vs 固定长圆唇：coat(外套) ≠ court(球场)', words:[['coat','court'],['boat','bought'],['woke','walk'],['so','saw'],['note','nought'],['low','law']] },
  { id:'aʊ-əʊ',a:'aʊ', b:'əʊ', tip:'先开后圆 vs 直接圆唇：now(现在) ≠ know(知道)', words:[['now','know'],['down','dawn'],['loud','load'],['couch','coach'],['noun','known'],['brown','throne']] },

  /* 辅音 */
  { id:'p-b',  a:'p',  b:'b',  tip:'清送气 vs 浊不送气：pig(猪) ≠ big(大)', words:[['pig','big'],['pack','back'],['pay','bay'],['pin','bin'],['pie','buy'],['pear','bear']] },
  { id:'t-d',  a:'t',  b:'d',  tip:'清送气 vs 浊：tie(领带) ≠ die(死)', words:[['tie','die'],['town','down'],['toe','Doe'],['two','do'],['tear','deer'],['train','drain']] },
  { id:'k-g',  a:'k',  b:'g',  tip:'清送气 vs 浊：cap(帽子) ≠ gap(缺口)', words:[['cap','gap'],['came','game'],['coat','goat'],['class','glass'],['card','guard'],['cold','gold']] },
  { id:'f-v',  a:'f',  b:'v',  tip:'清唇齿音 vs 浊唇齿音：fan(风扇) ≠ van(货车)', words:[['fan','van'],['fat','vat'],['fast','vast'],['few','view'],['ferry','very'],['fine','vine']] },
  { id:'θ-s',  a:'θ',  b:'s',  tip:'伸舌咬音 vs 普通擦音：think(想) ≠ sink(水槽)', words:[['think','sink'],['thin','sin'],['path','pass'],['mouth','mouse'],['thank','sank'],['bath','bass']] },
  { id:'θ-f',  a:'θ',  b:'f',  tip:'伸舌 vs 咬唇：three(三) ≠ free(自由)', words:[['three','free'],['throat','float'],['thin','fin'],['thought','fought'],['thigh','fie'],['thirst','first']] },
  { id:'ð-d',  a:'ð',  b:'d',  tip:'浊伸舌音 vs 爆破音：they(他们) ≠ day(天)', words:[['they','day'],['then','den'],['there','dare'],['though','dough'],['breathe','breed'],['than','dan']] },
  { id:'v-w',  a:'v',  b:'w',  tip:'上齿咬唇 vs 双唇圆滑：vest(马甲) ≠ west(西)', words:[['vest','west'],['vine','wine'],['veil','whale'],['verse','worse'],['vet','wet'],['veal','wheel']] },
  { id:'s-ʃ',  a:'s',  b:'ʃ',  tip:'平舌 vs 翘唇“嘘”音：seat(座位) ≠ sheet(床单)', words:[['seat','sheet'],['sip','ship'],['sew','show'],['sign','shine'],['same','shame'],['sock','shock']] },
  { id:'tʃ-ʃ', a:'tʃ', b:'ʃ',  tip:'破擦 vs 纯摩擦：chip(薯片) ≠ ship(船)', words:[['chip','ship'],['chin','shin'],['cheap','sheep'],['cheat','sheet'],['watch','wash'],['cherry','sherry']] },
  { id:'tʃ-dʒ',a:'tʃ', b:'dʒ', tip:'清破擦 vs 浊破擦：cheap(便宜) ≠ jeep(吉普)', words:[['cheap','jeep'],['chain','Jane'],['chew','Jew'],['choke','joke'],['batch','badge'],['chin','gin']] },
  { id:'b-v',  a:'b',  b:'v',  tip:'双唇爆破 vs 唇齿摩擦：boat(船) ≠ vote(投票)', words:[['boat','vote'],['berry','very'],['best','vest'],['bolt','volt'],['bent','vent'],['bat','vat']] },
  { id:'l-r',  a:'l',  b:'r',  tip:'舌侧音 vs 卷舌音：light(灯) ≠ right(对)', words:[['light','right'],['lock','rock'],['long','wrong'],['collect','correct'],['glass','grass'],['fly','fry']] },
  { id:'n-ŋ',  a:'n',  b:'ŋ',  tip:'前鼻音 vs 后鼻音：sin(罪) ≠ sing(唱)', words:[['sin','sing'],['run','rung'],['thin','thing'],['ban','bang'],['kin','king'],['win','wing']] },
  { id:'m-n',  a:'m',  b:'n',  tip:'双唇鼻音 vs 齿龈鼻音：map(地图) ≠ nap(小睡)', words:[['map','nap'],['meet','neat'],['mine','nine'],['some','son'],['mood','nude'],['mill','nil']] },
  { id:'n-l',  a:'n',  b:'l',  tip:'鼻音 vs 舌侧音（方言重灾区）：night(夜) ≠ light(灯)', words:[['night','light'],['nine','line'],['know','low'],['net','let'],['snow','slow'],['knot','lot']] },
  { id:'r-w',  a:'r',  b:'w',  tip:'卷舌音 vs 圆唇滑音：rake(耙) ≠ wake(醒)', words:[['rake','wake'],['right','white'],['ride','wide'],['red','wed'],['rave','wave'],['room','whom']] },
];

/* ---------- 句子跟读库（影子跟读的落地素材） ----------
 * 每句聚焦一个对立组，含两组音的词，读通一句 = 两组音同时练
 */
const SENTENCES = [
  { g:'iː-ɪ', t:'The sheep is sleeping deep in the green field.' },
  { g:'iː-ɪ', t:'Sit still and eat this fish with me.' },
  { g:'e-æ',  t:'The sad man left ten pens on the bed.' },
  { g:'e-æ',  t:'Do not get mad at the bad egg, Jack.' },
  { g:'æ-ʌ',  t:'My uncle cut the apple with a sharp knife.' },
  { g:'æ-ʌ',  t:'The happy puppy runs under the hot sun.' },
  { g:'ɒ-ɔː', t:'The short boss bought a hot dog for Paul.' },
  { g:'ɒ-ɔː', t:'He shot the ball over the wall at four.' },
  { g:'ʊ-uː', t:'She took a good look at the blue pool.' },
  { g:'ʊ-uː', t:'The cook put sugar in the school lunch.' },
  { g:'ʌ-ɑː', t:'My heart jumped when I saw the dark car.' },
  { g:'ʌ-ɑː', t:'The young aunt parked the bus near the farm.' },
  { g:'eɪ-e', t:'Do not let the late guest taste the wet cake.' },
  { g:'eɪ-e', t:'Wait, Dan said the test was eight pages.' },
  { g:'aɪ-e', t:'Last night my white kite fell on the net.' },
  { g:'aɪ-e', t:'The red sign said, do not ride here.' },
  { g:'əʊ-ɔː',t:'Do not walk home alone in the cold snow.' },
  { g:'əʊ-ɔː',t:'Joan showed her gold watch by the door.' },
  { g:'aʊ-əʊ',t:'Now I know how to throw snowballs slow.' },
  { g:'aʊ-əʊ',t:'The loud owl flew down to the old town.' },
  { g:'p-b',  t:'Please put the big black pig in the pen.' },
  { g:'p-b',  t:'Bob paid a lot for the pretty blue book.' },
  { g:'t-d',  t:'Do not tell Dad that Ted tore the ticket.' },
  { g:'t-d',  t:'Two tired dogs dug a deep hole at ten.' },
  { g:'k-g',  t:'The gray goat got into the cold garden.' },
  { g:'k-g',  t:'Kate gave the green cap to her good friend.' },
  { g:'f-v',  t:'Vera found five very fine views of the valley.' },
  { g:'f-v',  t:'Fred flew over the frozen river in February.' },
  { g:'θ-s',  t:'I think something thick sank in the sink.' },
  { g:'θ-s',  t:'Thanks for passing the salt; this soup is worth it.' },
  { g:'θ-f',  t:'Three thirsty frogs fought through the frost.' },
  { g:'θ-f',  t:'He fought the flu for a month and felt worse.' },
  { g:'ð-d',  t:'Then they dared to breathe the cold day air.' },
  { g:'ð-d',  t:'Neither brother would rather do the dishes.' },
  { g:'v-w',  t:'We went west in a white van on Wednesday.' },
  { g:'v-w',  t:'Wendy waved while Vera drove over the wet road.' },
  { g:'s-ʃ',  t:'She sold six short shirts at the show.' },
  { g:'s-ʃ',  t:'The shy chef washed dishes and saw a shark.' },
  { g:'tʃ-ʃ', t:'The rich chef chose fresh cheese for the dish.' },
  { g:'tʃ-ʃ', t:'The children chased the chicken and caught the sheep.' },
  { g:'tʃ-dʒ',t:'George jumped off the bridge and chased the jeep.' },
  { g:'tʃ-dʒ',t:'Jim charged Jane for the large orange juice.' },
  { g:'b-v',  t:'Vote for the best verb: love or leave.' },
  { g:'b-v',  t:'Vera bent the bolt and voted for Bert.' },
  { g:'l-r',  t:'Larry read the long letter by the red lamp.' },
  { g:'l-r',  t:'The correct road leads to the rocky lake.' },
  { g:'n-ŋ',  t:'The king sang along the long river in spring.' },
  { g:'n-ŋ',  t:'Bring the ring and the thin string to the bank.' },
  { g:'m-n',  t:'Nine men met near the new moon at noon.' },
  { g:'m-n',  t:'Mum named the mini map and marked nine pins.' },
  { g:'r-w',  t:'Wendy rode the wrong way around the round lake.' },
  { g:'r-w',  t:'The red rooster woke Ray at noon.' },
  { g:'n-l',  t:'Nine lions lined up along the lane at night.' },
  { g:'n-l',  t:'Little Nelly lent Lane a needle at noon.' },
];

/* ---------- 单词音标转写库（"看音标选词"题型数据） ----------
 * 键为单词，值为英式 IPA（不含斜线）
 */
const WORD_IPA = {
  /* iː-ɪ */
  ship:'ʃɪp', sheep:'ʃiːp', sit:'sɪt', seat:'siːt', hit:'hɪt', heat:'hiːt', fill:'fɪl', feel:'fiːl',
  live:'lɪv', leave:'liːv', bit:'bɪt', beat:'biːt', chip:'tʃɪp', cheap:'tʃiːp', it:'ɪt', eat:'iːt',
  still:'stɪl', steal:'stiːl', grin:'ɡrɪn', green:'ɡriːn',
  /* e-æ */
  bed:'bed', bad:'bæd', pen:'pen', pan:'pæn', said:'sed', sad:'sæd', men:'men', man:'mæn',
  send:'send', sand:'sænd', bet:'bet', bat:'bæt', met:'met', mat:'mæt', dead:'ded', dad:'dæd',
  lend:'lend', land:'lænd', gem:'dʒem', jam:'dʒæm',
  /* æ-ʌ */
  cat:'kæt', cut:'kʌt', hat:'hæt', hut:'hʌt', bag:'bæɡ', bug:'bʌɡ', sat:'sæt', shut:'ʃʌt',
  map:'mæp', cup:'kʌp', ran:'ræn', run:'rʌn',
  /* ɒ-ɔː */
  cot:'kɒt', caught:'kɔːt', shot:'ʃɒt', short:'ʃɔːt', pot:'pɒt', port:'pɔːt', not:'nɒt', nought:'nɔːt',
  spot:'spɒt', sport:'spɔːt', cock:'kɒk', cork:'kɔːk', cod:'kɒd', cord:'kɔːd', stock:'stɒk', stork:'stɔːk',
  /* ʊ-uː */
  full:'fʊl', fool:'fuːl', pull:'pʊl', pool:'puːl', book:'bʊk', boot:'buːt', look:'lʊk', Luke:'luːk',
  wood:'wʊd', wooed:'wuːd', put:'pʊt',
  /* ʌ-ɑː */
  cart:'kɑːt', heart:'hɑːt', lark:'lɑːk', luck:'lʌk', part:'pɑːt', putt:'pʌt', barn:'bɑːn', bun:'bʌn',
  /* eɪ-e */
  late:'leɪt', let:'let', pain:'peɪn', taste:'teɪst', test:'test', wait:'weɪt', wet:'wet',
  main:'meɪn', safe:'seɪf', self:'self', shape:'ʃeɪp', step:'step',
  /* aɪ-e */
  night:'naɪt', net:'net', light:'laɪt', bite:'baɪt', side:'saɪd', ride:'raɪd', red:'red',
  pride:'praɪd', press:'pres',
  /* əʊ-ɔː */
  coat:'kəʊt', court:'kɔːt', boat:'bəʊt', bought:'bɔːt', woke:'wəʊk', walk:'wɔːk', so:'səʊ', saw:'sɔː',
  note:'nəʊt', low:'ləʊ', law:'lɔː',
  /* aʊ-əʊ */
  now:'naʊ', know:'nəʊ', down:'daʊn', dawn:'dɔːn', loud:'laʊd', load:'ləʊd', couch:'kaʊtʃ', coach:'kəʊtʃ',
  noun:'naʊn', known:'nəʊn', brown:'braʊn', throne:'θrəʊn',
  /* p-b */
  pig:'pɪɡ', big:'bɪɡ', pack:'pæk', back:'bæk', pay:'peɪ', bay:'beɪ', pin:'pɪn', bin:'bɪn',
  pie:'paɪ', buy:'baɪ', pear:'peə', bear:'beə',
  /* t-d */
  tie:'taɪ', die:'daɪ', town:'taʊn', toe:'təʊ', Doe:'dəʊ', two:'tuː', do:'duː', tear:'tɪə', deer:'dɪə',
  train:'treɪn', drain:'dreɪn',
  /* k-g */
  cap:'kæp', gap:'ɡæp', came:'keɪm', game:'ɡeɪm', coat:'kəʊt', goat:'ɡəʊt', class:'klɑːs', glass:'ɡlɑːs',
  card:'kɑːd', guard:'ɡɑːd', cold:'kəʊld', gold:'ɡəʊld',
  /* f-v */
  fan:'fæn', van:'væn', fat:'fæt', vat:'væt', fast:'fɑːst', vast:'vɑːst', few:'fjuː', view:'vjuː',
  ferry:'ˈferi', very:'ˈveri', fine:'faɪn', vine:'vaɪn',
  /* θ-s */
  think:'θɪŋk', sink:'sɪŋk', thin:'θɪn', sin:'sɪn', path:'pɑːθ', pass:'pɑːs', mouth:'maʊθ', mouse:'maʊs',
  thank:'θæŋk', sank:'sæŋk', bath:'bɑːθ', bass:'beɪs',
  /* θ-f */
  three:'θriː', free:'friː', throat:'θrəʊt', float:'fləʊt', fin:'fɪn', thought:'θɔːt', fought:'fɔːt',
  thigh:'θaɪ', fie:'faɪ', thirst:'θɜːst', first:'fɜːst',
  /* ð-d */
  they:'ðeɪ', day:'deɪ', then:'ðen', den:'den', there:'ðeə', dare:'deə', though:'ðəʊ', dough:'dəʊ',
  breathe:'briːð', breed:'briːd', than:'ðæn', dan:'dæn',
  /* v-w */
  vest:'vest', west:'west', wine:'waɪn', veil:'veɪl', whale:'weɪl', verse:'vɜːs', worse:'wɜːs',
  vet:'vet', veal:'viːl', wheel:'wiːl',
  /* s-ʃ */
  sheet:'ʃiːt', sip:'sɪp', sew:'səʊ', show:'ʃəʊ', sign:'saɪn', shine:'ʃaɪn', same:'seɪm', shame:'ʃeɪm',
  sock:'sɒk', shock:'ʃɒk',
  /* tʃ-ʃ */
  chin:'tʃɪn', shin:'ʃɪn', cheat:'tʃiːt', watch:'wɒtʃ', wash:'wɒʃ', cherry:'ˈtʃeri', sherry:'ˈʃeri',
  /* tʃ-dʒ */
  jeep:'dʒiːp', chain:'tʃeɪn', Jane:'dʒeɪn', chew:'tʃuː', Jew:'dʒuː', choke:'tʃəʊk', joke:'dʒəʊk',
  batch:'bætʃ', badge:'bædʒ', gin:'dʒɪn',
  /* b-v */
  vote:'vəʊt', berry:'ˈberi', best:'best', bolt:'bəʊlt', volt:'vəʊlt', bent:'bent', vent:'vent', vat:'væt',
  /* l-r */
  right:'raɪt', lock:'lɒk', rock:'rɒk', long:'lɒŋ', wrong:'rɒŋ', collect:'kəˈlekt', correct:'kəˈrekt',
  grass:'ɡrɑːs', fly:'flaɪ', fry:'fraɪ',
  /* n-ŋ */
  sing:'sɪŋ', rung:'rʌŋ', thing:'θɪŋ', ban:'bæn', bang:'bæŋ', kin:'kɪn', king:'kɪŋ', win:'wɪn', wing:'wɪŋ',
  /* m-n */
  nap:'næp', meet:'miːt', neat:'niːt', mine:'maɪn', nine:'naɪn', some:'sʌm', son:'sʌn', mood:'muːd',
  nude:'njuːd', mill:'mɪl', nil:'nɪl',
  /* n-l */
  line:'laɪn', low:'ləʊ', snow:'snəʊ', slow:'sləʊ', knot:'nɒt', lot:'lɒt',
  /* r-w */
  rake:'reɪk', wake:'weɪk', white:'waɪt', wide:'waɪd', wed:'wed', rave:'reɪv', wave:'weɪv', room:'ruːm', whom:'huːm',
};
const WORD_LIST = Object.keys(WORD_IPA);
