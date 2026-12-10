// Dán URL Web App (kết thúc bằng /exec) sau khi triển khai Apps Script
window.VOTE_CONFIG = {
  API_URL: 'https://script.google.com/macros/s/AKfycbyWHnthOuzGRudf8NU3Z1V54VUDuVsSVgY-XXyCbQ-GCQanwmaijU99jIyN1QqP9UsG/exec',

  // Ảnh lấy thẳng từ Drive (file phải để "Bất kỳ ai có đường liên kết").
  // Muốn dùng file đặt cùng thư mục thì đổi thành 'logo.png', 'nen.jpg'...
  LOGO: 'https://drive.google.com/thumbnail?id=15z_z87oaRQ_HX3qOaXd5MyOaRVP7QUa2&sz=w1000',      // tên.png
  LOGO_KHOA: 'https://drive.google.com/thumbnail?id=1UsGsnMJXeN-N3jpUhaEGk5itvgsZX-3I&sz=w400',  // Logo khoa.png
  BACKGROUND: 'https://drive.google.com/thumbnail?id=1taNZcSV_xjiDlwq9ghrwlbsqqjJajvIV&sz=w2000', // Back chốt

  // Màn chiếu cập nhật kết quả mỗi bao nhiêu giây
  REFRESH_SECONDS: 4,
};
