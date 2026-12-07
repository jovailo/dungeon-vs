// ===== ロビー制御 =====
let selectedRole=null;
let lastPublicRooms=[]; // 直近に受け取った公開ルーム一覧（ロール選択後の再描画用）
let currentLobbyTab='public';

function switchLobbyTab(tab){
  currentLobbyTab=tab;
  document.getElementById('ltabPublic').className='ltab'+(tab==='public'?' on':'');
  document.getElementById('ltabPrivate').className='ltab'+(tab==='private'?' on':'');
  document.getElementById('panelPublic').style.display=tab==='public'?'block':'none';
  document.getElementById('panelPrivate').style.display=tab==='private'?'block':'none';
}

function setLobbyMsg(t){
  const el=document.getElementById('lobbyMsg')||document.getElementById('lobbyMsg2');
  if(document.getElementById('stepRoom').style.display!=='none'){
    document.getElementById('lobbyMsg2').textContent=t;
  }else{
    document.getElementById('lobbyMsg').textContent=t;
  }
}

function selectRole(role){
  selectedRole=role;
  // Step1を隠してStep2を表示
  document.getElementById('stepRole').style.display='none';
  document.getElementById('stepRoom').style.display='flex';
  // ロール表示
  const isHero=role==='hero';
  document.getElementById('roleDisplay').textContent=
    (isHero?'⚔ 勇者':'👿 魔王')+'としてプレイ';
  document.getElementById('roleDisplay').style.color=isHero?'#6ee7f7':'#d080f0';
  // ボタンの色をロールに合わせる
  const createBtn=document.getElementById('createBtn');
  const joinBtn=document.getElementById('joinBtn');
  if(isHero){
    createBtn.className='lbtn blue';
    joinBtn.className='lbtn blue';
    document.getElementById('createTitle').textContent='⚔ 新しいルームを作る';
    document.getElementById('joinTitle').textContent='⚔ ルームに参加する';
  }else{
    createBtn.className='lbtn purple';
    joinBtn.className='lbtn purple';
    document.getElementById('createTitle').textContent='👿 新しいルームを作る';
    document.getElementById('joinTitle').textContent='👿 ルームに参加する';
  }
  // スロット表示
  updateSlots(role,false);
  // 参加できるかはロールで決まるので、一覧を描き直す。
  // 一覧はサーバーからの public_rooms でしか描かれないため、これが無いと
  // ロール選択前から在ったルームが「－」のまま参加できない
  renderPublicRooms(lastPublicRooms);
  // 未接続・切断済みの場合は再接続
  if(!socket||socket.readyState===3){
    connectWS();
  }
}

function backToRole(){
  selectedRole=null;
  document.getElementById('stepRole').style.display='flex';
  document.getElementById('stepRoom').style.display='none';
  document.getElementById('waitArea').style.display='none';
  document.getElementById('lobbyMsg2').textContent='';
  if(socket){socket.close();socket=null;}
  // ロール選択画面に戻ったら再接続して公開ルーム一覧を更新
  connectWS();
}

function updateSlots(role,opponentJoined,s1id='slot1',s2id='slot2'){
  const isHero=role==='hero';
  const s1=document.getElementById(s1id);
  const s2=document.getElementById(s2id);
  if(!s1||!s2)return;
  // slot1 = 自分、slot2 = 相手
  s1.innerHTML=`<div>${isHero?'⚔':'👿'}</div><div class="slotLabel">${isHero?'勇者（あなた）':'魔王（あなた）'}</div>`;
  s1.className='playerSlot filled';
  if(opponentJoined){
    s2.innerHTML=`<div>${isHero?'👿':'⚔'}</div><div class="slotLabel">${isHero?'魔王':'勇者'}</div>`;
    s2.className='playerSlot filled';
  }else{
    s2.innerHTML=`<div style="font-size:14px;color:#333">?</div><div class="slotLabel">待機中...</div>`;
    s2.className='playerSlot';
  }
}

document.getElementById('selectHero').onclick=()=>selectRole('hero');
document.getElementById('selectDemon').onclick=()=>selectRole('demon');

function renderPublicRooms(rooms){
  lastPublicRooms=rooms;
  const list=document.getElementById('publicRoomList');
  const count=document.getElementById('roomCount');
  if(!list)return;
  // 自分が作ったルームは一覧に出さないので、件数からも除く
  // （除かないと「1件」と出ているのに一覧が空、という食い違いが起きる）
  const shown=rooms.filter(r=>r.roomId!==myRoomId);
  count.textContent=shown.length+'件';
  if(shown.length===0){
    list.innerHTML='<div class="noRooms">現在待機中のルームはありません</div>';
    return;
  }
  list.innerHTML='';
  shown.forEach(r=>{
    const waitRole=r.waitingRole; // 待っている側のロール
    // 自分と逆のロールが待っているルームのみ参加可能
    const canJoin=selectedRole&&selectedRole!==waitRole;
    const div=document.createElement('div');
    div.className='roomRow';
    div.innerHTML=`
      <span class="rhost">👤 ${r.hostName}</span>
      <span class="rrole ${waitRole}">${waitRole==='hero'?'⚔ 勇者待ち':'👿 魔王待ち'}</span>
      <span class="rjoin">${canJoin?'参加 →':'－'}</span>`;
    if(canJoin){
      div.onclick=()=>joinPublicRoom(r.roomId);
    }else{
      div.style.opacity='0.4';div.style.cursor='default';
    }
    list.appendChild(div);
  });
}

function joinPublicRoom(roomId){
  if(!selectedRole){document.getElementById('lobbyMsg2').textContent='ロールを選んでください';return;}
  document.getElementById('lobbyMsg2').textContent='参加中...';
  if(socket&&socket.readyState===1){
    sendWS({type:'join_room',roomId,role:selectedRole});
  }else{
    connectWS(()=>sendWS({type:'join_room',roomId,role:selectedRole}));
  }
}

// プライベート作成
document.getElementById('createBtn').onclick=()=>{
  if(!selectedRole)return;
  connectWS(()=>sendWS({type:'create_room',role:selectedRole,public:false}));
};

// 公開ルーム作成
document.getElementById('publicCreateBtn').onclick=()=>{
  if(!selectedRole)return;
  const hostName=document.getElementById('hostNameInput').value.trim()||'匿名';
  connectWS(()=>sendWS({type:'create_room',role:selectedRole,public:true,hostName}));
};
document.getElementById('aiGameBtn').onclick=()=>{
  if(!selectedRole){document.getElementById('lobbyMsg2').textContent='ロールを選んでください';return;}
  startAIGame();
};
document.getElementById('joinBtn').onclick=()=>{
  if(!selectedRole)return;
  const id=document.getElementById('roomInput').value.trim().toUpperCase();
  if(id.length<4){document.getElementById('lobbyMsg2').textContent='IDを入力してください';return;}
  connectWS(()=>sendWS({type:'join_room',roomId:id,role:selectedRole}));
};

// ================================================================
// ゲーム開始
// ================================================================
function startAIGame(){
  vsAI=true;
  myRole=selectedRole;
  document.getElementById('lobby').style.display='none';
  document.getElementById('gameArea').style.display='block';
  document.getElementById(myRole==='hero'?'you1':'you2').style.display='inline';
  initGame();
}

function startGame(){
  document.getElementById('lobby').style.display='none';
  document.getElementById('gameArea').style.display='block';
  document.getElementById(myRole==='hero'?'you1':'you2').style.display='inline';
  if(myRole==='hero'){initGame();}
}

