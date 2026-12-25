import jwt from 'jsonwebtoken';

const secret = () => process.env.JWT_SECRET;

export function createToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, secret(), { expiresIn: '4h' });
}

// Lets a request through only when it has a valid token for the given role.
export function allow(role) {
  return (req, res, next) => {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    try {
      req.user = jwt.verify(token, secret());
    } catch {
      return res.status(401).json({ message: 'Please log in to continue.' });
    }
    if (req.user.role !== role) {
      return res.status(403).json({ message: `Only ${role === 'admin' ? 'the administrator' : 'students'} can do this.` });
    }
    next();
  };
}
