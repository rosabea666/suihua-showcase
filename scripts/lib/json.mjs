// 读 JSON 失败时给出「哪个文件 + 为什么」并直接退出，
// 避免脚本抛一长串堆栈，也避免后面拿到 undefined 再报一个莫名其妙的错。
import { readFile } from 'node:fs/promises'

export async function readJson(url, label) {
  try {
    return JSON.parse(await readFile(url, 'utf8'))
  } catch (error) {
    console.error(`✗ 读取 ${label} 失败：${error.message}`)
    process.exit(1)
  }
}
