/* ==========================================================================
   Wanaka · 邀请好友一起玩游戏交互原型 · State Machine & Interactions
   ========================================================================== */

(() => {
  'use strict';

  const GAMES = {
    slingshot: {
      title: 'Slingshot Menace',
      creator: 'Leon',
      genre: 'Action',
      score: '8.0',
      artwork: './assets/6815326307efb050.png',
      cropSlingshot: true,
    },
    blockrun: {
      title: 'Block Run',
      creator: 'Kai',
      genre: 'Arcade',
      score: '8.7',
      artwork: './assets/bc5c23a0b1d9b52e.png',
      cropSlingshot: false,
    },
    moonlit: {
      title: 'Moonlit Gate',
      creator: 'Mina',
      genre: 'Adventure',
      score: '9.1',
      artwork: './assets/a73ae3ed6b8aefac.png',
      cropSlingshot: false,
    },
  };

  const REVIEWS = [
    '“The slingshot feels so good!”',
    '“Co-op boss fights with friends are wild!”',
    '“Super responsive controls, 10/10.”',
    '“Invited 4 friends and played 2 hours straight.”',
  ];

  // Friend catalog matching exact Figma portraits (53041:128227 & 53041:128414)
  const INITIAL_FRIENDS = [
    { id: 'leo',    name: 'leo',    displayListName: 'leo',    avatar: './assets/97ed8ee06f7f81ed.png', online: true },
    { id: 'xiaoli', name: 'xiaoli', displayListName: 'xiaoli', avatar: './assets/3779dd966cff8a02.png', online: true },
    { id: 'bella',  name: 'Bella',  displayListName: 'Bella',  avatar: './assets/a64eff6d3565e853.png', online: true },
    { id: 'bowie',  name: 'bowie',  displayListName: 'bowie',  avatar: './assets/b308469ec3d156ba.png', online: true },
    { id: 'kai',    name: 'Kai',    displayListName: 'Kai',    avatar: './assets/3b89881cf550fa4b.png', online: true },
    { id: 'marcus', name: 'Marcus', displayListName: 'Marcus', avatar: './assets/c35fb58cb773f6ef.png', online: false },
    { id: 'claire', name: 'Claire', displayListName: 'Claire', avatar: './assets/6640a5decec784c9.png', online: false },
  ];

  const INITIAL_COMMENTS = [
    { id: 1, author: 'Someone', avatar: './assets/173267f84130d777.png', text: "This game is so fun and feels great to play. I'll play it often.", likes: 0, liked: false },
    { id: 2, author: 'Someone', avatar: './assets/52a768314362610f.png', text: "This game is so fun and feels great to play. I'll play it often.", likes: 0, liked: false },
    { id: 3, author: 'Someone', avatar: './assets/025f1e3882bbde72.png', text: "This game is so fun and feels great to play. I'll play it often.", likes: 0, liked: false },
    { id: 4, author: 'Someone', avatar: './assets/e0da1a2b9a252f65.png', text: "This game is so fun and feels great to play. I'll play it often.", likes: 0, liked: false },
    { id: 5, author: 'Someone', avatar: './assets/ea07bff523522b89.png', text: "This game is so fun and feels great to play. I'll play it often.", likes: 0, liked: false },
  ];

  const QUICK_MESSAGES = [
    'Ready! Let’s rush the next room 🔥',
    'Nice shot!! Wait for me by the torch!',
    'Hold on, inviting one more friend~',
    'GG! One more round?',
  ];

  const PRESET_META = {
    game_details: {
      label: '01 游戏半弹层',
      hint: '点击左下角 邀请图标 进入 Game Room；可点赞/收藏/滑动截图，或点「Play」直接开始，点半透明遮罩关闭。',
    },
    room_empty: {
      label: '02 邀请好友房间',
      hint: '点击任意「+ Empty」空位弹出好友邀请列表；点击顶部游戏卡片可查看游戏半弹层；未有好友接受前 Play 为灰色禁用态。',
    },
    room_top_game: {
      label: '03 点击顶部游戏',
      hint: '房间内点击顶部 Slingshot Menace 卡片弹出的游戏详情半弹层，点击遮罩或左下角按钮返回房间。',
    },
    room_crowded: {
      label: '04 房间很多人的情况',
      hint: '房间内有多位玩家时，详情半弹层左下角变为多头像叠层胶囊，点击可返回房间，点击「Play」直接开玩。',
    },
    room_invite_sheet: {
      label: '05 点击加号添加好友',
      hint: '点击绿色「Invite」立即发出邀请（变为「已邀请」并填入房间空位）；离线好友可点击「留言」发送组队提醒。',
    },
    room_waiting: {
      label: '06 等待好友接受邀请',
      hint: '等待中的好友头像带脉冲「•••」遮罩，此时 Play 仍禁用。点击任意等待中头像可模拟「接受」或「拒绝」！',
    },
    room_accepted: {
      label: '07 接受 / 拒绝结果',
      hint: 'leo 接受邀请后点亮头像与绿点，底部 Play 变为亮绿色可点击；被拒绝的好友自动移出不显示。点击「Play」进入游戏！',
    },
    ingame_settings: {
      label: '08 悬浮球 · 设置',
      hint: '游戏内点击左上角 Wanaka 悬浮球打开菜单：可切换画质档位、开关 Handheld Mode、同步云存档、分享或切换 Room / Message 标签。',
    },
    ingame_room: {
      label: '09 悬浮球 · 本游戏房间',
      hint: '局内实时查看房间成员状态（绿点在线 / 红点 Leave 离房），点击「+ Empty」可在游戏中直接拉人。',
    },
    ingame_message: {
      label: '10 悬浮球 · 本游戏聊天',
      hint: '局内快捷聊天：可点赞评论，或在底部输入框输入文字按回车发送（也可点击 @、表情或快捷短语图标）。',
    },
    invitee_in_app: {
      label: '11 APP 内收到邀请',
      hint: '被邀请方在发现页浏览时，底部弹出黄色邀请横幅。点击「Accept」直接加入房间，点击「✕」关闭。',
    },
    invitee_ingame_portrait: {
      label: '12 游戏中（竖屏）',
      hint: '被邀请方正在玩竖屏游戏时，顶部弹出黄色邀请横幅。点击「Accept」立即加入好友房间，或点击「✕」继续游戏。',
    },
    invitee_ingame_landscape: {
      label: '13 游戏中（横屏）',
      hint: '横屏游戏场景（852×393）：左上角为 Wanaka 悬浮球，右上角弹出黄色邀请横幅。点「Accept」加入房间，点悬浮球可开菜单。',
    },
    invitee_system_push: {
      label: '14 系统 Push 通知',
      hint: '处于 iPhone 桌面时收到毛玻璃系统推送通知，点击顶部通知横幅即可一键唤起 Wanaka 并加入好友房间！',
    },
  };

  // =========================================================================
  // Application State
  // =========================================================================
  const state = {
    preset: 'game_details',
    screen: 'discover', // 'discover' | 'room' | 'ingame' | 'system_push'
    orientation: 'portrait', // 'portrait' | 'landscape'
    currentGame: 'slingshot',
    feedTab: 'discover',

    // Overlays
    gameDetailsOpen: true,
    gameDetailsSource: 'discover', // 'discover' | 'room'
    inviteSheetOpen: false,
    inGameModalOpen: false,
    inGameTab: 'settings', // 'settings' | 'room' | 'message'

    // Incoming invite banners (Invitee flow)
    inAppBannerVisible: false,
    inGameBannerVisible: false,

    // Room & friends
    // roomSlots[0] is always Me; slots 1..11 hold { friendId, name, avatar, status: 'waiting'|'accepted'|'left' } | null
    roomSlots: Array(12).fill(null),
    activeSimSlot: null, // slot index showing quick Accept / Decline popover
    messagedFriends: new Set(),

    // Game details interactions
    liked: false,
    bookmarked: false,
    reviewIdx: 0,

    // In-game settings
    quality: 'low',
    handheldMode: false,

    // Chat comments
    comments: INITIAL_COMMENTS.map(c => ({ ...c })),
    quickMsgIdx: 0,
  };

  // DOM Cache
  const els = {
    workspace: document.getElementById('workspace'),
    sidebar: document.getElementById('sidebar'),
    deviceScaler: document.getElementById('deviceScaler'),
    phoneFrame: document.getElementById('phoneFrame'),
    floatingPresetLabel: document.getElementById('floatingPresetLabel'),
    exitCleanBtn: document.getElementById('exitCleanBtn'),
    hintText: document.getElementById('hintText'),
    appToast: document.getElementById('appToast'),

    // Views
    viewDiscover: document.getElementById('view-discover'),
    viewRoom: document.getElementById('view-room'),
    viewIngame: document.getElementById('view-ingame'),
    viewPush: document.getElementById('view-system-push'),

    // Discover controls
    feedSectionTitle: document.getElementById('feedSectionTitle'),
    discoverDock: document.getElementById('discoverDock'),
    inviteeAppBar: document.getElementById('inviteeAppBar'),
    inAppInviteBanner: document.getElementById('inAppInviteBanner'),

    // Room controls
    roomCounter: document.getElementById('roomCounter'),
    roomGrid: document.getElementById('roomGrid'),
    roomPlayBtn: document.getElementById('roomPlayBtn'),
    roomPlayIcon: document.getElementById('roomPlayIcon'),

    // Game details sheet
    gameDetailsScrim: document.getElementById('gameDetailsScrim'),
    gameDetailsSheet: document.getElementById('gameDetailsSheet'),
    detailsArtwork: document.getElementById('detailsArtwork'),
    detailsTitle: document.getElementById('detailsTitle'),
    detailsCreator: document.getElementById('detailsCreator'),
    detailsGenre: document.getElementById('detailsGenre'),
    detailsScore: document.getElementById('detailsScore'),
    detailsRoomBtn: document.getElementById('detailsRoomBtn'),
    scoreTicker: document.getElementById('scoreTicker'),
    likePillBtn: document.getElementById('likePillBtn'),
    likeCount: document.getElementById('likeCount'),
    bookmarkPillBtn: document.getElementById('bookmarkPillBtn'),
    bookmarkCount: document.getElementById('bookmarkCount'),
    reviewQuote: document.getElementById('reviewQuote'),

    // Invite sheet
    inviteSheetScrim: document.getElementById('inviteSheetScrim'),
    inviteFriendsSheet: document.getElementById('inviteFriendsSheet'),
    friendsList: document.getElementById('friendsList'),

    // In-game
    gameIframe: document.getElementById('gameIframe'),
    wanakaOrbBtn: document.getElementById('wanakaOrbBtn'),
    inGameInviteBanner: document.getElementById('inGameInviteBanner'),
    inGameModalScrim: document.getElementById('inGameModalScrim'),
    inGameModal: document.getElementById('inGameModal'),
    inGameRoomGrid: document.getElementById('inGameRoomGrid'),
    inGameCommentsList: document.getElementById('inGameCommentsList'),
    inGameCommentForm: document.getElementById('inGameCommentForm'),
    inGameCommentInput: document.getElementById('inGameCommentInput'),
    cloudSaveStatus: document.getElementById('cloudSaveStatus'),
    handheldSwitch: document.getElementById('handheldSwitch'),
    iosPushBanner: document.getElementById('iosPushBanner'),
  };

  let gameLoaded = false;
  let gameResizeTimer = null;

  function ensureGameLoaded() {
    if (!els.gameIframe) return;
    if (!gameLoaded) {
      els.gameIframe.src = './game/aotai.html?v=2';
      gameLoaded = true;
    }
    // Trigger Three.js resize after phone frame transition settles
    clearTimeout(gameResizeTimer);
    gameResizeTimer = setTimeout(() => {
      try {
        els.gameIframe.contentWindow?.dispatchEvent(new Event('resize'));
      } catch (_) {}
    }, 260);
  }

  let toastTimer = null;
  function showToast(msg, duration = 2200) {
    els.appToast.textContent = msg;
    els.appToast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.appToast.hidden = true;
    }, duration);
  }

  // =========================================================================
  // Room Helpers
  // =========================================================================
  function resetSlots(members = []) {
    state.roomSlots = Array(12).fill(null);
    state.roomSlots[0] = {
      friendId: 'me',
      name: 'Me',
      avatar: './assets/370ba76a511b1c18.png',
      status: 'accepted',
    };
    members.forEach((m, idx) => {
      if (idx + 1 < 12) {
        state.roomSlots[idx + 1] = { ...m };
      }
    });
    state.activeSimSlot = null;
  }

  function getRoomStats() {
    const others = state.roomSlots.slice(1).filter(Boolean);
    const acceptedOthers = others.filter(m => m.status === 'accepted');
    const waitingOthers = others.filter(m => m.status === 'waiting');
    return {
      others,
      acceptedOthers,
      waitingOthers,
      totalPresent: 1 + acceptedOthers.length,
      canPlay: acceptedOthers.length >= 1,
    };
  }

  function findSlotByFriend(friendId) {
    return state.roomSlots.findIndex(s => s && s.friendId === friendId);
  }

  function inviteFriend(friendId) {
    const friend = INITIAL_FRIENDS.find(f => f.id === friendId);
    if (!friend || !friend.online) return;
    const existingIdx = findSlotByFriend(friendId);
    if (existingIdx !== -1) {
      // Cancel pending invite if still waiting
      if (state.roomSlots[existingIdx].status === 'waiting') {
        state.roomSlots[existingIdx] = null;
        showToast(`已取消对 ${friend.displayListName} 的邀请`);
        render();
      }
      return;
    }
    const emptyIdx = state.roomSlots.findIndex((s, i) => i > 0 && s === null);
    if (emptyIdx === -1) {
      showToast('房间已满（12/12）');
      return;
    }
    state.roomSlots[emptyIdx] = {
      friendId: friend.id,
      name: friend.name,
      avatar: friend.avatar,
      status: 'waiting',
    };
    showToast(`已向 ${friend.displayListName} 发送组队邀请，点击头像可模拟回应`);
    render();
  }

  // =========================================================================
  // Preset Loader (Maps 1:1 to all 14 Figma Screens)
  // =========================================================================
  function applyPreset(presetKey, pushHash = true) {
    if (!PRESET_META[presetKey]) return;
    state.preset = presetKey;
    state.activeSimSlot = null;
    state.gameDetailsOpen = false;
    state.inviteSheetOpen = false;
    state.inGameModalOpen = false;
    state.inAppBannerVisible = false;
    state.inGameBannerVisible = false;
    state.orientation = 'portrait';
    state.currentGame = 'slingshot';

    switch (presetKey) {
      case 'game_details':
        state.screen = 'discover';
        resetSlots([]);
        state.gameDetailsSource = 'discover';
        state.gameDetailsOpen = true;
        break;

      case 'room_empty':
        state.screen = 'room';
        resetSlots([]);
        break;

      case 'room_top_game':
        state.screen = 'room';
        resetSlots([]);
        state.gameDetailsSource = 'room';
        state.gameDetailsOpen = true;
        break;

      case 'room_crowded':
        state.screen = 'room';
        resetSlots([
          { friendId: 'leo',    name: 'leo',    avatar: './assets/97ed8ee06f7f81ed.png', status: 'waiting' },
          { friendId: 'xiaoli', name: 'xiaoli', avatar: './assets/3779dd966cff8a02.png', status: 'waiting' },
          { friendId: 'bella',  name: 'Bella',  avatar: './assets/a64eff6d3565e853.png', status: 'waiting' },
          { friendId: 'bowie',  name: 'bowie',  avatar: './assets/b308469ec3d156ba.png', status: 'waiting' },
          { friendId: 'kai',    name: 'Kai',    avatar: './assets/3b89881cf550fa4b.png', status: 'waiting' },
        ]);
        state.gameDetailsSource = 'room';
        state.gameDetailsOpen = true;
        break;

      case 'room_invite_sheet':
        state.screen = 'room';
        resetSlots([
          { friendId: 'bella', name: 'Bella', avatar: './assets/a64eff6d3565e853.png', status: 'waiting' },
          { friendId: 'bowie', name: 'bowie', avatar: './assets/b308469ec3d156ba.png', status: 'waiting' },
        ]);
        state.inviteSheetOpen = true;
        break;

      case 'room_waiting':
        state.screen = 'room';
        resetSlots([
          { friendId: 'leo',    name: 'leo',    avatar: './assets/97ed8ee06f7f81ed.png', status: 'waiting' },
          { friendId: 'xiaoli', name: 'xiaoli', avatar: './assets/3779dd966cff8a02.png', status: 'waiting' },
          { friendId: 'bella',  name: 'Bella',  avatar: './assets/a64eff6d3565e853.png', status: 'waiting' },
          { friendId: 'bowie',  name: 'bowie',  avatar: './assets/b308469ec3d156ba.png', status: 'waiting' },
          { friendId: 'kai',    name: 'Kai',    avatar: './assets/3b89881cf550fa4b.png', status: 'waiting' },
        ]);
        break;

      case 'room_accepted':
        state.screen = 'room';
        resetSlots([
          { friendId: 'leo',    name: 'leo',    avatar: './assets/97ed8ee06f7f81ed.png', status: 'accepted' },
          { friendId: 'xiaoli', name: 'xiaoli', avatar: './assets/3779dd966cff8a02.png', status: 'waiting' },
          { friendId: 'bella',  name: 'Bella',  avatar: './assets/a64eff6d3565e853.png', status: 'waiting' },
          { friendId: 'bowie',  name: 'bowie',  avatar: './assets/b308469ec3d156ba.png', status: 'waiting' },
          { friendId: 'kai',    name: 'Kai',    avatar: './assets/3b89881cf550fa4b.png', status: 'waiting' },
        ]);
        break;

      case 'ingame_settings':
        state.screen = 'ingame';
        resetSlots([
          { friendId: 'leo',    name: 'leo',    avatar: './assets/97ed8ee06f7f81ed.png', status: 'accepted' },
          { friendId: 'xiaoli', name: 'xiaoli', avatar: './assets/3779dd966cff8a02.png', status: 'accepted' },
          { friendId: 'bella',  name: 'Bella',  avatar: './assets/a64eff6d3565e853.png', status: 'left' },
          { friendId: 'bowie',  name: 'bowie',  avatar: './assets/b308469ec3d156ba.png', status: 'accepted' },
          { friendId: 'kai',    name: 'Kai',    avatar: './assets/3b89881cf550fa4b.png', status: 'accepted' },
        ]);
        state.inGameModalOpen = true;
        state.inGameTab = 'settings';
        break;

      case 'ingame_room':
        state.screen = 'ingame';
        resetSlots([
          { friendId: 'leo',    name: 'leo',    avatar: './assets/97ed8ee06f7f81ed.png', status: 'accepted' },
          { friendId: 'xiaoli', name: 'xiaoli', avatar: './assets/3779dd966cff8a02.png', status: 'accepted' },
          { friendId: 'bella',  name: 'Bella',  avatar: './assets/a64eff6d3565e853.png', status: 'left' },
          { friendId: 'bowie',  name: 'bowie',  avatar: './assets/b308469ec3d156ba.png', status: 'accepted' },
          { friendId: 'kai',    name: 'Kai',    avatar: './assets/3b89881cf550fa4b.png', status: 'accepted' },
        ]);
        state.inGameModalOpen = true;
        state.inGameTab = 'room';
        break;

      case 'ingame_message':
        state.screen = 'ingame';
        resetSlots([
          { friendId: 'leo',    name: 'leo',    avatar: './assets/97ed8ee06f7f81ed.png', status: 'accepted' },
          { friendId: 'xiaoli', name: 'xiaoli', avatar: './assets/3779dd966cff8a02.png', status: 'accepted' },
          { friendId: 'bella',  name: 'Bella',  avatar: './assets/a64eff6d3565e853.png', status: 'left' },
          { friendId: 'bowie',  name: 'bowie',  avatar: './assets/b308469ec3d156ba.png', status: 'accepted' },
          { friendId: 'kai',    name: 'Kai',    avatar: './assets/3b89881cf550fa4b.png', status: 'accepted' },
        ]);
        state.inGameModalOpen = true;
        state.inGameTab = 'message';
        break;

      case 'invitee_in_app':
        state.screen = 'discover';
        state.inAppBannerVisible = true;
        break;

      case 'invitee_ingame_portrait':
        state.screen = 'ingame';
        state.orientation = 'portrait';
        state.inGameBannerVisible = true;
        break;

      case 'invitee_ingame_landscape':
        state.screen = 'ingame';
        state.orientation = 'landscape';
        state.inGameBannerVisible = true;
        break;

      case 'invitee_system_push':
        state.screen = 'system_push';
        // Retrigger drop animation
        els.iosPushBanner.style.animation = 'none';
        void els.iosPushBanner.offsetWidth;
        els.iosPushBanner.style.animation = '';
        break;
    }

    if (pushHash) {
      history.replaceState(null, '', '#' + presetKey);
    }
    els.sidebar.classList.remove('mobile-open');
    render();
    fitDevice();
  }

  // Infer closest preset label when user navigates organically
  function inferActivePreset() {
    if (state.screen === 'system_push') return 'invitee_system_push';
    if (state.screen === 'discover') {
      if (state.inAppBannerVisible) return 'invitee_in_app';
      return 'game_details';
    }
    if (state.screen === 'room') {
      if (state.inviteSheetOpen) return 'room_invite_sheet';
      const stats = getRoomStats();
      if (state.gameDetailsOpen) {
        return stats.others.length >= 2 ? 'room_crowded' : 'room_top_game';
      }
      if (stats.others.length === 0) return 'room_empty';
      if (stats.canPlay) return 'room_accepted';
      return 'room_waiting';
    }
    if (state.screen === 'ingame') {
      if (state.inGameModalOpen) {
        if (state.inGameTab === 'room') return 'ingame_room';
        if (state.inGameTab === 'message') return 'ingame_message';
        return 'ingame_settings';
      }
      if (state.orientation === 'landscape') return 'invitee_ingame_landscape';
      if (state.inGameBannerVisible) return 'invitee_ingame_portrait';
      return 'ingame_settings';
    }
    return state.preset;
  }

  // =========================================================================
  // Render Functions
  // =========================================================================
  function render() {
    const inferred = inferActivePreset();
    state.preset = inferred;

    // 1. Sidebar active item & hint
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.preset === inferred);
    });
    const meta = PRESET_META[inferred] || PRESET_META.game_details;
    els.floatingPresetLabel.textContent = meta.label;
    els.hintText.textContent = meta.hint;

    // 2. Orientation
    els.phoneFrame.dataset.orientation = state.orientation;

    // 3. Top-level views
    els.viewDiscover.hidden = state.screen !== 'discover';
    els.viewRoom.hidden = state.screen !== 'room';
    els.viewIngame.hidden = state.screen !== 'ingame';
    els.viewPush.hidden = state.screen !== 'system_push';

    // 4. Discover specifics
    els.feedSectionTitle.textContent = state.feedTab === 'featured' ? 'Featured Games' : "Today's Picks";
    document.querySelectorAll('.fyp-tab').forEach(tab => {
      tab.setAttribute('aria-selected', String(tab.dataset.feedTab === state.feedTab));
    });
    const showInviteeAppMode = state.screen === 'discover' && state.inAppBannerVisible;
    els.discoverDock.hidden = showInviteeAppMode;
    els.inviteeAppBar.hidden = !showInviteeAppMode;
    els.inAppInviteBanner.hidden = !showInviteeAppMode;

    // 5. Game Details Sheet
    const game = GAMES[state.currentGame] || GAMES.slingshot;
    els.detailsArtwork.src = game.artwork;
    els.detailsArtwork.className = game.cropSlingshot ? 'cover-crop-slingshot' : '';
    if (!game.cropSlingshot) {
      els.detailsArtwork.style.width = '100%';
      els.detailsArtwork.style.height = '100%';
      els.detailsArtwork.style.objectFit = 'cover';
    } else {
      els.detailsArtwork.style.cssText = '';
    }
    els.detailsTitle.textContent = game.title;
    els.detailsCreator.textContent = game.creator;
    els.detailsGenre.textContent = game.genre;
    els.detailsScore.textContent = game.score;

    els.gameDetailsScrim.hidden = !state.gameDetailsOpen;
    els.gameDetailsSheet.hidden = !state.gameDetailsOpen;
    const isFromRoom = state.gameDetailsSource === 'room';
    els.gameDetailsSheet.classList.toggle('compact-mode', isFromRoom);
    els.scoreTicker.hidden = isFromRoom;

    // Details bottom-left button: Invite icon vs Crowded Avatar Stack
    const stats = getRoomStats();
    if (isFromRoom && stats.others.length >= 2) {
      const topAvatars = stats.others.slice(0, 3);
      els.detailsRoomBtn.innerHTML = `
        <span class="avatar-stack-pill">
          ${topAvatars.map(p => `<span class="avatar-stack-item"><img src="${p.avatar}" alt="${p.name}" /></span>`).join('')}
          <span class="avatar-stack-item avatar-stack-more"><img src="./assets/b1ab3785436d43d7.svg" alt="more" /></span>
        </span>
      `;
    } else {
      els.detailsRoomBtn.innerHTML = `<img src="./assets/30802f332a056de5.svg" alt="" width="28" height="28" />`;
    }

    els.likePillBtn.classList.toggle('active-like', state.liked);
    els.likeCount.textContent = state.liked ? '2.2K' : '2.1K';
    els.bookmarkPillBtn.classList.toggle('active-bookmark', state.bookmarked);
    els.bookmarkCount.textContent = state.bookmarked ? '2.2K' : '2.1K';
    els.reviewQuote.textContent = REVIEWS[state.reviewIdx];

    // 6. Game Room Grid & Play Button
    els.roomCounter.textContent = `${stats.totalPresent}/12`;
    renderSlotGrid(els.roomGrid, false);
    els.roomPlayBtn.classList.toggle('ready', stats.canPlay);
    els.roomPlayBtn.setAttribute('aria-disabled', String(!stats.canPlay));
    els.roomPlayIcon.src = stats.canPlay
      ? './assets/eaad576a269e2443.svg'
      : './assets/a0965062eca022b4.svg';

    // 7. Invite Friends Sheet
    els.inviteSheetScrim.hidden = !state.inviteSheetOpen;
    els.inviteFriendsSheet.hidden = !state.inviteSheetOpen;
    if (state.inviteSheetOpen) {
      renderFriendsList();
    }

    // 8. In-Game specifics
    if (state.screen === 'ingame') {
      ensureGameLoaded();
    }
    els.inGameInviteBanner.hidden = !state.inGameBannerVisible;
    // In portrait invitee screen, hide Wanaka orb while yellow banner overlaps top-left, show once dismissed
    els.wanakaOrbBtn.hidden = (state.orientation === 'portrait' && state.inGameBannerVisible) || state.inGameModalOpen;
    els.inGameModalScrim.hidden = !state.inGameModalOpen;
    els.inGameModal.hidden = !state.inGameModalOpen;

    // In-game Tabs
    document.querySelectorAll('.ingame-tab').forEach(t => {
      t.setAttribute('aria-selected', String(t.dataset.ingameTab === state.inGameTab));
    });
    document.getElementById('panel-settings').hidden = state.inGameTab !== 'settings';
    document.getElementById('panel-room').hidden = state.inGameTab !== 'room';
    document.getElementById('panel-message').hidden = state.inGameTab !== 'message';

    // Graphics quality
    document.querySelectorAll('.quality-opt').forEach(opt => {
      const isSel = opt.dataset.quality === state.quality;
      opt.classList.toggle('active', isSel);
      opt.setAttribute('aria-checked', String(isSel));
    });
    els.handheldSwitch.checked = state.handheldMode;

    if (state.inGameModalOpen && state.inGameTab === 'room') {
      renderSlotGrid(els.inGameRoomGrid, true);
    }
    if (state.inGameModalOpen && state.inGameTab === 'message') {
      renderComments();
    }
  }

  function renderSlotGrid(container, isInGame) {
    const stats = getRoomStats();
    const showMeGreenDot = isInGame || stats.others.length > 0;

    container.innerHTML = state.roomSlots.map((slot, idx) => {
      if (!slot) {
        return `
          <div class="slot-cell">
            <button type="button" class="slot-circle" data-action="open-invite-sheet" aria-label="Invite friend to slot ${idx + 1}">
              <img src="./assets/b79de0effe7e576b.svg" alt="" width="32" height="32" />
            </button>
            <div class="slot-caption">Empty</div>
          </div>
        `;
      }

      const isMe = idx === 0;
      const isWaiting = slot.status === 'waiting';
      const isLeft = slot.status === 'left';
      const isAccepted = slot.status === 'accepted';
      const showPopover = !isInGame && state.activeSimSlot === idx && isWaiting;

      let dotHtml = '';
      if ((isMe && showMeGreenDot) || (!isMe && isAccepted)) {
        dotHtml = `<img src="./assets/955f199fa1c92ace.svg" alt="Online" class="slot-caption-dot" width="12" height="12" />`;
      } else if (isLeft) {
        dotHtml = `<img src="./assets/ccf054bea4ba647a.svg" alt="Left" class="slot-caption-dot" width="12" height="12" />`;
      }

      let overlayHtml = '';
      if (isWaiting) {
        overlayHtml = `
          <div class="slot-dim-overlay">
            <img src="./assets/6d023de939dae602.svg" alt="Waiting" class="waiting-dots" width="32" height="32" />
          </div>
        `;
      } else if (isLeft) {
        overlayHtml = `
          <div class="slot-dim-overlay">
            <span class="slot-leave-text">Leave</span>
          </div>
        `;
      }

      const popoverHtml = showPopover ? `
        <div class="slot-sim-popover">
          <button type="button" class="sim-btn accept" data-action="sim-accept" data-slot="${idx}">✓ 接受邀请</button>
          <button type="button" class="sim-btn decline" data-action="sim-decline" data-slot="${idx}">✕ 拒绝移除</button>
        </div>
      ` : '';

      return `
        <div class="slot-cell">
          <button type="button" class="slot-circle" data-action="tap-slot" data-slot="${idx}" data-ingame="${isInGame ? '1' : '0'}" aria-label="${slot.name}">
            <img src="${slot.avatar}" alt="${slot.name}" class="slot-avatar-img" />
            ${overlayHtml}
          </button>
          ${popoverHtml}
          <div class="slot-caption ${isMe || isAccepted || isLeft ? 'active' : ''}">
            ${dotHtml}
            <span>${slot.name}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderFriendsList() {
    els.friendsList.innerHTML = INITIAL_FRIENDS.map(friend => {
      const slotIdx = findSlotByFriend(friend.id);
      const slot = slotIdx !== -1 ? state.roomSlots[slotIdx] : null;
      const isMessaged = state.messagedFriends.has(friend.id);

      let btnClass = 'invite';
      let btnLabel = 'Invite';
      let btnAction = 'invite-friend';

      if (!friend.online) {
        btnClass = isMessaged ? 'invited' : 'message';
        btnLabel = isMessaged ? '已留言' : '留言';
        btnAction = 'message-friend';
      } else if (slot && slot.status === 'accepted') {
        btnClass = 'joined';
        btnLabel = '已加入';
        btnAction = 'noop';
      } else if (slot && slot.status === 'waiting') {
        btnClass = 'invited';
        btnLabel = '已邀请';
        btnAction = 'invite-friend';
      }

      const statusIcon = friend.online
        ? './assets/955f199fa1c92ace.svg'
        : './assets/8b8145daa71efb6c.svg';
      const statusText = friend.online ? 'Online' : '离线';

      return `
        <div class="friend-row">
          <div class="friend-row-left">
            <img src="${friend.avatar}" alt="${friend.displayListName}" class="friend-row-avatar" width="40" height="40" />
            <div class="friend-row-meta">
              <div class="friend-row-name">${friend.displayListName}</div>
              <div class="friend-row-status ${friend.online ? 'online' : 'offline'}">
                <img src="${statusIcon}" alt="" width="12" height="12" />
                <span>${statusText}</span>
              </div>
            </div>
          </div>
          <button type="button" class="friend-action-btn ${btnClass}" data-action="${btnAction}" data-friend-id="${friend.id}">
            ${btnLabel}
          </button>
        </div>
      `;
    }).join('');
  }

  function renderComments() {
    els.inGameCommentsList.innerHTML = state.comments.map(c => `
      <div class="comment-item">
        <div class="comment-left">
          <img src="${c.avatar}" alt="${c.author}" class="comment-avatar" width="33" height="33" />
          <div class="comment-text-col">
            <div class="comment-author">${c.author}</div>
            <div class="comment-body">${escapeHtml(c.text)}</div>
          </div>
        </div>
        <button type="button" class="comment-like-btn ${c.liked ? 'liked' : ''}" data-action="like-comment" data-comment-id="${c.id}" aria-label="Like comment">
          <img src="./assets/89c09629495f3e7d.svg" alt="" width="16" height="16" />
          <span>${c.likes}</span>
        </button>
      </div>
    `).join('');
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, ch => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[ch]));
  }

  // =========================================================================
  // Responsive Phone Scaler (Always Fits Both Portrait & Landscape Cleanly)
  // =========================================================================
  function fitDevice() {
    const stageRect = document.getElementById('stage').getBoundingClientRect();
    const isLand = state.orientation === 'landscape';
    const baseW = isLand ? 852 : 414;
    const baseH = isLand ? 393 : 896;
    const padX = window.innerWidth <= 820 ? 24 : 56;
    const padY = window.innerWidth <= 820 ? 24 : 52;
    const scaleX = (stageRect.width - padX) / baseW;
    const scaleY = (stageRect.height - padY) / baseH;
    const scale = Math.min(1, Math.max(0.38, Math.min(scaleX, scaleY)));
    els.deviceScaler.style.transform = `scale(${scale.toFixed(4)})`;
  }

  // =========================================================================
  // Unified Event Delegation
  // =========================================================================
  document.addEventListener('click', (e) => {
    // 1. Preset Navigation
    const navBtn = e.target.closest('.nav-item[data-preset]');
    if (navBtn) {
      applyPreset(navBtn.dataset.preset);
      return;
    }

    // 2. Discover Tabs
    const feedTab = e.target.closest('.fyp-tab[data-feed-tab]');
    if (feedTab) {
      state.feedTab = feedTab.dataset.feedTab;
      render();
      return;
    }

    // 3. In-game Tabs
    const igTab = e.target.closest('.ingame-tab[data-ingame-tab]');
    if (igTab) {
      state.inGameTab = igTab.dataset.ingameTab;
      render();
      return;
    }

    // 4. Graphics Quality
    const qOpt = e.target.closest('.quality-opt[data-quality]');
    if (qOpt) {
      state.quality = qOpt.dataset.quality;
      showToast(`画质已切换为 ${qOpt.textContent.trim()}`);
      render();
      return;
    }

    // 5. Data-action handlers
    const actionEl = e.target.closest('[data-action]');
    if (!actionEl) {
      // Dismiss quick simulate popover if tapping outside
      if (state.activeSimSlot !== null) {
        state.activeSimSlot = null;
        render();
      }
      return;
    }

    const action = actionEl.dataset.action;

    switch (action) {
      case 'toast':
        showToast(actionEl.dataset.msg || '操作成功');
        break;

      case 'open-game-details':
        state.currentGame = actionEl.dataset.game || 'slingshot';
        state.gameDetailsSource = 'discover';
        state.gameDetailsOpen = true;
        render();
        break;

      case 'open-game-details-from-room':
        state.currentGame = 'slingshot';
        state.gameDetailsSource = 'room';
        state.gameDetailsOpen = true;
        state.activeSimSlot = null;
        render();
        break;

      case 'close-game-details':
        state.gameDetailsOpen = false;
        render();
        break;

      case 'details-room-action':
        if (state.gameDetailsSource === 'room') {
          state.gameDetailsOpen = false;
        } else {
          state.gameDetailsOpen = false;
          state.screen = 'room';
        }
        render();
        break;

      case 'open-room-from-discover':
        state.inAppBannerVisible = false;
        state.gameDetailsOpen = false;
        state.screen = 'room';
        render();
        break;

      case 'leave-room':
        state.inviteSheetOpen = false;
        state.gameDetailsOpen = false;
        state.activeSimSlot = null;
        state.screen = 'discover';
        showToast('已退出游戏房间');
        render();
        break;

      case 'open-invite-sheet':
        state.activeSimSlot = null;
        state.inviteSheetOpen = true;
        render();
        break;

      case 'close-invite-sheet':
        state.inviteSheetOpen = false;
        render();
        break;

      case 'invite-friend':
        inviteFriend(actionEl.dataset.friendId);
        break;

      case 'message-friend': {
        const fid = actionEl.dataset.friendId;
        const fr = INITIAL_FRIENDS.find(f => f.id === fid);
        state.messagedFriends.add(fid);
        showToast(`已给离线好友 ${fr ? fr.displayListName : ''} 发送组队留言`);
        render();
        break;
      }

      case 'tap-slot': {
        const idx = Number(actionEl.dataset.slot);
        const isInGame = actionEl.dataset.ingame === '1';
        const slot = state.roomSlots[idx];
        if (!slot || idx === 0) return;

        if (isInGame) {
          // Toggle online / Leave state in-game to preview both states
          slot.status = slot.status === 'left' ? 'accepted' : 'left';
          showToast(slot.status === 'left' ? `${slot.name} 已离开房间` : `${slot.name} 已重新回到房间`);
          render();
          return;
        }

        if (slot.status === 'waiting') {
          state.activeSimSlot = state.activeSimSlot === idx ? null : idx;
          render();
        } else if (slot.status === 'accepted') {
          showToast(`${slot.name} 已准备就绪`);
        }
        break;
      }

      case 'sim-accept': {
        const idx = Number(actionEl.dataset.slot);
        const slot = state.roomSlots[idx];
        if (slot) {
          const fr = INITIAL_FRIENDS.find(f => f.id === slot.friendId);
          slot.status = 'accepted';
          if (fr) slot.name = fr.displayListName;
          state.activeSimSlot = null;
          showToast(`${slot.name} 接受了邀请！现在可以点击 Play 开始`);
          render();
        }
        break;
      }

      case 'sim-decline': {
        const idx = Number(actionEl.dataset.slot);
        const slot = state.roomSlots[idx];
        if (slot) {
          const nm = slot.name;
          state.roomSlots[idx] = null;
          // Compact remaining non-null slots smoothly like a real lobby
          const active = state.roomSlots.slice(1).filter(Boolean);
          resetSlots(active);
          showToast(`${nm} 拒绝了邀请，已从房间移除`);
          render();
        }
        break;
      }

      case 'room-play': {
        const stats = getRoomStats();
        if (!stats.canPlay) {
          els.roomPlayBtn.classList.remove('shake');
          void els.roomPlayBtn.offsetWidth;
          els.roomPlayBtn.classList.add('shake');
          showToast('至少需要 1 位好友接受邀请后才能开始（点等待中头像可模拟接受）', 2800);
          return;
        }
        state.gameDetailsOpen = false;
        state.inviteSheetOpen = false;
        state.screen = 'ingame';
        state.orientation = 'portrait';
        state.inGameModalOpen = false;
        showToast('游戏已开始！点击左上角 W 悬浮球打开菜单', 2800);
        render();
        fitDevice();
        break;
      }

      case 'launch-game':
        state.gameDetailsOpen = false;
        state.inviteSheetOpen = false;
        state.inAppBannerVisible = false;
        state.screen = 'ingame';
        state.orientation = 'portrait';
        state.inGameModalOpen = false;
        showToast('已进入游戏 · 点击左上角 W 悬浮球可打开设置/房间/聊天', 2800);
        render();
        fitDevice();
        break;

      case 'open-ingame-modal':
        state.inGameModalOpen = true;
        render();
        break;

      case 'close-ingame-modal':
        state.inGameModalOpen = false;
        render();
        break;

      case 'leave-game-to-room':
        state.inGameModalOpen = false;
        state.inGameBannerVisible = false;
        state.orientation = 'portrait';
        state.screen = 'room';
        if (getRoomStats().others.length === 0) {
          resetSlots([
            { friendId: 'leo', name: 'leo', avatar: './assets/97ed8ee06f7f81ed.png', status: 'accepted' },
          ]);
        }
        showToast('已返回游戏房间');
        render();
        fitDevice();
        break;

      case 'accept-incoming-invite':
        state.inAppBannerVisible = false;
        state.inGameBannerVisible = false;
        state.inGameModalOpen = false;
        state.orientation = 'portrait';
        state.screen = 'room';
        resetSlots([
          { friendId: 'xiaoli', name: 'xiaoli', avatar: './assets/3779dd966cff8a02.png', status: 'accepted' },
          { friendId: 'leo',    name: 'leo',    avatar: './assets/97ed8ee06f7f81ed.png', status: 'accepted' },
        ]);
        showToast('已接受 xiaoli 的邀请并加入房间！');
        render();
        fitDevice();
        break;

      case 'dismiss-incoming-invite':
        state.inAppBannerVisible = false;
        state.inGameBannerVisible = false;
        showToast('已忽略邀请（对方房间不显示拒绝提示）');
        render();
        break;

      case 'toggle-like':
        state.liked = !state.liked;
        render();
        break;

      case 'toggle-bookmark':
        state.bookmarked = !state.bookmarked;
        showToast(state.bookmarked ? '已收藏 Slingshot Menace' : '已取消收藏');
        render();
        break;

      case 'cycle-review':
        state.reviewIdx = (state.reviewIdx + 1) % REVIEWS.length;
        render();
        break;

      case 'open-comment-prompt':
        state.gameDetailsOpen = false;
        state.screen = 'ingame';
        state.orientation = 'portrait';
        state.inGameModalOpen = true;
        state.inGameTab = 'message';
        render();
        setTimeout(() => els.inGameCommentInput.focus(), 120);
        break;

      case 'share-action':
        showToast(`已复制 ${actionEl.dataset.channel} 房间邀请链接！`);
        break;

      case 'sync-cloud':
        els.cloudSaveStatus.textContent = 'Syncing...';
        setTimeout(() => {
          els.cloudSaveStatus.textContent = 'Synced';
          showToast('云存档已同步');
        }, 650);
        break;

      case 'like-comment': {
        const cid = Number(actionEl.dataset.commentId);
        const target = state.comments.find(c => c.id === cid);
        if (target) {
          target.liked = !target.liked;
          target.likes += target.liked ? 1 : -1;
          render();
        }
        break;
      }

      case 'insert-mention':
        els.inGameCommentInput.value += '@leo ';
        els.inGameCommentInput.focus();
        break;

      case 'insert-emoji':
        els.inGameCommentInput.value += '🔥 ';
        els.inGameCommentInput.focus();
        break;

      case 'send-quick-msg': {
        const msg = QUICK_MESSAGES[state.quickMsgIdx % QUICK_MESSAGES.length];
        state.quickMsgIdx++;
        addComment(msg);
        break;
      }

      case 'noop':
        break;
    }
  });

  // Switch change
  els.handheldSwitch.addEventListener('change', (e) => {
    state.handheldMode = e.target.checked;
    showToast(state.handheldMode ? 'Handheld Mode 已开启' : 'Handheld Mode 已关闭');
  });

  // In-game comment submission
  function addComment(text) {
    const clean = text.trim();
    if (!clean) return;
    state.comments.unshift({
      id: Date.now(),
      author: 'Me',
      avatar: './assets/370ba76a511b1c18.png',
      text: clean,
      likes: 0,
      liked: false,
    });
    els.inGameCommentInput.value = '';
    render();
    els.inGameCommentsList.scrollTop = 0;
  }

  els.inGameCommentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addComment(els.inGameCommentInput.value);
  });

  // Accessible keyboard arrow navigation for tablists (per Modern Web Guidance)
  document.querySelectorAll('[role="tablist"]').forEach(tablist => {
    tablist.addEventListener('keydown', (e) => {
      const tabs = [...tablist.querySelectorAll('[role="tab"]')];
      const idx = tabs.indexOf(document.activeElement);
      if (idx === -1) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = tabs[(idx + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        next.focus();
        next.click();
      }
    });
  });

  // Esc dismisses active top overlay
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (state.inviteSheetOpen) {
      state.inviteSheetOpen = false;
      render();
    } else if (state.gameDetailsOpen) {
      state.gameDetailsOpen = false;
      render();
    } else if (state.inGameModalOpen) {
      state.inGameModalOpen = false;
      render();
    }
  });

  // Sidebar & Clean Mode Controls
  document.getElementById('resetFlowBtn').addEventListener('click', () => {
    state.liked = false;
    state.bookmarked = false;
    state.messagedFriends.clear();
    state.comments = INITIAL_COMMENTS.map(c => ({ ...c }));
    applyPreset('game_details');
    showToast('已重置交互流程');
  });

  document.getElementById('toggleCleanBtn').addEventListener('click', () => {
    els.workspace.classList.add('clean-mode');
    els.exitCleanBtn.hidden = false;
    fitDevice();
  });

  els.exitCleanBtn.addEventListener('click', () => {
    els.workspace.classList.remove('clean-mode');
    els.exitCleanBtn.hidden = true;
    fitDevice();
  });

  document.getElementById('openSidebarBtn').addEventListener('click', () => {
    if (els.workspace.classList.contains('clean-mode')) {
      els.workspace.classList.remove('clean-mode');
      els.exitCleanBtn.hidden = true;
      fitDevice();
    }
    els.sidebar.classList.toggle('mobile-open');
  });

  document.getElementById('closeSidebarBtn').addEventListener('click', () => {
    els.sidebar.classList.remove('mobile-open');
  });

  window.addEventListener('resize', fitDevice);

  // Initialize from URL hash or default to step 01
  const initialHash = location.hash.replace(/^#/, '');
  applyPreset(PRESET_META[initialHash] ? initialHash : 'game_details', false);
})();
