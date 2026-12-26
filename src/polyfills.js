// Two small functions the animation libraries use that phones from before 2022 do not have.
if (!Object.hasOwn) {
  Object.hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key)
}
for (const type of [Array, String, Object.getPrototypeOf(Int8Array)]) {
  if (type.prototype.at) continue
  Object.defineProperty(type.prototype, 'at', {
    configurable: true,
    writable: true,
    value(index) {
      const i = Math.trunc(index) || 0
      return this[i < 0 ? this.length + i : i]
    },
  })
}
