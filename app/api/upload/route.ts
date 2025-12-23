import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import * as xlsx from 'xlsx';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const citiesFile = formData.get('citiesFile') as File;
    const salariesFile = formData.get('salariesFile') as File;

    if (!citiesFile || !salariesFile) {
      return NextResponse.json(
        { success: false, message: '请同时上传 cities.xlsx 和 salaries.xlsx 文件' },
        { status: 400 }
      );
    }

    // 验证文件扩展名
    if (!citiesFile.name.endsWith('.xlsx') || !salariesFile.name.endsWith('.xlsx')) {
      return NextResponse.json(
        { success: false, message: '文件格式错误，请上传 .xlsx 文件' },
        { status: 400 }
      );
    }

    // 读取 cities 文件
    const citiesBuffer = await citiesFile.arrayBuffer();
    const citiesWorkbook = xlsx.read(citiesBuffer);
    const citiesSheet = citiesWorkbook.Sheets[citiesWorkbook.SheetNames[0]];
    const citiesData = xlsx.utils.sheet_to_json(citiesSheet);

    // 处理 cities 数据（处理列名映射：city_namte -> city_name，去除列名空格）
    const citiesRecords = citiesData.map((row: any) => ({
      id: row.id,
      city_name: row['city_namte '] || row.city_namte || row.city_name,
      year: String(row.year),
      rate: parseFloat(row.rate),
      base_min: parseInt(row.base_min),
      base_max: parseInt(row.base_max),
    }));

    // 读取 salaries 文件
    const salariesBuffer = await salariesFile.arrayBuffer();
    const salariesWorkbook = xlsx.read(salariesBuffer);
    const salariesSheet = salariesWorkbook.Sheets[salariesWorkbook.SheetNames[0]];
    const salariesData = xlsx.utils.sheet_to_json(salariesSheet);

    // 处理 salaries 数据
    const salariesRecords = salariesData.map((row: any) => ({
      id: row.id,
      employee_id: String(row.employee_id),
      employee_name: row.employee_name,
      month: String(row.month),
      salary_amount: parseInt(row.salary_amount),
    }));

    // 清空现有数据
    await supabase.from('cities').delete().neq('id', 0);
    await supabase.from('salaries').delete().neq('id', 0);

    // 插入 cities 数据
    const { error: citiesError } = await supabase.from('cities').insert(citiesRecords);
    if (citiesError) {
      return NextResponse.json(
        { success: false, message: 'cities 表插入失败: ' + citiesError.message },
        { status: 500 }
      );
    }

    // 插入 salaries 数据
    const { error: salariesError } = await supabase.from('salaries').insert(salariesRecords);
    if (salariesError) {
      return NextResponse.json(
        { success: false, message: 'salaries 表插入失败: ' + salariesError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: '数据上传成功',
      citiesCount: citiesRecords.length,
      salariesCount: salariesRecords.length,
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { success: false, message: '上传失败: ' + (error as Error).message },
      { status: 500 }
    );
  }
}
