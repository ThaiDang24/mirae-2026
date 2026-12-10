// Dán URL Web App (kết thúc bằng /exec) sau khi triển khai Apps Script
window.VOTE_CONFIG = {
  API_URL: 'https://script.google.com/macros/s/AKfycbyWHnthOuzGRudf8NU3Z1V54VUDuVsSVgY-XXyCbQ-GCQanwmaijU99jIyN1QqP9UsG/exec',

  // Ảnh lấy thẳng từ Drive (file phải để "Bất kỳ ai có đường liên kết").
  // Muốn dùng file đặt cùng thư mục thì đổi thành 'logo.png', 'nen.jpg'...
  LOGO: 'https://lh3.googleusercontent.com/d/15z_z87oaRQ_HX3qOaXd5MyOaRVP7QUa2=w1400',      // tên.png
  LOGO_KHOA: 'https://lh3.googleusercontent.com/d/1UsGsnMJXeN-N3jpUhaEGk5itvgsZX-3I=w500',  // Logo khoa.png
  BACKGROUND: 'https://drive.google.com/thumbnail?id=1taNZcSV_xjiDlwq9ghrwlbsqqjJajvIV&sz=w2000', // Back chốt

  STAR: 'https://lh3.googleusercontent.com/d/1rspAu3lXGm0ZZGSkBva-r2wKz7OYca7L=w300',      // sao.png
  PODIUM: 'https://lh3.googleusercontent.com/d/1SkUtT5hWfjsLWY5yslzPuVcaZGuwyG9z=w900',   // Neon Holographic Display Podium.png

  // Màn chiếu cập nhật kết quả mỗi bao nhiêu giây
  REFRESH_SECONDS: 4,
};
