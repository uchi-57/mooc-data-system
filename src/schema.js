export const tableSchemas = {
  courses_clean: {
    key: 'courses_clean',
    title: '课程数据',
    primaryKey: 'course_id',
    description: '对应 MySQL 表 courses_clean，展示课程基础信息、评分、时间和课时清洗结果。',
    fields: [
      { key: 'course_id', title: '课程ID', dbType: 'bigint', type: 'number', required: true },
      { key: 'course_name', title: '课程名称', dbType: 'text', type: 'text', required: true },
      { key: 'course_img', title: '课程图片', dbType: 'text', type: 'text' },
      { key: 'course_school', title: '开课学校', dbType: 'text', type: 'text' },
      { key: 'course_teacher', title: '授课教师', dbType: 'text', type: 'text' },
      { key: 'course_participants', title: '参与人数', dbType: 'double', type: 'number' },
      { key: 'course_url', title: '课程链接', dbType: 'text', type: 'text' },
      { key: 'school_sn', title: '学校标识', dbType: 'text', type: 'text' },
      { key: 'start_time', title: '开课时间文本', dbType: 'text', type: 'text' },
      { key: 'hours_info', title: '课时信息', dbType: 'text', type: 'text' },
      { key: 'team_intro', title: '团队介绍', dbType: 'text', type: 'textarea' },
      { key: 'total_score', title: '总评分', dbType: 'double', type: 'number' },
      { key: 'review_count', title: '评论数', dbType: 'bigint', type: 'number' },
      { key: 'start_date', title: '开始日期', dbType: 'text', type: 'text' },
      { key: 'end_date', title: '结束日期', dbType: 'text', type: 'text' },
      { key: 'hours_min', title: '最少课时', dbType: 'double', type: 'number' },
      { key: 'hours_max', title: '最多课时', dbType: 'double', type: 'number' },
      { key: 'hours_clean', title: '清洗课时', dbType: 'text', type: 'text' },
    ],
  },
  comments_clean: {
    key: 'comments_clean',
    title: '评论数据',
    primaryKey: 'id',
    description: '对应 MySQL 表 comments_clean，展示课程评论、评分、点赞和发布时间。',
    fields: [
      { key: 'id', title: '评论ID', dbType: 'bigint', type: 'number', required: true },
      { key: 'course_id', title: '课程ID', dbType: 'bigint', type: 'number', required: true },
      { key: 'reviewer_id', title: '评论用户', dbType: 'text', type: 'text' },
      { key: 'given_score', title: '用户评分', dbType: 'bigint', type: 'number' },
      { key: 'comment_text', title: '评论内容', dbType: 'text', type: 'textarea' },
      { key: 'post_time', title: '发布时间', dbType: 'text', type: 'text' },
      { key: 'likes', title: '点赞数', dbType: 'bigint', type: 'number' },
    ],
  },
}

export const sampleRows = {
  courses_clean: [],
  comments_clean: [],
}
