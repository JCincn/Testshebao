import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST() {
  try {
    // 1. 清空 results 表
    const { error: deleteError } = await supabase.from('results').delete().neq('id', 0);
    if (deleteError) {
      return NextResponse.json(
        { success: false, message: '清空结果表失败: ' + deleteError.message },
        { status: 500 }
      );
    }

    // 2. 获取所有工资数据
    const { data: salaries, error: salariesError } = await supabase
      .from('salaries')
      .select('*');
    if (salariesError) {
      return NextResponse.json(
        { success: false, message: '获取工资数据失败: ' + salariesError.message },
        { status: 500 }
      );
    }

    // 3. 获取佛山社保标准（固定使用佛山）
    const { data: cities, error: citiesError } = await supabase
      .from('cities')
      .select('*')
      .eq('city_name', '佛山')
      .single();
    if (citiesError || !cities) {
      return NextResponse.json(
        { success: false, message: '获取城市社保标准失败，请确保已上传 cities.xlsx' },
        { status: 500 }
      );
    }

    // 4. 按员工分组计算平均工资
    const employeeSalaries: Map<string, number[]> = new Map();
    salaries?.forEach((record: any) => {
      const name = record.employee_name;
      if (!employeeSalaries.has(name)) {
        employeeSalaries.set(name, []);
      }
      employeeSalaries.get(name)!.push(record.salary_amount);
    });

    // 5. 计算每位员工的缴费基数和公司应缴金额
    const results = [];
    for (const [employeeName, salaryList] of employeeSalaries.entries()) {
      // 计算年度月平均工资
      const avgSalary = salaryList.reduce((sum, s) => sum + s, 0) / salaryList.length;

      // 确定缴费基数（三段规则）
      let contributionBase: number;
      if (avgSalary < cities.base_min) {
        contributionBase = cities.base_min;
      } else if (avgSalary > cities.base_max) {
        contributionBase = cities.base_max;
      } else {
        contributionBase = avgSalary;
      }

      // 计算公司应缴金额
      const companyFee = contributionBase * cities.rate;

      results.push({
        employee_name: employeeName,
        avg_salary: avgSalary,
        contribution_base: contributionBase,
        company_fee: companyFee,
      });
    }

    // 6. 将结果存入 results 表
    const { error: insertError } = await supabase.from('results').insert(results);
    if (insertError) {
      return NextResponse.json(
        { success: false, message: '保存计算结果失败: ' + insertError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: '计算完成',
      resultsCount: results.length,
    });
  } catch (error) {
    console.error('Calculate error:', error);
    return NextResponse.json(
      { success: false, message: '计算失败: ' + (error as Error).message },
      { status: 500 }
    );
  }
}
