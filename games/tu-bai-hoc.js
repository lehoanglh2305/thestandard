/* The Standard: a game opened from a grammar lesson (?bai=...) says which lesson, with a way back and a way to all topics. */
(function () {
  "use strict";
  var L = {"bi-dong-nang-cao": "Bị động nâng cao", "cau-dieu-kien": "Câu điều kiện", "cau-tuong-thuat": "Câu tường thuật", "cau-uoc": "Câu ước và unreal past", "danh-dong-tu-va-nguyen-mau": "Danh động từ và động từ nguyên mẫu", "dao-ngu": "Đảo ngữ", "dong-tu-khuyet-thieu": "Động từ khuyết thiếu", "gia-dinh-cach": "Giả định cách", "hien-tai-don": "Hiện tại đơn", "hien-tai-hoan-thanh-tiep-dien": "Hiện tại hoàn thành tiếp diễn", "hien-tai-hoan-thanh": "Hiện tại hoàn thành", "hien-tai-tiep-dien": "Hiện tại tiếp diễn", "menh-de-quan-he": "Mệnh đề quan hệ", "menh-de-trang-ngu": "Mệnh đề trạng ngữ", "qua-khu-don": "Quá khứ đơn", "qua-khu-hoan-thanh-tiep-dien": "Quá khứ hoàn thành tiếp diễn", "qua-khu-hoan-thanh": "Quá khứ hoàn thành", "qua-khu-tiep-dien": "Quá khứ tiếp diễn", "so-sanh": "So sánh", "the-nho-bao": "Thể nhờ bảo và trợ động từ nhấn mạnh", "tuong-lai-don": "Tương lai đơn và be going to", "tuong-lai-hoan-thanh-tiep-dien": "Tương lai hoàn thành tiếp diễn", "tuong-lai-hoan-thanh": "Tương lai hoàn thành", "tuong-lai-tiep-dien": "Tương lai tiếp diễn"};
  var q = new URLSearchParams(location.search), id = q.get("bai"), home = document.querySelector("#sHome");
  // the "all topics" link has done its job once the game has read it: a reload must not clear a new choice
  if (q.get("chude") === "tatca" || q.get("thi") === "tatca") { try { history.replaceState(null, "", location.pathname); } catch (e) {} }
  if (!home || !Object.prototype.hasOwnProperty.call(L, id)) return;
  var st = document.createElement("style");
  st.textContent = ".fromles{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;max-width:1080px;margin:0 auto 14px;padding:10px 16px;border-radius:14px;background:#fff;border:2px solid #294C7B;color:#1B2433;font-size:16px;line-height:1.4}.fromles span{margin-right:auto}.fromles a{color:#1E3A60;font-weight:700;text-underline-offset:3px;padding:6px 0}@media(max-width:600px){.fromles span{flex:1 0 100%}}.fromles a:focus-visible{outline:3px solid #C6174D;outline-offset:2px}";
  document.head.appendChild(st);
  var bar = document.createElement("div"); bar.className = "fromles";
  var s = document.createElement("span"); s.textContent = "Từ bài học: "; var b = document.createElement("b"); b.textContent = L[id]; s.appendChild(b); bar.appendChild(s);
  function link(text, href) { var a = document.createElement("a"); a.textContent = text; a.href = href; bar.appendChild(a); }
  link("← Về bài học", "../ngu-phap/" + id + ".html");
  link("Chơi mọi chủ đề", location.pathname + (q.has("chude") ? "?chude=tatca" : "?thi=tatca"));
  home.insertBefore(bar, home.firstChild);
})();
