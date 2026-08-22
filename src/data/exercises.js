/** @typedef {'day'|'small_night'|'big_night'|'emergency'} ShiftId */

export const MICRO_EXERCISES = {
  day: {
    title: '白班微运动',
    items: [
      { icon: '🪜', name: '楼梯两层', tip: '上下班各走一次，不用刻意练' },
      { icon: '🧘', name: '靠墙静蹲 30 秒', tip: '膝盖不超过脚尖，大腿酸就停' },
      { icon: '🔄', name: '肩颈绕环 10 次', tip: '慢转，配合深呼吸' },
    ],
  },
  small_night: {
    title: '小夜续能',
    items: [
      { icon: '🦵', name: '提踵 15 次', tip: '扶墙站稳，踮脚再放下' },
      { icon: '🤸', name: '站立侧拉伸', tip: '左右各 20 秒，拉大腿外侧' },
      { icon: '💨', name: '深呼吸 5 轮', tip: '吸 4 秒、呼 6 秒，班前做一次' },
    ],
  },
  big_night: {
    title: '大夜轻活动',
    items: [
      { icon: '🫁', name: '腹式呼吸 1 分钟', tip: '手放肚子，吸气鼓起、呼气收回' },
      { icon: '🏋️', name: '徒手深蹲 10 个', tip: '慢做，膝盖朝脚尖方向' },
      { icon: '🚶', name: '走廊慢走 3 分钟', tip: '比坐着刷手机更能提神' },
    ],
  },
  emergency: {
    title: '应急日',
    items: [
      { icon: '💨', name: '深呼吸 3 轮', tip: '今天不卷运动，先稳住状态' },
      { icon: '🧘', name: '肩颈放松', tip: '耸肩 5 次再放下，缓解紧绷' },
    ],
  },
}

/**
 * @param {ShiftId} shiftId
 */
export function exercisesForShift(shiftId) {
  return MICRO_EXERCISES[shiftId] || MICRO_EXERCISES.day
}
