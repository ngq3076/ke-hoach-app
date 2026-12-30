// Xếp nghĩa thông dụng lên trước bằng kho câu song ngữ Anh - Việt.
// Kho câu chỉ dùng để đếm, không có câu nào được chép vào dữ liệu xuất ra.
import { readFileSync } from 'node:fs'

// Đưa hai kiểu đặt dấu (hoà/hòa, thuỷ/thủy) về một dạng để so chuỗi.
export const normalizeVi = (text) => text.normalize('NFD')
  .replace(/(?<!q)(o(?=[ae])|u(?=y))([aey])([\u0300\u0301\u0303\u0309\u0323])(?![\p{L}\p{M}])/giu, '$1$3$2')
  .normalize('NFC')
  .toLowerCase()

const plainText = (line) => normalizeVi(line.replace(/&[a-z#0-9]+;/g, ' ')).replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
const CLASSIFIER = /^(nhà|sự|việc|cái|chiếc|quả|trái|con|cuộc|tính|nỗi|niềm|cách|người|bị|được|làm cho|làm) (?=.)/u
const DOMAIN = /\((từ lóng|thông tục|kỹ thuật|y học|pháp lý|toán học|vật lý|hoá học|hóa học|quân sự|hàng hải|hàng không|tôn giáo|sử học|động vật học|thực vật học|thể dục|thể thao|đánh bài|ngôn ngữ học|kiến trúc|điện học|thơ ca|từ mỹ|tiếng địa phương|ngành|thương nghiệp|âm nhạc|sinh vật học|giải phẫu|địa lý|tin học|tech|econ)/iu

export const phrasesOf = (sense) => sense
  .replace(/\([^()]*\)|\[[^\]]*\]/g, ' ')
  .split(/[,;:/]/)
  .map((part) => plainText(part))
  .filter((part) => part && part.split(' ').length <= 4)

export const createRanker = (englishFile, vietnameseFile) => {
  const english = readFileSync(englishFile, 'utf8').split('\n')
  const vietnamese = readFileSync(vietnameseFile, 'utf8').split('\n').map((line) => ` ${plainText(line)} `)
  const inEnglish = new Map(), inVietnamese = new Map()
  const post = (map, key, id) => {
    const list = map.get(key)
    if (!list) map.set(key, [id])
    else if (list[list.length - 1] !== id) list.push(id)
  }
  english.forEach((line, id) => {
    for (const token of line.toLowerCase().split(/[^a-z-]+/)) if (token) post(inEnglish, token, id)
  })
  vietnamese.forEach((line, id) => {
    for (const syllable of line.split(' ')) if (syllable) post(inVietnamese, syllable, id)
  })

  const frequency = new Map()
  const documentFrequency = (phrase) => {
    let count = frequency.get(phrase)
    if (count !== undefined) return count
    const syllables = phrase.split(' ')
    const rarest = syllables.map((s) => inVietnamese.get(s) ?? []).sort((a, b) => a.length - b.length)[0]
    if (syllables.length === 1) count = rarest.length
    else {
      count = 0
      const padded = ` ${phrase} `
      for (const id of rarest) if (vietnamese[id].includes(padded)) count++
    }
    frequency.set(phrase, count)
    return count
  }

  const sentencesOf = (word) => {
    const stems = [word, `${word}s`, `${word}es`, `${word}ed`, `${word}d`, `${word}ing`]
    if (word.endsWith('e')) stems.push(`${word.slice(0, -1)}ing`)
    if (word.endsWith('y')) stems.push(`${word.slice(0, -1)}ies`, `${word.slice(0, -1)}ied`)
    const ids = new Set()
    for (const stem of stems) for (const id of inEnglish.get(stem) ?? []) ids.add(id)
    return [...ids].slice(0, 4000)
  }

  const phraseScore = (ids, phrase) => {
    const padded = ` ${phrase} `
    let inside = 0
    for (const id of ids) if (vietnamese[id]?.includes(padded)) inside++
    if (inside < 3) return 0
    const share = inside / ids.length
    const lift = share / (documentFrequency(phrase) / vietnamese.length)
    return lift < 2 ? 0 : share * Math.log(lift)
  }

  // Trả về danh sách nghĩa đã xếp lại; nghĩa không có bằng chứng giữ nguyên thứ tự cũ ở phía sau.
  return (word, senses) => {
    if (senses.length < 2 || word.includes(' ')) return senses
    const ids = sentencesOf(word)
    if (ids.length < 8) return senses
    const scored = senses.map((sense) => {
      const weight = DOMAIN.test(sense) ? 0.35 : 1
      let score = 0
      phrasesOf(sense).forEach((phrase, i) => {
        const bare = phrase.replace(CLASSIFIER, '')
        for (const candidate of new Set([phrase, bare])) {
          score = Math.max(score, phraseScore(ids, candidate) * (i === 0 ? 1 : 0.8) * weight)
        }
      })
      return { sense, score: score < 0.02 ? 0 : score }
    })
    return scored.sort((a, b) => b.score - a.score).map((item) => item.sense)
  }
}
