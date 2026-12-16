// 脚本共用的路径常量：所有脚本都从这里取，目录结构调整时只改这一处。
const ROOT = new URL('../../', import.meta.url)

export const ROOT_DIR = ROOT
export const DATA_DIR = new URL('src/data/', ROOT)
export const GEO_FILE = new URL('geo/suihua-231200.json', DATA_DIR)
export const PUBLIC_DIR = new URL('public/', ROOT)
export const DIST_DIR = new URL('dist/', ROOT)
