const jwt = require('jsonwebtoken');

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Không tìm thấy token xác thực.'
    });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role
    };
    next();
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('JWT Error:', error.message);
    }
    return res.status(401).json({
      success: false,
      message: 'Token không hợp lệ hoặc đã hết hạn.'
    });
  }
};

// Middleware phân quyền theo vai trò và hành động
const restrictTo = (roles, actions = ['GET', 'POST', 'PUT', 'DELETE']) => {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({
        success: false,
        message: 'Vui lòng đăng nhập.'
      });
    }

    const method = req.method.toUpperCase();
    if (!roles.includes(req.admin.role) || (req.admin.role === 'editor' && !actions.includes(method))) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền truy cập chức năng này.'
      });
    }
    next();
  };
};

module.exports = { authenticate, restrictTo };