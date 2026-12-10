// ================================================================
// アクション関数
// ================================================================
// 「1つの操作」を1つの関数にまとめたもの。
// キーボードもボタンも、ここを呼ぶだけにする。
// フェーズ2で足すタッチ操作も、同じ関数を呼べばよい。
//
// done / myRole / CD の判定は、呼び出し元ではなくこの中で行う。
// （同じ操作がキーとボタンで別々に書かれていると、片方だけ直し忘れるため）
//
// heroMove(dx,dy) は game.js、deploySelected() は demon.js にあるものを
// そのまま使う。どちらも既に判定を関数内に持っているので、ここには置かない。

// ===== 勇者 =====

// 待機（Spaceキー・待機ボタン）
function heroWait(){
  if(!hero||done||myRole!=='hero')return;
  log('勇者が待機','');
  endHeroTurn();
}

// i番目の勇者スキル（Q/E/R/F・スキルボタン）
function heroSkillAt(i){
  if(!hero||done||myRole!=='hero')return;
  const sk=hero.skills?.[i];
  if(sk?.cd===0)useHeroSkill(sk);
}

// ===== 魔王 =====

// 現在のタブで選べるカード一覧。
// 通常モンスターはフロアの出現テーブルで絞る（特殊モンスター・罠は全フロア）。
// 数字キーとクリックで同じ並び・同じ条件を使うため、ここに一本化する。
function demonCardsForCurrentTab(){
  if(currentTab==='special')return SPECIAL_MON_CARDS;
  if(currentTab==='trap')return TRAP_CARDS;
  const allowed=FLOOR_ENEMY_TABLE[Math.min(fl,5)];
  return MON_CARDS.filter(c=>allowed.includes(c.stype));
}

// i番目のカードを選ぶ（数字キー・カードのクリック）
// 配置枠が無くても選んでおける（枠が回復したらすぐ出せるように）
function demonSelectCardAt(i){
  if(!hero||done||myRole!=='demon')return;
  const c=demonCardsForCurrentTab()[i];
  if(!c||demonPtLeft<c.cost)return;
  selectedCard=c.id;
  renderDemonPanel();
}

// 選択解除（Escape）
function demonClearCard(){
  if(!hero||done||myRole!=='demon')return;
  selectedCard=null;
  renderDemonPanel();
}

// タブを順に切り替え（M）
function demonCycleTab(){
  if(!hero||done||myRole!=='demon')return;
  switchTab(currentTab==='mob'?'special':currentTab==='special'?'trap':'mob');
}

// i番目の魔王スキル（Z/X/C/V・A/S/D/F・スキルボタン）
function demonSkillAt(i){
  if(!hero||done||myRole!=='demon')return;
  const sk=demonSkills?.[i];
  if(sk?.cd===0)useDemonSkill(sk);
}
