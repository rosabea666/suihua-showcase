// 脚本统一的结果汇报：收集问题 → 打印 → 有错就 exit(1)。
// check-data / check-dist / ssr-smoke 的输出格式因此保持一致，只有标题在调用处区分。

export function createReport() {
  const errors = []
  const warnings = []

  return {
    errors,
    warnings,

    // 记一条阻断构建的错误，message 已经是完整文案
    fail(message) {
      errors.push(message)
    },

    // 记一条只提示、不阻断的问题
    warn(message) {
      warnings.push(message)
    },

    // 断言：条件不成立时记一条错误
    expect(condition, message) {
      if (!condition) errors.push(message)
    },

    // label 例如「数据校验」「产物检查」「SSR 冒烟测试」；
    // warningLabel 只在需要打印提示时传（如「提示」），不传则忽略 warnings。
    finish({ label, warningLabel = '', success }) {
      if (warningLabel && warnings.length > 0) {
        console.log(`${warningLabel}（共 ${warnings.length} 条，不影响构建）：`)
        warnings.forEach((message) => console.log(`  · ${message}`))
      }

      if (errors.length > 0) {
        console.error(`✗ ${label}未通过，共 ${errors.length} 处问题：`)
        errors.forEach((message, index) => console.error(`  ${index + 1}. ${message}`))
        process.exit(1)
      }

      console.log(success)
    },
  }
}
