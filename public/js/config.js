// ================================================================
// 定数
// ================================================================
const CW=420,CH=300,TS=20,COLS=21,ROWS=15;
const MAX_FLOOR=5;

// ===== 魔王ポイント（案A：配置制限 ＋ 案B：毎ターン再生型）=====
// 保有できるポイントの上限。貯めて高コストを出す戦略の天井になる
function demonPtCapForFloor(f){return Math.min(8+(f-1)*2,20);}   // 8/10/12/14/16
// フロア突入時に与える初期ポイント（これがそのフロアの主な予算）
function demonPtStartForFloor(f){return Math.min(5+(f-1)*2,16);} // 5/7/9/11/13
// ポイント再生：DEMON_REGEN_INTERVAL ターンごとに DEMON_REGEN_AMOUNT 回復
// 無限配置を防ぐため、あくまで「細く長く」の補充に留める
const DEMON_REGEN_INTERVAL=5;
const DEMON_REGEN_AMOUNT=1;
// ===== 魔王の配置枠（方式A）=====
// 魔王ターンは無く、魔王はいつでも配置できる。代わりに配置できる回数を
// 「配置枠」で制限する。勇者が1回行動するたびに増え、上限まで貯められる。
// 勇者が速く動いても枠が貯まるだけなので、魔王が置いていかれることはない。
const DEMON_SLOT_GAIN=1;   // 勇者の1行動ごとに増える配置枠
const DEMON_SLOT_CAP=3;    // 貯められる配置枠の上限（＝一度に出せる最大枚数）
const DEMON_SLOT_START=1;  // ゲーム開始・フロア突入時の配置枠（勇者の最初の行動で+1される）

// AI対戦で、AI勇者が次の行動をするまでの間隔（ミリ秒）。人間の魔王が配置を考える時間になる
const HERO_AI_INTERVAL=1000;

// そのフロアで買える最安カードのコスト（フロア制限のあるモンスターを考慮）
function minCardCost(f){
  const allowed=FLOOR_ENEMY_TABLE[Math.min(f,5)];
  const usable=[...MON_CARDS.filter(c=>allowed.includes(c.stype)),...SPECIAL_MON_CARDS,...TRAP_CARDS];
  return Math.min(...usable.map(c=>c.cost));
}

// フロアごとの出現モンスター（魔王が召喚できる種類も同じテーブル）
const FLOOR_ENEMY_TABLE={
  1:['slime'],
  2:['slime','goblin'],
  3:['goblin','skeleton'],
  4:['skeleton','troll'],
  5:['troll','dragon'],
};

// 勇者スキル（調整済み）
const HERO_SKILLS=[
  {id:'slash',  name:'斬撃', icon:'⚔', desc:'周囲8マス攻撃',      cd:0,baseCd:5,type:'aoe'},
  {id:'barrier',name:'障壁', icon:'🔮', desc:'2T無敵',              cd:0,baseCd:7,type:'barrier'},
  {id:'dash',   name:'突進', icon:'💨', desc:'2マス前進+強打',      cd:0,baseCd:5,type:'dash'},
  {id:'sense',  name:'見切り',icon:'👁', desc:'3T罠・敵の位置が見える',cd:0,baseCd:8,type:'sense'},
];

// 魔王スキル（調整済み）
const DEMON_SKILLS=[
  {id:'quake',   name:'地震',  icon:'🌋', desc:'全敵ATK+2（2T）',        cd:0,baseCd:9, type:'quake'},
  {id:'curse',   name:'呪い',  icon:'💜', desc:'勇者ATK-1（3T）',        cd:0,baseCd:10,type:'curse'},
  {id:'revive',  name:'復活',  icon:'💀', desc:'倒された敵を1体復活',     cd:0,baseCd:10,type:'revive'},
  {id:'veil',    name:'隠蔽',  icon:'🌫', desc:'罠を全て未発動に戻す',    cd:0,baseCd:13,type:'veil'},
  {id:'darkness',name:'暗闇',  icon:'🌑', desc:'視野を2T狭める',          cd:0,baseCd:12,type:'darkness'},
  {id:'seal',    name:'封鎖',  icon:'🔒', desc:'階段を2T封印',            cd:0,baseCd:13,type:'seal'},
  {id:'plunder', name:'略奪',  icon:'💰', desc:'勇者のGOLDを1/3奪う',   cd:0,baseCd:10,type:'plunder'},
  {id:'magnet',  name:'引き寄せ',icon:'🧲',desc:'遠くの敵を勇者付近に集める',cd:0,baseCd:12,type:'magnet'},
];

