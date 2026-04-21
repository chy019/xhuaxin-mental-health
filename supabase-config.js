// ============================================================
// Supabase 配置
// 将以下两行替换为你自己的项目凭据
// ============================================================
const SUPABASE_URL = 'https://zzlbcaswtvceelojnxsu.supabase.co';  // Project URL
const SUPABASE_ANON_KEY = 'sb_publishable_KlGNEeZtP-TvrzNAXA_7zQ_r1VEI_Bx'; // anon public key

// 是否使用云端模式（false=本地localStorage模式）
const USE_CLOUD = SUPABASE_URL !== 'YOUR_SUPABASE_PROJECT_URL';

// 初始化 Supabase 客户端
let supabase = null;
if (USE_CLOUD && typeof window !== 'undefined') {
  // 动态加载 Supabase JS SDK（无依赖，无需 npm）
  var script = document.createElement('script');
  script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
  script.onload = function() {
    supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    console.log('[Supabase] 已连接');
    // 触发加载完成回调
    if (window.__onSupabaseReady) window.__onSupabaseReady();
  };
  script.onerror = function() {
    console.warn('[Supabase] SDK 加载失败，切换到本地模式');
    USE_CLOUD = false;
    if (window.__onSupabaseReady) window.__onSupabaseReady();
  };
  document.head.appendChild(script);
}

// 等待 Supabase SDK 加载完成（最多等3秒）
function waitForSupabase(callback) {
  if (!USE_CLOUD || !supabase) { callback(); return; }
  var attempts = 0;
  var check = setInterval(function() {
    attempts++;
    if (supabase || attempts > 30) {
      clearInterval(check);
      callback();
    }
  }, 100);
}

// ============================================================
// 数据层：优先使用云端，云端不可用时降级到 localStorage
// ============================================================

const RECORDS_KEY = 'mh_records';
const CONFIG_KEY  = 'mh_school_config';

// ------- 评估记录 -------

async function getRecordsCloud() {
  if (!USE_CLOUD || !supabase) return [];
  const { data, error } = await supabase
    .from('assessments')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) { console.error('[Supabase] 读取记录失败:', error); return []; }
  return data.map(function(r) {
    return {
      id: r.id,
      city: r.city || '',
      school: r.school || '',
      grade: r.grade || '',
      class: r.class || '',
      gender: r.gender || '',
      totalScore: r.total_score || 0,
      dimScores: r.dim_scores || {},
      level: r.level || '',
      time: r.created_at || new Date().toISOString()
    };
  });
}

function getRecordsLocal() {
  try { return JSON.parse(localStorage.getItem(RECORDS_KEY) || '[]'); }
  catch(e) { return []; }
}

async function saveRecordCloud(record) {
  if (!USE_CLOUD || !supabase) return false;
  const { error } = await supabase.from('assessments').insert([{
    city: record.city || '',
    school: record.school || '',
    grade: record.grade || '',
    class: record.class || '',
    gender: record.gender || '',
    total_score: record.totalScore || 0,
    dim_scores: record.dimScores || {},
    level: record.level || ''
  }]);
  if (error) { console.error('[Supabase] 保存记录失败:', error); return false; }
  return true;
}

function saveRecordLocal(record) {
  var records = getRecordsLocal();
  records.push(record);
  localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
}

async function saveRecord(record) {
  var ok = await saveRecordCloud(record);
  if (!ok) saveRecordLocal(record); // 云端失败则降级本地
}

// ------- 学校配置 -------

async function getConfigCloud() {
  if (!USE_CLOUD || !supabase) return null;
  const { data, error } = await supabase
    .from('school_config')
    .select('config_data')
    .order('updated_at', { ascending: false })
    .limit(1);
  if (error || !data || !data.length) return null;
  return data[0].config_data;
}

function getConfigLocal() {
  try {
    var raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch(e) { return null; }
}

async function saveConfigCloud(cfg) {
  if (!USE_CLOUD || !supabase) return false;
  // 先查有没有已有配置
  const { data } = await supabase
    .from('school_config')
    .select('id')
    .order('updated_at', { ascending: false })
    .limit(1);
  if (data && data.length) {
    await supabase.from('school_config').update({ config_data: cfg, updated_at: new Date().toISOString() }).eq('id', data[0].id);
  } else {
    await supabase.from('school_config').insert([{ config_data: cfg }]);
  }
  return true;
}

function saveConfigLocal(cfg) {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
}
