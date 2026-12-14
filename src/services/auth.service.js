
const accountRepository = require("../repository/account.repository");

export async function login(email, password) {
  const user = await accountRepository.findByEmail(email);
  if (!user) return null;

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return null;

  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
}
module.exports = { login };
