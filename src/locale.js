// Keep simulation identifiers independent of the current language.
export let chinese = false
export const L = (en, zh) => (chinese ? zh : en)
export function language(value) {
  chinese = value === 'zh'
  document.documentElement.lang = chinese ? 'zh-Hans' : 'en'
  document.title = L('NADIR · City of Two Skies', '垂城 · 双重天际')
}
const words = new Map()
function add(rows) {
  for (const pair of rows.trim().split(/[|\n]/)) {
    const [en, zh] = pair.split('=')
    if (en && zh) words.set(en.trim(), zh.trim())
  }
}
add(`
Meridian=日冕城|Bellwater=钟水湾|City of Rain=雨城|Upper Spires=云上尖塔|The Seam=大裂隙|Deep Undercity=深层下城|Grand Full Loop=全城环游
The Aperture=天环之门|The Inversion=倒悬天际|Afterlight=余晖|Helix Rise=螺旋升空|Night Line=夜行线|Drift crossing=漂流渡口
Sun Orchard=晴光果园|Drift Station=漂流站|The Weir=界堰|Graft Market=拼接集市|Spore Garden=孢子庭院|Coil Stair=螺旋天梯|Silt Radio=淤泥电台|The Cistern=蓄水宫|Root Station=根基站|Rust Arcade=锈铁商街|Vapour Club=蒸汽俱乐部|The Roots=根基层|Lantern Walk=灯笼街|Rain Court=雨庭|Sun line=日光线
Nine Bells=九钟坪|Rookery Walk=栖鸟坡道|Flood Mark=洪水刻痕|Tin Kettle=锡壶汤摊|High Table=凌霄台|The Reed=鸣簧殿|Salt Baths=盐泉浴场|Corona Pier=日冕码头|The Rookery=太阳鸟栖园|Saffron Arcade=藏红花市集|Solar Court=日轮广场|Petal Bridges=花瓣双桥|Rookery Way=栖鸟径|Saffron Way=藏红花大道
Indigo=靛蓝染坊|Slow Boil=慢煮茶室|Night Shift=夜班机修厂|Fern Glass=蕨光温室|Air & Oil=风油泵房|Radio Reef=电波礁|Dusk Mail=黄昏邮局|Lens Loft=镜片工坊|Paper Moon=纸月印社|Low Tide=落潮廊|Quay Stairs=码头楼梯|Moth Hall=飞蛾花廊
Lantern Air=灯笼空港|Keel House=龙骨车库|Lacquer=漆坊|Last Bowl=末班面馆|High Water=高潮坪|Cloud Wharf=云港|Undertow=暗流|Solstice=至日台|The Needle=针塔|Cinder Quay=余烬码头|The Aerie=鹰巢
Kestrel=红隼|Mako=鲭鲨|Ibis=朱鹮|Sable=紫貂|Shrike=伯劳|Lumen=流明
Pearl Road=明珠路|Copper Crossing=铜桥|Jetty Nine=九号码头|Glass Incline=琉璃坡|The Long Blue=长蓝廊|Pipe Organ=管风琴|Whalebone Way=鲸骨路|Switchback=折返坡|Iris Intake=虹膜风口|Eclipse Archive=日蚀档案馆|High Gallery=高空画廊|Relay Repair=中继维修铺|Room 303=303 室|Night Kitchen=深夜食堂|East Arcade=东廊|Glass Keys=琉璃琴键|Sky Passage=天空通廊|Cloud Garden=云上花园|Wind Organ=风鸣厅|Vesper House=暮星大厦|The Atrium=中庭
Bell Lane=钟巷|The Flue=烟道|Hiss Alley=蒸汽巷|The Descent=下行道|Condensers=冷凝塔|Glasshouse Rise=温室坡|East approach=东引桥|West approach=西引桥|Umbrella Row=伞街|Backwash=回流巷|Laundry Line=晾衣巷|Lily Street=百合街|Monsoon=季风夜市|Spindle Gate=纺锤门|Fruit Bats=果蝠巷|Cirrus=卷云径|The Slipstream=尾流道|Iris Crossing=虹膜桥
Zenith Express=天顶快线|Tide Exchange=潮汐枢纽|Zenith=天顶站|The Night Line=夜行线|Bird Market=鸟市|Atrium=中庭|Ferry Pier=渡船码头|Sky Shrine=天空神社|Night Ferry=夜渡船|Vertical transit=垂直升降中|Kite Gardens=风筝园|Upper air=高空|The Undercroft=地下拱廊|Radio Row=电台街|Luna Transit=月轨交通|Heliograph=日光信标|Deep Express=深渊直梯|Freight Line=货运线|Moon Pool=月池|Draft Tube=上升气流井|Flight shaft=飞行竖井
Aureole=光晕层|High bridges=高架桥群|Lantern=灯火层|Undercroft=地下拱廊|Drift=漂流层|Graft=拼接层|Spore=孢子层|Bedrock=基岩层|Air berth=空中泊位|Parked car=已停泊飞车|Lift=升降梯|Deck beacon=步道信标|Your position=当前位置|The Foundry=铸造厂|The Spindle=纺锤塔|Observatory=观星台|Sky Orchard=空中果园|Pearl Arcade=明珠商廊|Iris Works=虹膜工场|Bath House=浴场|Sky Tram=空中电车
Walk=步行|Pilot=驾驶|Pack=背包|Film=巡游|Flight=巡游|Rocket pack=火箭背包|Land on deck=在平台着陆|Cooling=冷却中|Boost=加速|Jet=飞行|Car=找车|View=视角|Jetpack=火箭背包|Find car=寻找飞车|Move=移动|Run=奔跑|Click to look=点击锁定视角|Arrow keys to look=方向键转动视角|Focus=凝视|Pause=暂停|Release=释放鼠标|Rise=上升|Dive=下潜|Land=着陆|Dock=停泊|Climb=爬升|Deck 01=平台 01|Deck 12=平台 12|Deck B2=平台 B2|Sound off=声音关|Sound on=声音开
Call the morning=唤醒清晨|Tune the lift engines=调校升降引擎|Broadcast to the Roots=向根基层广播|Pulse the dance floor=点亮舞池|Reverse the drainage fans=反转排水涡轮|Sing to the spore beds=为孢子苗床歌唱|Ring the tide bell=敲响潮钟|Take a bowl of ginger broth=来碗姜汤
Unfold the heliograph=展开日光信标|Fold the heliograph=收起日光信标|Turn the sun mirrors=转动日光镜|Call the sunbirds=呼唤太阳鸟|Sound the glass reeds=奏响玻璃簧管|Press a glass of sun=榨杯阳光果汁|Run the dye bath=启动染缸|Spin the ferry dynamo=启动渡船发电机|Pollinate the night garden=为夜花授粉|Bleed the brass pipes=给铜管排气|Play the lost recording=播放遗失的录音
Turn the berth=旋转停机坪|Cycle ceramic finish=切换陶瓷涂装|Order the night special=点份夜宵特餐|Flush the turbines=清洗涡轮|Draw an ion tether=连接离子充电线|Release the migration=放飞迁徙群|Send a paper wish=放飞纸愿|Spin up the iris=启动虹膜叶轮|Open the pressure valves=开启压力阀|Raise the moon=升起月亮|Let the rain in=收伞听雨|Wake the springs=唤醒泉水|Reverse the spindle=反转纺锤|Pollinate the glasshouse=为温室授粉|Listen to the high wires=聆听高空琴弦|Signal the tram=向电车发信号|Turn the sky=转动天幕|Whistle to the swifts=吹哨唤雨燕
Ring the supper bell=摇响晚餐铃|Play The Drowned Sky=放映《沉没的天空》|End the screening=结束放映|Reconnect the courier=重新连接信使|Play Yu’s last shift=播放小余最后一班的录音|Beckon the courier=招呼信使|Pet the relay cat=摸摸中继猫|Ring the wind bell=摇响风铃|Unfold the crossing=展开吊桥|Order midnight noodles=点碗夜宵面|Tune the radio=调谐收音机|Share a pot of tea=共饮一壶茶|Read the margin=读页边笔记|Vend moon tea=购买月茶|Release the sky carp=放飞天鲤|Call the sky carp=呼唤天鲤|Call into the well=向井里喊话|Wake the wind organ=唤醒风琴|Let the organ rest=让风琴休息|Play the glass keys=弹奏玻璃琴键|Raise the sun shutters=升起遮阳板|Lower the sun shutters=降下遮阳板|Return to pier=返回码头|Board night ferry=搭乘夜渡船|Call lift=呼叫升降梯
`)
export function tr(en) {
  if (!chinese || !en) return en
  const v = en.trim().replace(/\s+/g, ' ')
  if (words.has(v)) return words.get(v)
  const parked = v.match(/^(.+) parked at (.+)\.$/)
  if (parked) return tr(parked[1]) + '\u5df2\u505c\u9760\u5728' + tr(parked[2]) + '\u3002'
  if (/^[↑↓]/.test(v)) return v[0] + '  ' + tr(v.slice(1).trim())
  for (const [a, b] of [
    ['Call ', '呼叫'],
    ['Ride to ', '乘车前往'],
    ['Pilot ', '驾驶'],
    ['Dock at ', '停靠'],
    ['Altitude ', '海拔 '],
    ['The Roots ', '根基层 '],
  ]) {
    if (v.startsWith(a)) return b + tr(v.slice(a.length))
  }
  return en
}
export function uiText(scope = document) {
  for (const e of scope.querySelectorAll('[data-en][data-zh]')) e.textContent = L(e.dataset.en, e.dataset.zh)
  for (const e of scope.querySelectorAll('[data-tip]')) {
    const t = e.dataset.tip.split('|')
    e.title = L(...t)
    e.setAttribute('aria-label', e.title)
  }
}