// モンスターカード
const MON_CARDS=[
  {id:'slime',   name:'スライム', ico:'🟢',stype:'slime',   hp:6, atk:2,def:0,cost:1,exp:2, gold:1, desc:'安価・大量配置'},
  {id:'goblin',  name:'ゴブリン', ico:'👺',stype:'goblin',  hp:12,atk:4,def:1,cost:3,exp:4, gold:2, desc:'バランス型'},
  {id:'skeleton',name:'スケルトン',ico:'💀',stype:'skeleton',hp:18,atk:5,def:2,cost:5,exp:6, gold:3, desc:'硬くて強い'},
  {id:'troll',   name:'トロル',   ico:'👹',stype:'troll',   hp:30,atk:7,def:3,cost:7,exp:10,gold:5, desc:'重量級タンク'},
  {id:'dragon',  name:'ドラゴン', ico:'🐉',stype:'dragon',  hp:50,atk:10,def:4,cost:9,exp:20,gold:10,desc:'最強・制圧'},
];

// 罠カード（種類を拡張）
const TRAP_CARDS=[
  // 全フロアで買える最安カード。魔王が「何も置けない」空ターンを作らないための枠
  {id:'spiketrap',name:'棘の罠',  ico:'🌵', trapType:'spike',cost:1,desc:'踏んだらHP-4'},
  {id:'dmgtrap', name:'ダメージ罠',ico:'⚠', trapType:'dmg',  cost:2,desc:'踏んだらHP-10'},
  {id:'warptrap',name:'ワープ罠', ico:'🌀', trapType:'warp', cost:2,desc:'踏んだら転送'},
  {id:'weaktrap',name:'弱体罠',   ico:'🩸', trapType:'weak', cost:3,desc:'ATK-2・3ターン'},
  {id:'slowtrap',name:'足止め罠', ico:'🕸', trapType:'slow', cost:2,desc:'次ターンスキップ'},
  {id:'mimic',   name:'ミミック', ico:'📦', trapType:'mimic',cost:4,desc:'アイテムに擬態・触れると攻撃'},
  {id:'bombtrap',name:'爆弾岩',   ico:'💣', trapType:'bomb', cost:3,desc:'隣接すると範囲爆発HP-15'},
  {id:'poisontrap',name:'毒霧罠', ico:'🍄', trapType:'poison',cost:2,desc:'踏むと毎ターンHP-1（5T）'},
];

// 特殊モンスターカード
const SPECIAL_MON_CARDS=[
  {id:'zombie',  name:'ゾンビ',   ico:'🧟',stype:'zombie',   hp:10,atk:3,def:0,cost:4,exp:3,gold:2,desc:'倒すと2体復活'},
  {id:'beehive', name:'蜂の巣',   ico:'🐝',stype:'beehive',  hp:8, atk:0,def:0,cost:3,exp:2,gold:1,desc:'動かない・隣接で毒'},
  {id:'bombrock',name:'爆弾岩',   ico:'💥',stype:'bombrock',hp:5, atk:0,def:0,cost:3,exp:1,gold:0,desc:'隣接すると爆発・範囲ダメ'},
];

// 指だけで操作する端末か（マウスが無く、ホバーもできない）。
// 画面幅ではなく「入力方法」で見るのが要点。PCで窓を細くしただけなら
// キーは使えるので、キーの案内は残したい。
// style.css の .kbd-only と同じ条件を使う（ずれると案内が食い違うため）。
const TOUCH_ONLY = matchMedia('(hover:none) and (pointer:coarse)').matches;

function rng(a,b){return Math.floor(Math.random()*(b-a+1))+a;}
function dist(a,b){return Math.abs(a.x-b.x)+Math.abs(a.y-b.y);}

function findDemonCard(id){return [...MON_CARDS,...SPECIAL_MON_CARDS,...TRAP_CARDS].find(c=>c.id===id);}
// 通常モンスターはフロア制限あり。特殊モンスター・罠は全フロアで使える
function cardAllowedOnFloor(c,f){return !MON_CARDS.includes(c)||FLOOR_ENEMY_TABLE[Math.min(f,5)].includes(c.stype);}

