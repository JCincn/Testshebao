import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import * as xlsx from 'xlsx';

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('results')
      .select('*')
      .order('employee_name');

    if (error) {
      return NextResponse.json(
        { success: false, message: '获取结果失败: ' + error.message },
        { status: 500 }
      );
    }

    if (!data || data.length === 0) {
      return NextResponse.json(
        { success: false, message: '没有可导出的数据' },
        { status: 400 }
      );
    }

    // 转换数据格式用于导出
    const exportData = data.map((row: any) => ({
      '员工姓名': row.employee_name,
      '年度月平均工资': row.avg_salary,
      '缴费基数': row.contribution_base,
      '公司应缴金额': row.company_fee,
    }));

    // 创建工作簿
    const worksheet = xlsx.utils.json_to_sheet(exportData);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, '计算结果');

    // 生成 Excel 文件
    const excelBuffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    // 返回文件下载
    return new NextResponse(excelBuffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="results.xlsx"',
      },
    });
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json(
      { success: false, message: '导出失败: ' + (error as Error).message },
      { status: 500 }
    );
  }
}
