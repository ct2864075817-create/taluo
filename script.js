const tarotPool = [
  {
    name: '愚者 The Fool',
    type: '新旅程',
    message: '带着好奇与勇气出发。风险并非阻碍，而是成长的门槛。',
  },
  {
    name: '魔术师 The Magician',
    type: '行动力',
    message: '你已经拥有关键资源，下一步是把想法变成可验证的行动。',
  },
  {
    name: '女祭司 The High Priestess',
    type: '直觉',
    message: '暂停外界噪音，答案正在你内心更安静的地方。',
  },
  {
    name: '皇后 The Empress',
    type: '丰盛',
    message: '照顾你的身体与关系，稳定投入会换来长期增长。',
  },
  {
    name: '皇帝 The Emperor',
    type: '结构',
    message: '通过规划与边界重建秩序，你会重新掌握主导权。',
  },
  {
    name: '恋人 The Lovers',
    type: '选择',
    message: '你需要的不是完美选项，而是与你价值观一致的决定。',
  },
  {
    name: '战车 The Chariot',
    type: '推进',
    message: '聚焦一件最重要的事，强执行会带来阶段性胜利。',
  },
  {
    name: '命运之轮 Wheel of Fortune',
    type: '转折',
    message: '局势正在转换周期，主动适应的人将率先获益。',
  },
  {
    name: '正义 Justice',
    type: '平衡',
    message: '保持事实与原则，你现在做的每个判断都在塑造未来。',
  },
  {
    name: '星星 The Star',
    type: '疗愈',
    message: '先恢复能量，再规划目标。希望并非幻想，而是方向感。',
  },
  {
    name: '月亮 The Moon',
    type: '潜意识',
    message: '不确定感提示你需要更多信息，先观察再定论。',
  },
  {
    name: '太阳 The Sun',
    type: '显化',
    message: '你正处在结果可见的窗口期，适合公开表达与合作。',
  },
];

const deckEl = document.getElementById('deck');
const spreadGrid = document.getElementById('spreadGrid');
const resetBtn = document.getElementById('resetBtn');
const cardDialog = document.getElementById('cardDialog');
const dialogContent = document.getElementById('dialogContent');
const closeDialog = document.getElementById('closeDialog');

let deck = [];
let picked = [];

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function setupDeck() {
  deck = shuffle(tarotPool).slice(0, 7);
  picked = [];
  spreadGrid.innerHTML = '';
  deckEl.innerHTML = '';

  deck.forEach((card, idx) => {
    const el = document.createElement('article');
    el.className = 'card';
    el.dataset.index = String(idx);
    el.innerHTML = `
      <div class="card-back">
        <div class="glyph">✶</div>
        <p class="brand">ARCANA FLOW</p>
      </div>
    `;

    const offset = deck.length - idx - 1;
    el.style.transform = `translateY(${offset * 4}px) scale(${1 - offset * 0.02}) rotate(${offset * 0.6}deg)`;
    el.style.zIndex = String(idx + 1);
    deckEl.append(el);
  });

  activateTopCard();
}

function activateTopCard() {
  const cards = [...deckEl.querySelectorAll('.card')];
  if (!cards.length || picked.length >= 3) return;

  const topCard = cards[cards.length - 1];
  let startX = 0;
  let startY = 0;
  let moveX = 0;
  let moveY = 0;
  let pointerId = null;

  function onPointerMove(event) {
    if (event.pointerId !== pointerId) return;
    moveX = event.clientX - startX;
    moveY = event.clientY - startY;
    const rotate = moveX * 0.06;
    topCard.style.transform = `translate(${moveX}px, ${moveY}px) rotate(${rotate}deg)`;
  }

  function completePick(direction) {
    const pickedCard = deck.pop();
    picked.push({ ...pickedCard, direction });
    renderSpread();

    if (picked.length >= 3) {
      topCard.remove();
      return;
    }

    topCard.remove();
    requestAnimationFrame(activateTopCard);
  }

  function onPointerUp(event) {
    if (event.pointerId !== pointerId) return;
    topCard.releasePointerCapture(pointerId);
    topCard.removeEventListener('pointermove', onPointerMove);
    topCard.removeEventListener('pointerup', onPointerUp);
    topCard.removeEventListener('pointercancel', onPointerUp);

    const thresholdX = window.innerWidth * 0.16;
    const thresholdY = -window.innerHeight * 0.15;

    const isPass = Math.abs(moveX) > thresholdX || moveY < thresholdY;
    if (isPass) {
      const outX = moveX > 0 ? window.innerWidth : -window.innerWidth;
      const outY = moveY < thresholdY ? -window.innerHeight : moveY;
      topCard.style.transform = `translate(${outX}px, ${outY}px) rotate(${moveX * 0.08}deg)`;
      topCard.style.opacity = '0';
      const direction = moveY < thresholdY ? '上方抽牌' : moveX > 0 ? '右侧抽牌' : '左侧抽牌';
      setTimeout(() => completePick(direction), 180);
    } else {
      topCard.style.transform = '';
      topCard.style.opacity = '1';
      const idx = Number(topCard.dataset.index);
      const offset = deck.length - idx - 1;
      topCard.style.transform = `translateY(${offset * 4}px) scale(${1 - offset * 0.02}) rotate(${offset * 0.6}deg)`;
    }
  }

  topCard.addEventListener('pointerdown', (event) => {
    pointerId = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    topCard.setPointerCapture(pointerId);
    topCard.addEventListener('pointermove', onPointerMove);
    topCard.addEventListener('pointerup', onPointerUp);
    topCard.addEventListener('pointercancel', onPointerUp);
  }, { once: true });
}

function renderSpread() {
  spreadGrid.innerHTML = '';
  picked.forEach((card, i) => {
    const node = document.createElement('button');
    node.type = 'button';
    node.className = 'picked-card';
    node.innerHTML = `
      <h3>${['过去', '现在', '未来'][i] || `指引${i + 1}`}</h3>
      <p><strong>${card.name}</strong></p>
      <p>${card.type} · ${card.direction}</p>
    `;
    node.addEventListener('click', () => openDialog(card));
    spreadGrid.append(node);
  });
}

function openDialog(card) {
  dialogContent.innerHTML = `
    <h3>${card.name}</h3>
    <p><strong>${card.type}</strong></p>
    <p>${card.message}</p>
  `;
  cardDialog.showModal();
}

resetBtn.addEventListener('click', setupDeck);
closeDialog.addEventListener('click', () => cardDialog.close());

setupDeck();
