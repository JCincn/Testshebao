import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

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

    return NextResponse.json({
      success: true,
      data: data || [],
    });
  } catch (error) {
    console.error('Get results error:', error);
    return NextResponse.json(
      { success: false, message: '获取结果失败: ' + (error as Error).message },
      { status: 500 }
    );
  }
}
