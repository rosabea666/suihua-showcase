// public/ 下的静态资源路径：跟随 vite 的 base，根路径和子路径部署都能用。
// 单文件版（standalone.html）会把图片换成 data: 地址，这里原样返回。
export function assetUrl(path) {
  const value = String(path)
  if (/^(data:|https?:)/.test(value)) return value
  return `${import.meta.env.BASE_URL}${value.replace(/^\//, '')}`
}
