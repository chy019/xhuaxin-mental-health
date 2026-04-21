// 自动生成100条测试数据
(function() {
  var records = [];
  var grades = ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级', '初一', '初二', '初三', '高一', '高二', '高三'];
  var classes = ['1班', '2班', '3班', '4班'];
  var genders = ['男', '女'];
  var dims = ['情绪稳定', '人际关系', '学习压力', '自我认知', '身体状态', '应对能力'];
  var dimCount = 6;

  // 分布：60%良好，25%一般，10%需关注，5%需关怀
  function genScore(distribution) {
    var r = Math.random();
    if (r < 0.60) return Math.floor(Math.random() * 7) + 25; // 25-31 良好
    if (r < 0.85) return Math.floor(Math.random() * 7) + 18; // 18-24 一般
    if (r < 0.95) return Math.floor(Math.random() * 7) + 12; // 12-18 需关注
    return Math.floor(Math.random() * 6) + 6;                  // 6-11  需关怀
  }

  for (var i = 0; i < 100; i++) {
    var total = genScore();
    var dimScores = [];
    for (var d = 0; d < dimCount; d++) {
      var base = Math.round(total / dimCount);
      var jitter = Math.floor(Math.random() * 3) - 1;
      var score = Math.max(1, Math.min(5, base + jitter));
      dimScores.push(score);
    }

    var level = total >= 25 ? '良好' : total >= 18 ? '一般' : total >= 12 ? '需关注' : '需关怀';

    var now = new Date();
    var daysAgo = Math.floor(Math.random() * 30);
    var ts = new Date(now - daysAgo * 86400000).toISOString();

    records.push({
      id: 'test_' + i,
      grade: grades[Math.floor(Math.random() * grades.length)],
      className: classes[Math.floor(Math.random() * classes.length)],
      gender: genders[Math.floor(Math.random() * genders.length)],
      total: total,
      level: level,
      dimScores: dimScores,
      timestamp: ts,
      ageGroup: Math.random() > 0.5 ? 'primary' : 'secondary'
    });
  }

  localStorage.setItem('mh_records', JSON.stringify(records));
  localStorage.setItem('mh_quiz_questions', JSON.stringify(null)); // 不覆盖题库

  // 统计
  var summary = {};
  grades.forEach(function(g) { summary[g] = {}; });

  var levelCount = { '良好': 0, '一般': 0, '需关注': 0, '需关怀': 0 };
  records.forEach(function(r) {
    levelCount[r.level]++;
  });

  console.log('✅ 已生成 100 条测试数据');
  console.log('分布：良好', levelCount.良好, '一般', levelCount.一般, '需关注', levelCount.需关注, '需关怀', levelCount.需关怀);
})();
