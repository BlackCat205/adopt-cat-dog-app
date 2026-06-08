// 服务端校验:协会暗号(同学投稿用)和管理密码(管理后台用)。
// 密钥只从环境变量读取,绝不硬编码。

export function checkClubPasscode(passcode: string | null | undefined): boolean {
  const expected = process.env.CLUB_PASSCODE;
  if (!expected) throw new Error("未配置 CLUB_PASSCODE 环境变量");
  return typeof passcode === "string" && passcode === expected;
}

export function checkAdminPassword(password: string | null | undefined): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) throw new Error("未配置 ADMIN_PASSWORD 环境变量");
  return typeof password === "string" && password === expected;
}

// 从请求头读取凭证。前端把暗号/密码放在自定义请求头里发来。
export function getPasscodeFromRequest(req: Request): string | null {
  return req.headers.get("x-club-passcode");
}

export function getAdminPasswordFromRequest(req: Request): string | null {
  return req.headers.get("x-admin-password");
}
