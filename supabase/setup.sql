-- ============================================
-- 五险一金计算器 - Supabase 数据库设置脚本
-- ============================================
-- 使用说明：
-- 1. 登录 Supabase 控制台
-- 2. 选择项目 → SQL Editor
-- 3. 复制并执行以下 SQL 语句
-- ============================================

-- 创建 cities 表（城市社保标准表）
CREATE TABLE IF NOT EXISTS cities (
    id INT PRIMARY KEY,
    city_name TEXT NOT NULL,
    year TEXT NOT NULL,
    base_min INT NOT NULL,
    base_max INT NOT NULL,
    rate FLOAT NOT NULL
);

-- 创建 salaries 表（员工工资表）
CREATE TABLE IF NOT EXISTS salaries (
    id INT PRIMARY KEY,
    employee_id TEXT NOT NULL,
    employee_name TEXT NOT NULL,
    month TEXT NOT NULL,
    salary_amount INT NOT NULL
);

-- 创建 results 表（计算结果表）
CREATE TABLE IF NOT EXISTS results (
    id INT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
    employee_name TEXT NOT NULL,
    avg_salary FLOAT NOT NULL,
    contribution_base FLOAT NOT NULL,
    company_fee FLOAT NOT NULL
);

-- 启用 RLS（Row Level Security）
ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE salaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;

-- 允许所有操作（用于开发环境，生产环境应设置更严格的策略）
DROP POLICY IF EXISTS "Enable all access for cities" ON cities;
CREATE POLICY "Enable all access for cities" ON cities
    FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Enable all access for salaries" ON salaries;
CREATE POLICY "Enable all access for salaries" ON salaries
    FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Enable all access for results" ON results;
CREATE POLICY "Enable all access for results" ON results
    FOR ALL USING (true) WITH CHECK (true);

-- 插入示例城市数据（佛山 2024）
INSERT INTO cities (id, city_name, year, base_min, base_max, rate)
VALUES (1, '佛山', '2024', 4546, 26421, 0.14)
ON CONFLICT (id) DO NOTHING;
