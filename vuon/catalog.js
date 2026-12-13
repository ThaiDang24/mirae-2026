/* Danh mục cửa hàng Vườn Sao: [mã, vị trí, tên, biểu tượng, giá xu, giai đoạn cây tối thiểu]
   Giữ khớp với CATALOG trong Code.gs (server kiểm tra giá). */
window.SHOP = (function () {
  const D = [
    // bầu trời
    ['moon', 'skyA', 'Trăng khuyết', '🌙', 60, 0], ['comet', 'skyA', 'Sao chổi', '☄️', 150, 3], ['planet', 'skyA', 'Hành tinh nhẫn', '🪐', 120, 2],
    ['balloon', 'skyB', 'Khinh khí cầu', '🎈', 90, 1], ['kite', 'skyB', 'Diều giấy', '🪁', 40, 0], ['whale', 'skyB', 'Cá voi mây', '🐋', 180, 3],
    ['rainbow', 'skyC', 'Cầu vồng', '🌈', 120, 2],
    ['lights', 'garland', 'Dây đèn', '✨', 30, 0], ['bunting', 'garland', 'Cờ dây', '🎏', 30, 0], ['lanterns', 'garland', 'Dây đèn lồng', '🏮', 60, 1],
    // phía sau
    ['swing', 'backL', 'Xích đu', '🎠', 70, 1], ['windmill', 'backL', 'Cối xay gió', '🌬️', 110, 2], ['tent', 'backL', 'Lều cắm trại', '⛺', 70, 1], ['telescope', 'backL', 'Kính thiên văn', '🔭', 80, 1],
    ['bench', 'backR', 'Ghế đá', '🪑', 30, 0], ['fountain', 'backR', 'Đài phun nước', '⛲', 130, 2], ['well', 'backR', 'Giếng ước', '🪣', 100, 2], ['fairyhouse', 'backR', 'Nhà nấm', '🏠', 150, 3], ['gazebo', 'backR', 'Chòi ngắm sao', '🛖', 160, 3],
    ['pond', 'pond', 'Hồ sao', '💠', 60, 1], ['lotus', 'pond', 'Hồ sen', '🪷', 90, 2],
    ['arch', 'arch', 'Cổng hoa', '🌺', 70, 1], ['heartarch', 'arch', 'Cổng trái tim', '💗', 110, 2],
    ['lantern', 'post', 'Đèn lồng', '🏮', 0, 0], ['starlamp', 'post', 'Cột đèn sao', '🌟', 50, 1], ['signpost', 'post', 'Biển tên vườn', '🪧', 40, 0],
    // phía trước
    ['table', 'frontL', 'Bàn trà', '☕', 50, 1], ['picnic', 'frontL', 'Thảm picnic', '🧺', 40, 0], ['piano', 'frontL', 'Đàn piano', '🎹', 170, 3], ['bike', 'frontL', 'Xe đạp', '🚲', 80, 1],
    ['guoc', 'frontR', 'Guốc pha lê', '👠', 120, 2], ['mailbox', 'frontR', 'Hòm thư', '📮', 30, 0], ['cake', 'frontR', 'Bánh kem', '🎂', 60, 1], ['crystal', 'frontR', 'Quả cầu pha lê', '🔮', 140, 3], ['gift', 'frontR', 'Hộp quà', '🎁', 35, 0], ['xmastree', 'frontR', 'Cây thông Noel', '🎄', 90, 1],
    ['stones', 'path', 'Lối đá', '🪨', 0, 0], ['planks', 'path', 'Lối gỗ', '🪵', 40, 1], ['petals', 'path', 'Thảm cánh hoa', '🌸', 45, 1],
    ['pots', 'base', 'Chậu hoa', '🪴', 0, 0], ['mushroom', 'base', 'Nấm phát sáng', '🍄', 30, 0], ['tulips', 'base', 'Luống tulip', '🌷', 30, 0], ['jars', 'base', 'Hũ đom đóm', '🫙', 45, 1],
    ['cat', 'pet', 'Mèo con', '🐱', 80, 1], ['bunny', 'pet', 'Thỏ trắng', '🐰', 80, 1], ['dog', 'pet', 'Cún con', '🐶', 80, 1], ['chick', 'pet', 'Gà con', '🐥', 50, 0], ['fox', 'pet', 'Cáo nhỏ', '🦊', 120, 2],
    ['birds', 'skyD', 'Đàn chim', '🕊️', 40, 0],
    ['ufo', 'skyD', 'Đĩa bay', '🛸', 120, 0],
    ['constell', 'skyD', 'Chòm sao', '✨', 60, 0],
    ['paperstars', 'garland', 'Sao giấy treo', '⭐', 45, 0],
    ['bookshelf', 'backL', 'Tủ sách', '📚', 70, 0],
    ['ferris', 'backL', 'Đu quay mini', '🎡', 180, 0],
    ['cafe', 'backR', 'Quầy cà phê', '☕', 120, 0],
    ['icecream', 'backR', 'Xe kem', '🍦', 100, 0],
    ['pool', 'pond', 'Bể bơi phao', '🛟', 100, 0],
    ['candles', 'base', 'Nến lung linh', '🕯️', 35, 0],
    ['sofa', 'frontL', 'Ghế sofa', '🛋️', 90, 0],
    ['easel', 'frontL', 'Giá vẽ', '🎨', 60, 0],
    ['teddy', 'frontR', 'Gấu bông', '🧸', 50, 0],
    ['radio', 'frontR', 'Máy hát', '📻', 70, 0],
    ['aquarium', 'frontR', 'Bể cá', '🐠', 110, 0],
    ['hamster', 'pet', 'Hamster', '🐹', 60, 0],
    ['penguin', 'pet', 'Chim cánh cụt', '🐧', 90, 0],
  ];
  const W = [
    // trang phục
    ['uniform', 'outfit', 'Sơ mi trắng', '👔', 0, 0], ['cardigan', 'outfit', 'Áo cardigan', '🧶', 0, 0], ['hoodie', 'outfit', 'Áo hoodie', '🧥', 0, 0], ['sundress', 'outfit', 'Váy hoa', '👗', 0, 0], ['overall', 'outfit', 'Quần yếm', '👖', 0, 0],
    ['aodai', 'outfit', 'Áo dài', '🎀', 90, 1], ['sailor', 'outfit', 'Đồng phục thủy thủ', '⚓', 90, 1], ['hanbok', 'outfit', 'Hanbok', '🌸', 120, 1], ['coat', 'outfit', 'Áo khoác mùa đông', '🧣', 90, 1], ['kimono', 'outfit', 'Kimono', '🎐', 120, 2],
    ['gown', 'outfit', 'Váy công chúa', '👸', 160, 2], ['stargown', 'outfit', 'Váy dạ hội ngàn sao', '🌌', 220, 3],
    // trên đầu
    ['bow', 'head', 'Nơ hồng', '🎀', 0, 0], ['flowerclip', 'head', 'Hoa cài tóc', '🌼', 0, 0], ['starclip', 'head', 'Kẹp sao', '⭐', 30, 0], ['catears', 'head', 'Tai mèo', '😺', 40, 0], ['bunnyears', 'head', 'Tai thỏ', '🐇', 40, 0],
    ['beret', 'head', 'Mũ nồi', '🎨', 45, 0], ['strawhat', 'head', 'Mũ cói', '👒', 45, 0], ['santa', 'head', 'Mũ Noel', '🎅', 40, 0], ['headphones', 'head', 'Tai nghe', '🎧', 60, 1], ['witch', 'head', 'Mũ phù thủy', '🧙', 70, 1],
    ['tiara', 'head', 'Vương miện nhỏ', '💎', 140, 2], ['halo', 'head', 'Vòng hào quang', '😇', 120, 2], ['crown', 'head', 'Vương miện MIRAE', '👑', 200, 3],
    // cầm tay
    ['balloonh', 'hand', 'Bóng bay', '🎈', 30, 0], ['book', 'hand', 'Cuốn sách', '📖', 25, 0], ['bouquet', 'hand', 'Bó hoa', '💐', 40, 0], ['lightstick', 'hand', 'Lightstick', '🪄', 40, 0], ['umbrella', 'hand', 'Ô xinh', '☂️', 50, 1], ['wand', 'hand', 'Đũa phép sao', '✨', 60, 1],
    // sau lưng
    ['backpack', 'back', 'Balo', '🎒', 40, 0], ['fairywings', 'back', 'Cánh tiên', '🧚', 110, 1], ['cape', 'back', 'Áo choàng sao', '🦸', 130, 2], ['wings', 'back', 'Cánh thiên thần', '🪽', 150, 2],
  ];
  const all = D.map(a => ({ id: a[0], slot: a[1], name: a[2], ic: a[3], price: a[4], st: a[5], kind: 'decor' }))
    .concat(W.map(a => ({ id: a[0], slot: a[1], name: a[2], ic: a[3], price: a[4], st: a[5], kind: 'wear' })))
    .concat([["bg_hills", "bg", "Đồi cỏ", "⛰️", 0, 0], ["bg_sea", "bg", "Biển xanh", "🌊", 0, 0], ["bg_mountain", "bg", "Núi tuyết", "🏔️", 0, 0], ["bg_clouds", "bg", "Biển mây", "☁️", 0, 0], ["bg_forest", "bg", "Rừng thông", "🌲", 0, 0], ["bg_city", "bg", "Thành phố", "🌃", 0, 0], ["bg_flowers", "bg", "Cánh đồng hoa", "🌷", 0, 0], ["bg_castle", "bg", "Lâu đài", "🏰", 0, 0], ["bg_space", "bg", "Vũ trụ", "🪐", 0, 0]].map(a => ({ id: a[0], slot: a[1], name: a[2], ic: a[3], price: 0, st: 0, kind: 'bg' })));
  const by = {}; all.forEach(i => by[i.id] = i);
  const SLOT_NAME = { skyA: 'Bầu trời (phải)', skyB: 'Bầu trời (trái)', skyD: 'Bầu trời (giữa)', bg: 'Phông nền khu vườn (miễn phí)', skyC: 'Cầu vồng', garland: 'Dây treo', backL: 'Góc trái', backR: 'Góc phải', pond: 'Hồ nước', arch: 'Quanh cây', post: 'Cột đèn', frontL: 'Phía trước trái', frontR: 'Phía trước phải', path: 'Lối đi', base: 'Gốc cây', pet: 'Thú cưng', outfit: 'Trang phục', head: 'Trên đầu', hand: 'Cầm tay', back: 'Sau lưng' };
  const FREE = { decor: { post: 'lantern', path: 'stones', base: 'pots' }, outfit: 'uniform' };
  return { all, by, SLOT_NAME, FREE };
})();
