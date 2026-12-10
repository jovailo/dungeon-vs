// ================================================================
// WebSocket
// ================================================================
// 本番(https)はwss://、ローカル(http)はws:// を自動で選ぶ
const WS_URL=`${location.protocol==='https:'?'wss':'ws'}://${location.host}`;
let socket=null,myRole=null,myRoomId=null;
let vsAI=false;
let wsRetryTimer=null; // リトライタイマーID（競合防止用）
let wsPendingReady=null; // 接続確立後に実行するコールバック

function connectWS(onReady){
  // 既存のリトライをキャンセル
  if(wsRetryTimer){clearTimeout(wsRetryTimer);wsRetryTimer=null;}
  // 保留コールバックを更新
  if(onReady)wsPendingReady=onReady;
  // 接続中なら新規作成しない（既存の接続を待つ）
  if(socket&&socket.readyState===0)return;
  // 接続済みなら即コールバック実行
  if(socket&&socket.readyState===1){if(wsPendingReady){wsPendingReady();wsPendingReady=null;}return;}

  function attempt(n){
    const maxRetry=5;
    setLobbyMsg(n===1?'サーバーに接続中...':'再接続中... ('+n+'/'+maxRetry+')');
    socket=new WebSocket(WS_URL);
    socket.onopen=()=>{
      console.log('WS接続OK');
      setLobbyMsg('');
      if(wsPendingReady){wsPendingReady();wsPendingReady=null;}
    };
    socket.onmessage=(e)=>onServerMessage(JSON.parse(e.data));
    socket.onclose=()=>{
      if(n<maxRetry){
        wsRetryTimer=setTimeout(()=>attempt(n+1),2000);
      }else{
        setLobbyMsg('接続できませんでした。ページを再読み込みしてください');
      }
    };
    socket.onerror=()=>{};
  }
  attempt(1);
}
function sendWS(msg){if(socket&&socket.readyState===1)socket.send(JSON.stringify(msg));}
function onServerMessage(msg){
  if(msg.type==='public_rooms'){
    renderPublicRooms(msg.rooms);
    return;
  }
  if(msg.type==='room_created'){
    myRoomId=msg.roomId;
    if(msg.public){
      // 公開：公開タブの待機エリアを表示
      document.getElementById('waitAreaPublic').style.display='block';
      document.getElementById('publicCreateBtn').style.display='none';
      updateSlots(selectedRole,false,'slot1','slot2');
    }else{
      // プライベート：IDを表示
      document.getElementById('waitArea').style.display='block';
      document.getElementById('createBtn').style.display='none';
      document.getElementById('roomDisplay').textContent=msg.roomId;
      updateSlots(selectedRole,false,'slot1p','slot2p');
    }
    document.getElementById('lobbyMsg2').textContent='';
  }else if(msg.type==='game_start'){
    // 相手が参加した！スロットを埋めてからゲームへ
    updateSlots(selectedRole,true,'slot1','slot2');
    updateSlots(selectedRole,true,'slot1p','slot2p');
    document.getElementById('matchingDots').textContent='マッチング成立！';
    document.getElementById('matchingDots').style.animation='none';
    document.getElementById('matchingDots').style.color='#5dbb8a';
    myRole=msg.yourRole;
    setTimeout(()=>startGame(),800);
  }else if(msg.type==='state_sync'){
    // 状態の正は勇者側。勇者は魔王から状態を受け取らない
    if(myRole==='hero')return;
    applyStateSync(msg.state);
    (msg.logs||[]).forEach(([t,c])=>log(t,c));
  }else if(msg.type==='demon_intent'){
    // 魔王の意図をマスター（勇者）が検証・適用し、結果を配信する
    if(myRole!=='hero')return;
    const logs=applyDemonIntent(msg.intent);
    updateExplored();
    render();
    syncState(logs);
  }else if(msg.type==='chat'){
    addChat(msg.role,msg.text);
  }else if(msg.type==='error'){
    document.getElementById('lobbyMsg2').textContent=msg.message;
  }else if(msg.type==='opponent_disconnected'){
    showOverlay('通信切断','相手が切断しました','#e07070');
  }
}

// logs：魔王側にだけ表示するログ（意図の適用結果など）
function syncState(logs){if(!vsAI)sendWS({type:'state_sync',state:getState(),logs});}
