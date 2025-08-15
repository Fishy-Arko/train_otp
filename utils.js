export function generateOTP() {
  return String(Math.floor(100000 + Math.random() * 900000));
}
export function addMinutes(date, minutes) {
  return new Date(date.getTime() + minutes * 60000);
}
export function ensureAuth(req, res, next) {
  if (req.session?.user?.email) return next();
  res.redirect("/login");
}
