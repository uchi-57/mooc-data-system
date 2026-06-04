export const analysisIssues = [
  {
    id: 1,
    question: '不同学校的平均总评分与评价数量之间是否存在正相关？',
    purpose: '判断高评分是否伴随高评价量，排除“小众高分”或“大众低分”情况。',
    conclusion: '不存在明显正相关，评分普遍集中在 4.80 左右，评价数量差异并没有同步拉开评分差异。',
    chart: 'scatter',
    images: ['/report-images/image1.png'],
  },
  {
    id: 2,
    question: '课程的学时安排是否与课程参与人数或评分显著相关？',
    purpose: '分析用户更偏好短课时集中学习还是长周期系统学习。',
    conclusion: '无显著相关。学时与评分、参与人数的相关系数都接近 0，学时不是关键影响因素。',
    chart: 'correlation',
    images: ['/report-images/image2.png', '/report-images/image3.png'],
  },
  {
    id: 3,
    question: '前 10 个最高评分课程的介绍和评语中有哪些高频关键词？',
    purpose: '识别优质课程常见表达，辅助课程包装和内容定位。',
    conclusion: '“技术、教学、科学、方法、文化、基础”等词更高频，优质课程强调系统性和权威性。',
    chart: 'wordcloud',
    images: ['/report-images/image4.png'],
  },
  {
    id: 4,
    question: '开课时间与评价发布时间的时间差是否影响评分或评语情绪？',
    purpose: '判断早期学习者与后期学习者是否存在评分偏差。',
    conclusion: '无明显影响。不同评价时间段的评分中位数都接近 5 分。',
    chart: 'timeline',
    images: ['/report-images/image5.png'],
  },
  {
    id: 5,
    question: '同一课程下，不同评分的用户点赞数是否呈现 U 型曲线？',
    purpose: '检验社区互动是否更偏向强烈正面或负面评价。',
    conclusion: '不是 U 型，而是“L 型 + 长尾高赞”：低分基础点赞更高，高分存在少数爆款好评。',
    chart: 'likes',
    images: ['/report-images/image6.png'],
  },
  {
    id: 6,
    question: '评价数量与总评分之间是否存在长尾分布？',
    purpose: '评估课程关注度集中度，辅助发现头部课程。',
    conclusion: '评价数量存在明显长尾分布，但头部课程评分仍稳定在 4.5-5.0 之间。',
    chart: 'longtail',
    images: ['/report-images/image7.png'],
  },
]

export const schoolScoreReviewData = [
  { school: '多数学校', reviews: 120, score: 4.8 },
  { school: '大连海事大学', reviews: 180, score: 4.85 },
  { school: '北京科技大学', reviews: 1200, score: 4.78 },
  { school: '北京大学', reviews: 980, score: 4.73 },
  { school: '哈尔滨工业大学', reviews: 860, score: 4.7 },
  { school: '小众高分学校', reviews: 70, score: 4.86 },
]

export const correlationData = [
  { item: '学时 vs 评分', value: -0.106 },
  { item: '学时 vs 参与人数', value: -0.022 },
]

export const wordCloudWords = [
  { text: '技术', weight: 36 },
  { text: '教学', weight: 32 },
  { text: '科学', weight: 30 },
  { text: '方法', weight: 28 },
  { text: '文化', weight: 24 },
  { text: '基础', weight: 24 },
  { text: '系统', weight: 20 },
  { text: '实践', weight: 18 },
  { text: '能力', weight: 16 },
]

export const timeScoreData = [
  { period: '早期评价', score: 5 },
  { period: '中期评价', score: 4.95 },
  { period: '后期评价', score: 5 },
]

export const likesByScoreData = [
  { score: '1分', likes: 42 },
  { score: '2分', likes: 36 },
  { score: '3分', likes: 14 },
  { score: '4分', likes: 10 },
  { score: '5分', likes: 12 },
]

export const longTailData = [
  { rank: 'Top 1', reviews: 10000, score: 4.82 },
  { rank: 'Top 2', reviews: 6200, score: 4.76 },
  { rank: 'Top 3', reviews: 3600, score: 4.68 },
  { rank: 'Top 4', reviews: 1900, score: 4.74 },
  { rank: 'Top 5', reviews: 950, score: 4.71 },
  { rank: '其他课程', reviews: 220, score: 4.7 },
]
