(function () {
  /* ---------- 定数 & ユーティリティ ---------- */
  var KEY  = 'tiny-kanban';
  var cols = ['backlog', 'doing', 'done'];

  // セレクター短縮
  function $(sel) {
    return document.querySelector(sel);
  }

  /* ---------- 状態 ---------- */
  var S = JSON.parse(
    localStorage.getItem(KEY) ||
    '{"backlog":[],"doing":[],"done":[]}'
  );

  /* ---------- レンダリング & 保存 ---------- */
  function render() {
    cols.forEach(function (name) {
      var col = document.querySelector('[data-col=' + name + ']');
      col.innerHTML =
        '<h2>' +
        name.charAt(0).toUpperCase() + name.slice(1) +
        '</h2>' +
        S[name]
          .map(function (card) {
            return (
              '<div class="card" draggable="true" data-id="' +
              card.id +
              '">' +
              card.text +
              '</div>'
            );
          })
          .join('');
    });
    localStorage.setItem(KEY, JSON.stringify(S));
  }

  /* ---------- タスク追加 ---------- */
  $('#addBtn').onclick = function () {
    var text = $('#taskInput').value.trim();
    if (!text) return;

    S.backlog.push({ id: Date.now().toString(36), text: text });
    $('#taskInput').value = '';
    render();
  };

  $('#taskInput').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') $('#addBtn').click();
  });

  /* ---------- ドラッグ＆ドロップ ---------- */
  var dragCard = null;

  document.body.addEventListener('dragstart', function (e) {
    if (e.target.matches('.card')) {
      var id = e.target.dataset.id;
      dragCard = cols
        .flatMap(function (c) {
          return S[c];
        })
        .find(function (c) {
          return c.id === id;
        });

      e.dataTransfer.setData('text/plain', id); // FireFox 対策
    }
  });

  document.querySelectorAll('.column').forEach(function (col) {
    col.ondragover = function (e) {
      e.preventDefault();
    };

    col.ondrop = function () {
      if (!dragCard) return;

      // すべての列から対象カードを削除
      cols.forEach(function (c) {
        S[c] = S[c].filter(function (card) {
          return card.id !== dragCard.id;
        });
      });

      // ドロップ先列の末尾へ挿入
      S[col.dataset.col].push(dragCard);
      dragCard = null;
      render();
    };
  });

  /* ---------- 初期化 ---------- */
  render();
})();