add(`
Vertical atlas=垂直图志|Altitude cut=高度切片|Return=返回 |All tiers=全部楼层|Locate me=定位|Clear beacon=清除信标|Set beacon=设置信标|Follow beacon=跟随信标|Start here=选为起点|Open 3D map=打开三维地图|Open vertical atlas (Tab)=打开垂直图志 (Tab)|Upper cut height=切片上限|Zoom in=放大|Zoom out=缩小
▲ You=▲ 你|▱ Parked=▱ 停泊|◇ Place=◇ 地标|║ Lift=║ 升降梯|Drag to orbit / Scroll to zoom / Right drag to pan / Click a deck to mark it=拖动旋转　/　滚轮缩放　/　右键平移　/　点击步道选点
Your craft is here. Approach it on foot and press E.=你的飞车停在这里。走近后按 E 驾驶。|A vacant magnetic landing ring. Descend and press P to dock.=空闲的磁力泊位。降至光环上方，按 P 停靠。|A point on the pedestrian network.=步行路网上的自选位置。|Choose a landmark or mark a point on a walkway.=选择地标，或直接在步道上选点。
A glasshouse hanging above Solstice. The morning dial changes the light throughout the city.=至日台上方的悬空温室。转动晨光仪，整座城都会亮起来。
Daylight Exchange. Ride the Deep Express up twice from Lantern Walk with Q. The flower is across the twin bridges.=日光交易所。从灯笼街乘深渊直梯，按两次 Q 分段上行。花瓣双桥的彼端是日轮。
Open the thirty sun mirrors. Look for the reply from the canal at the bottom of the city.=展开三十面日光镜，静候城底运河的回音。
The early market. Look for the little orange press under the awning.=清晨的集市。遮棚下藏着一台橙汁机。
Turn west halfway along the bridge. Play the brass console beside the organ, then cut through to Saffron Arcade.=走到桥中央向西拐。奏响风琴旁的铜键，再穿过大厅去藏红花市集。
The mirrored tower above the baths opens onto the east bridge and the Rookery.=盐泉上方的镜塔通往东桥和太阳鸟栖园。
A nesting ground for porcelain sunbirds. Whistle from the rail.=瓷羽太阳鸟在这里筑巢。试着靠近栏杆吹声口哨。
A belvedere above the solar court. Climb either ramp to watch the mirrors unfold.=日轮广场上方的观景台。循任一坡道登顶，俯瞰日光镜展开。
The highest stop of the night tram.=夜行电车海拔最高的一站。
Above Vesper House. Cross the glass keys to reach the garden.=暮星大厦之巅。踩着玻璃琴键进入花园。
A resonant chamber in the ribs of Vesper House.=暮星大厦骨架中的共鸣室。
From Lantern Walk turn toward Rain Court and follow the mint lights left. Take E to the Roots or Q to Sun Orchard.=从灯笼街转向雨庭，沿薄荷色灯光左行。按 E 下至根基层，或按 Q 上至晴光果园。
The market at the city datum. Gold lights lead to the flight deck.=城市零米层的夜市。沿金色灯带前往停机坪。
A covered night market on the long road east out of Rain Court.=雨庭以东长街上的棚下夜市。
Follow the blue shop lights to Bird Market. The Night Line passes above.=跟着蓝色店灯走到鸟市。夜行线从头顶穿过。
A late counter. Listen for the supper bell.=深夜的吧台。留意开饭的铃声。
Atrium, Wind Organ and Cloud Garden. Enter from Tide Exchange.=中庭、风鸣厅与云上花园。从潮汐枢纽进入。
A hidden gallery projecting a migration through the tower.=隐秘的放映厅。迁徙的光影穿塔而过。
West for Copper Crossing, east for the archive.=向西通往铜桥，向东通往档案馆。
Follow the centre walkway to the freight lift.=沿中央步道前往货运梯。
All stops down to bedrock. Use Q at intermediate platforms to keep descending.=逐站下行直至基岩。在中间站按 Q 继续下降。
A quiet pool on the lower tram line.=下层电车线旁的一池静水。
The glass border gives way to a rusted suspension bridge.=玻璃边界在这里结束，前方是锈迹斑斑的吊桥。
The long stop halfway down. Charging berths are west of the lift.=下行途中的中转站。充电泊位在升降梯西侧。
Strike the brass dial beneath the turbines to hear the salvagers tune their engines.=敲响涡轮下的黄铜盘，听拾荒人调试引擎。
Touch the resonator to wake the colony.=触摸共鸣器，唤醒孢群。
Six turns around the flight shaft connect three inhabited decks.=绕飞行竖井盘旋六圈，连接三层居民区。
Walk out of the lift toward the Bellwater canal. The green bridge behind you leads to Rust Arcade.=走出升降梯便是钟水湾运河。身后的绿桥通往锈铁商街。
Face the canal at Root Station. Ring the tide bell to call the lanterns home. The west ramp leads to Nine Bells.=站在根基站面朝运河，敲响潮钟，唤灯归家。西侧坡道通往九钟坪。
Dyers on the east quay. The back aisle runs through the pier into Slow Boil.=东岸的染坊。后廊穿过桥墩，通往慢煮茶室。
Wake the dynamo. Take the stairs at the south end of the shop to Paper Moon and Nine Bells.=启动发电机。沿厂房南端的楼梯上行，前往纸月印社和九钟坪。
The half landing inside Night Shift. Up to Paper Moon or down to the ferry works.=夜班机修厂的中层平台。往上是纸月印社，往下是渡船车间。
The greenhouse bridge joins the upper galleries above both banks.=一座温室桥，连接两岸高处的长廊。
Pollinate the beds under the glass roofs. The pier passage leads to the pump house.=给玻璃顶下的花床授粉。穿过桥墩下的通道就能到泵房。
Bleed the boilers in the red hall below the stacks.=在烟囱下方的红色大厅给锅炉排气。
Listen to a recording recovered from the last flood.=听一段从上次洪水中抢救出来的录音。
Workers keep the broth warm with heat from the return pipes.=工人用回流管的余热煨着汤。
The last crossing before the water disappears under the city.=河水潜入城底前的最后一座桥。
A canopy of cables, ceramic masks and neon broth.=电缆织成天幕，陶瓷面具与霓虹汤摊藏在下面。
A transmitter hidden through the east doors of Rust Arcade.=锈铁商街东门后藏着一台发射机。
Reverse the fans to send a pulse through the canal.=反转风扇，让一道脉冲穿过运河。
Launch the pack from the grate to ride the return current. Steer out to leave it.=在格栅上启动火箭背包，搭乘上升气流。向侧面飞出即可离开。
The last dance floor in the city. Its speakers share a signal with Silt Radio.=城底最后一座舞池，和淤泥电台共用一个频段。
Descend vertically here by car. Stay inside the spiral all the way to the canal.=在这里驾驶飞车垂直下降，沿螺旋梯内侧直达运河。
`)
add(`
Light runs down the whole tower.=光沿着整座塔流下。|Night settles back on the glass.=夜色重新落在玻璃上。|Ten salvaged motors. One long breath.=十台回收的马达，一声悠长的呼吸。|86.2 FM. Every window has a speaker.=调频 86.2。每扇窗边都有一只喇叭。|Only the hum of the receivers remains.=只剩收音机低低的嗡鸣。|Silt Radio, all the way down.=淤泥电台，一直播到城底。|The last bass note hangs in the water.=最后一个低音悬在水里。|The runoff ignites. All twelve mains answer.=水面亮起来，十二条干管一齐回应。|The current settles back to green.=水流渐渐恢复碧绿。|The spores remember the shape of rain.=孢子还记得雨的形状。
One lantern for each house still awake.=一盏灯笼，一户未眠的人家。|The ferry crew left this one for you.=渡船上的人给你留了这一碗。|The ginger grows in the warm pipes under Pier Nine.=姜长在九号码头下温热的管道里。|Your second bowl pays for the next stranger.=你点的第二碗，正好请下一位陌生人。
Sunlight sent. Watch the canal on your return to Bellwater.=阳光已经送出。回钟水湾时，记得看看运河。|The mirrors fold back to face the sun.=镜面收拢，再次迎向太阳。|They remember every voice that called them home.=每一个唤它们回家的声音，它们都记得。|Tonight the organ plays the old ferry interval.=今夜，风琴奏响老渡船的汽笛和声。|Blood orange, sea salt and a little borrowed sunshine.=血橙、海盐，还有一点借来的阳光。
The dyers save this blue for the first clear night.=染匠把这抹蓝留给雨停后的第一个晴夜。|Nine Bells draws power from a ferry that never sailed.=九钟坪的电，来自一艘从未启航的渡船。|By dawn the whole quay will smell of mint.=天亮时，整个码头都会有薄荷香。|A whistle for the crew on the far bank.=这一声汽笛，送给对岸的船员。|For the night gardeners. Side B, track four.=献给夜班园丁。B 面，第四首。|The ground crew salutes.=地勤人员向你致意。
The gardens are west of the pier. Rise above the dome for clear sky.=花园在码头西侧。飞过穹顶，就能看到晴空。|Follow the canal toward Root Station. Hold Z for fine control.=沿运河飞向根基站，按住 Z 精准操纵。|Fly the blue rings. Use View to follow the car.=穿过蓝色光环。轻触视角切换到跟随镜头。|Fly the blue rings · Hold Z for fine control=穿过蓝色光环 · 按住 Z 精准操纵|Tap the compass to change destination.=轻触罗盘切换目的地。|G to guide · J to land on a walkway=按 G 导航 · 按 J 在步道着陆|Descend over a walkable deck to land.=请在可步行的平台上方下降着陆。|Move clear of the roof and centre over the halo.=避开屋顶，对准光环中心。|New finish cured. Tap View to see it.=涂装已完成，轻触视角查看。|New finish cured. Press V to inspect the hull.=涂装已完成，按 V 查看车身。|Extra ginger. Twelve seconds of cold boost.=加姜特餐。畅享十二秒低温加速。|Tether live. Nine seconds of cold boost.=充电线已接通，可低温加速九秒。|Turbines clear. Nine seconds of cold boost.=涡轮已清洗，可低温加速九秒。|Descend inside a free landing halo.=请降入空闲的停泊光环。|Clamps set. A service drone is checking the hull.=磁锁已扣紧，维护无人机正在检查车身。|Updraft. Steer out to leave the current.=进入上升气流。转向即可离开。|Updraft · steer out or hold X to break free=上升气流 · 转向或按住 X 脱离
The rays climb through the roof. Look for them above the orchard.=鳐鱼穿过屋顶，在果园上空游动。|A light leaves the arcade. Its twin rises over Rain Court.=一盏灯从商廊飞出，另一盏在雨庭上空升起。|The old impeller exhales. Far below, the moon pool stirs.=老叶轮呼出一口气。远在下方的月池泛起波纹。|A sequence of knocks travels through the pipes to Iris Works.=一串敲击声沿管道传向虹膜工场。|For a few breaths the city remembers its tides.=短短几次呼吸间，城市想起了潮汐。|The parasols fold. Someone laughs on the deck below.=阳伞收起，下层传来一声笑。|An old train whistle sounds beneath the water.=水下响起老列车的汽笛。|The distant foundry answers in the same key.=远处的铸造厂用同一个音调回应。|A seed of light rides the wind to Rain Court.=一粒发光的种子乘风飘向雨庭。|Wind crosses the strings. The city sings in fifths.=风掠过琴弦，整座城唱起五度和声。|Three pulses pass between the cable cars.=三道脉冲在缆车之间传递。|The city borrows seven minutes of dawn.=城市借来了七分钟黎明。|The brass rings close. Night returns to the streets.=黄铜环合拢，夜色重回街头。|One bird repeats the tune you found on Radio Row.=一只鸟学会了你在电台街听到的曲子。|The smallest bird has learned the tram chime.=最小的那只学会了电车的铃声。
One bowl for the night shift. Vesper House answers.=夜班的一碗面。暮星大厦传来回应。|Eclipse Archive, reel 07. The sea above the roofs.=日蚀档案馆，第七卷。屋顶之上的海。|The regulars go back to their bowls.=老顾客们又埋头吃起了面。|Delivery for M. Yu. The courier still knows her door.=给小余的包裹。信使还记得她家的门。|“When the windows sing, I know everyone made it home.”=“听见窗户唱歌，我就知道大家都到家了。”|The courier carries a single wet feather.=信使带来一根湿漉漉的羽毛。|The parcel is addressed to a street that no longer exists.=包裹上写的是一条早已消失的街道。|Someone has taped a paper sun over the serial number.=有人用一枚纸太阳盖住了序列号。|It purrs in three tones. A lift answers from below.=它哼出三个音，楼下的升降梯应了一声。|The paper rays remember the way up.=纸鳐还记得向上的路。
The lock opens. A path unfolds to Iris Works.=锁扣解开，通往虹膜工场的路缓缓展开。|The cook slips you an extra egg. “Long way up.”=厨师悄悄多给了你一个蛋。“上去的路还长呢。”|A signal from Deck 12. Three notes, then rain.=十二层传来信号。三个音，接着是雨声。|The steam smells of citrus and summer pavement.=热气里有柑橘和夏日路面的味道。|The owner turns your cup over to read the sky.=店主倒扣茶杯，替你看天象。|“If you get lost, follow the violet rails to the ferry.”=“如果迷路了，就沿着紫色栏杆去渡口。”|“I’ll wait by the wind bell. Bring the paper wings.”=“我在风铃边等你。记得带纸翅膀。”|The can is warm. Someone has drawn a little moon on it.=罐子还是暖的。有人在上面画了个月亮。|They swim to Tide Exchange. They’ll wait for you.=它们游去潮汐枢纽了。它们会等你。|The carp hums the tune from Radio Row.=天鲤哼着电台街的曲子。|A brass scale warms under your hand. Above you, a fin turns.=掌心下的铜鳞渐渐温热。头顶，一片鱼鳍轻轻翻动。
The rails begin to sing.=轨道开始歌唱。|A lit window answers. Room 303.=一扇窗亮起来回应。303 室。|The street fins open. Warm air climbs to the last tree.=街边的鳍板张开，暖风升向最后一棵树。|The pipes fall quiet, one by one.=琴管一支接一支地安静下来。|Sixteen notes. A crossing made of sound.=十六个音，一座声音搭成的桥。|Somewhere below, the cook has saved you a seat.=下方某处，厨师给你留了个位子。|The last tree starts to dream again.=最后一棵树又开始做梦了。
Resume personal flight (C)=继续个人飞行 (C)|Explore on foot (C)=步行探索 (C)|AFTERBURN=加力推进|COOLING=冷却中|COLD BOOST=低温加速|VECTOR HOLD=航向保持|MAGNETIC LINK=磁力连接|ALT M=海拔 米|KM / H=公里 / 时
`)
